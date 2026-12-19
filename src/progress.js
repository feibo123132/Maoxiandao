(() => {
  'use strict';
  const I = globalThis.Isle;
  const QUALITY = [
    {name:'普通',color:'#dde5eb',ink:'#586977'},
    {name:'优秀',color:'#79ed92',ink:'#167442'},
    {name:'精良',color:'#58c5ff',ink:'#1463ad'},
    {name:'史诗',color:'#d99aff',ink:'#8b3cbc'},
    {name:'传奇',color:'#ffbf42',ink:'#b94b0a'}
  ];
  const ITEMS = [
    ['樱桃露','恢复 40% 生命',18],
    ['月泉水','恢复 55 点魔力',14],
    ['烈阳饮','20 秒内伤害提升 30%',36],
    ['星砂网','靠近野生伙伴后抛网，命中光圈即可捕获',35]
  ];
  const SLOTS = ['武器','护甲','鞋靴','饰品'];
  const WEAPONS = ['剑','弓','法杖','拳套'];
  const affixes = [
    ['利刃','伤害','%',2],['丰饶','结算金币','%',5],['星辉','暴击率','%',1],
    ['泉涌','魔力上限','',4],['回声','合击充能','%',4],['坚韧','生命上限','',5],
    ['敏捷','闪避冷却','%',3],['守望','减伤','%',1]
  ];
  const realms = ['牧风','月萤','鸣雷','深海','极霜','熔心','齿轮','翠竹','天穹'];
  const PETS = [
    ['花团兔','每 8 秒恢复生命','regen',3],['栗栗鼠','结算金币','money',7],
    ['信天雀','经验获取','xp',6],['岛背龟','减伤','armor',3],
    ['银月蛾','每 6 秒回复魔力','mana',5],['曦羽狮','普攻暴击率','basicCrit',3],
    ['泡泡王','水下的氧气容量','air',35],['小贝獭','生命药水额外回复','potion',12],
    ['绒雪狐','暴击额外伤害','critDmg',15],['围巾仔','生命上限','hp',14],
    ['火尾蜥','普攻伤害','basic',6],['发条鸮','专属技冷却缩减','cool',6],
    ['竹叶团','闪避冷却缩减','dash',8],['金绒狮','每次打倒敌人回血','drain',2],
    ['夜巡猫','战技伤害','art',10],['云龙崽','对首领伤害','boss',8],
    ['小铃','合击充能','spirit',6]
  ];
  const NESTS = [[0,1,2],[2,3,4],[3,4,5],[6,7,2],[8,9,4],[10,5,1],[11,9,10],[12,13,0],[14,15,11]];
  const TALENTS = [
    ['剑术','弓术','星弹','拳法','普攻每级提高 7% 伤害'],
    ['旋风斩','流星雨','寒潮','烈火连拳','专属技每级提高 9% 伤害'],
    ['破空刃','贯月矢','星陨','升龙击','战技每级提高 10% 伤害'],
    ['凝神','凝神','凝神','凝神','每级提高 2% 暴击率'],
    ['守心','守心','守心','守心','每级增加 8 点生命与 4 点魔力'],
    ['流转','流转','流转','流转','每级缩短 4% 专属技冷却'],
    ['共鸣','共鸣','共鸣','共鸣','每级提升 8% 合击充能'],
    ['迅影','迅影','迅影','迅影','每级缩短 5% 闪避冷却']
  ];
  const PATHS = [
    [['剑圣','连击第三段放出一道剑气'],['护卫','旋风斩结束后获得一次护盾']],
    [['风猎','第三箭同时射出两支斜箭'],['月影','闪避后下一次普攻射出三连箭']],
    [['霜语','寒潮造成的减速延长，冰冻目标额外受伤 25%'],['星使','星陨后在前方再坠落两颗小星']],
    [['炎拳','普攻末段灼烧敌人 3 秒'],['游龙','升龙击回复一次空中跳跃并恢复 12 生命']]
  ];
  const MAX_LEVEL=30, BAG_SIZE=80, EXTRA_SLOTS=20;
  const num=(n,def=0,max=999999)=>Number.isSafeInteger(n) && n>=0 && n<=max ? n : def;
  const vec=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const threshold=lv=>65+lv*19;
  const points=(r,h)=>r.lv-r.skills[h].reduce((a,b)=>a+b,0);
  const petLevel=pet=>Math.min(10,1+Math.floor(Math.sqrt(pet.bond/4)));
  const petPower=pet=>Math.round(PETS[pet.id][3]*(1+pet.rank*.24+(petLevel(pet)-1)*.1));
  const petText=pet=>{
    const [,desc,type]=PETS[pet.id];
    return desc+' +'+petPower(pet)+(['hp','regen','mana','drain'].includes(type)?'':'%');
  };
  const coinValue=item=>8+item.area*3+[0,7,18,36,81][item.rank];
  const oreValue=item=>[1,2,4,7,13][item.rank];
  const iconOf=item=>item.slot===0 ? 4+item.job : 7+item.slot;
  const gearName=item=>realms[item.area]+(item.rank>=2?'·'+affixes[item.affix][0]:'')+
    (item.slot===0?WEAPONS[item.job]:['','甲','靴','坠'][item.slot]);
  const gearStat=(item,refine=0)=>{
    const base=2+item.area*2+[0,2,5,9,15][item.rank]+refine*2;
    return [base,base*2,Math.ceil(base*.42),Math.ceil(base*.3)][item.slot];
  };
  const slotKey=item=>item.slot===0 ? item.job : item.slot+3;
  const describeGear=(item,refine=0)=>{
    const a=affixes[item.affix];
    return [['伤害','生命','魔力','暴击率'][item.slot]+' +'+gearStat(item,refine)+
      (item.slot===0 || item.slot===3?'%':''),
      item.rank ? a[1]+' +'+(a[3]*item.rank)+a[2] : ''].filter(Boolean);
  };

  function restore(data,records) {
    const v=data || {};
    const cleared=records.filter(x=>x.stars).length;
    const lv=num(v.lv,0,MAX_LEVEL) || (data ? 1 : 1+Math.min(cleared,6));
    const gear=[], ids=new Set();
    for(const g of (Array.isArray(v.gear)?v.gear:[]).slice(0,BAG_SIZE+EXTRA_SLOTS)) {
      if (!g || !num(g.id,0,999999999) || ids.has(g.id)) continue;
      ids.add(g.id);
      gear.push({id:g.id,slot:num(g.slot,0,3),job:num(g.job,0,3),rank:num(g.rank,0,4),
        area:num(g.area,0,8),affix:num(g.affix,0,affixes.length-1),locked:!!g.locked});
    }
    const worn=vec(7,i=>gear.find(g=>g.id===v.worn?.[i] && slotKey(g)===i)?.id || 0);
    const skills=vec(4,h=>{
      let left=lv;
      return vec(TALENTS.length,i=>{
        const used=Math.min(left,num(v.skills?.[h]?.[i],0,5));
        left-=used;
        return used;
      });
    });
    const pets=vec(PETS.length,id=>{
      const p=v.pets?.[id];
      if(!p && id!==16) return null;
      return {id,rank:num(p?.rank,id===16 ? 1 : 0,4),bond:num(p?.bond,0,324)};
    });
    const fish=vec(8,i=>num(v.fish?.[i]));
    return {
      lv,xp:lv===MAX_LEVEL?0:num(v.xp,0,threshold(lv)-1),skills,paths:vec(4,h=>lv>=8?num(v.paths?.[h],0,2):0),
      items:vec(4,i=>num(v.items?.[i],[4,3,1,4][i],999)),gear,worn,serial:Math.max(num(v.serial,0,999999999),0,...ids),
      refine:vec(4,i=>num(v.refine?.[i],0,10)),ore:num(v.ore),pets,pet:pets[num(v.pet,16,16)]?.id ?? 16,
      seed:num(v.seed,0,4294967295) || (Date.now()>>>0) || 17, pity:num(v.pity,0,19),
      quest:I.Quests.restore(v.quest),rift:num(v.rift,0,999),
      post:vec(9,i=>{
        const best=v.post?.[i], path=best?.path;
        return {time:num(best?.time,0,9999999),hero:num(best?.hero,0,3),
          path:typeof path==='string' && path.length<=6000 && path.length%5===0 && /^[0-9a-z]+$/.test(path)?path:''};
      }),
      visits:vec(5,i=>!!v.visits?.[i]),fish,fishSeen:vec(8,i=>!!v.fishSeen?.[i] || fish[i]>0),herbs:num(v.herbs),
      townTime:num(v.townTime,0,86400),lore:vec(24,i=>!!v.lore?.[i]),
      kills:Object.fromEntries(Object.keys(I.MONSTERS).map(k=>[k,num(v.kills?.[k])])),
      trophy:vec(12,i=>!!v.trophy?.[i]),forgeCount:num(v.forgeCount)
    };
  }

  function random(r) {
    r.seed=(Math.imul(r.seed,1664525)+1013904223)>>>0;
    return r.seed/4294967296;
  }

  function experience(r,amount) {
    const start=r.lv;
    if (r.lv===MAX_LEVEL || !Number.isSafeInteger(amount) || amount<=0) return 0;
    r.xp+=amount;
    while (r.lv<MAX_LEVEL && r.xp>=threshold(r.lv)) {
      r.xp-=threshold(r.lv);
      r.lv++;
    }
    if (r.lv===MAX_LEVEL) r.xp=0;
    return r.lv-start;
  }

  function learn(r,h,i) {
    if (!(points(r,h)>0) || !(r.skills[h][i]<5)) return false;
    r.skills[h][i]++;
    return true;
  }

  function buy(profile,index,qty=1) {
    const r=profile.rpg;
    if (!ITEMS[index] || ![1,5,10].includes(qty) || r.items[index]+qty>999) return false;
    const price=ITEMS[index][2]*qty;
    if (profile.coins<price) return false;
    profile.coins-=price;
    r.items[index]+=qty;
    I.Quests.track(profile,'shop',qty);
    return true;
  }

  function gearDrop(profile,area,job,source='foe',difficulty=1) {
    const r=profile.rpg;
    const boss=source==='boss', first=!r.serial;
    const roll=random(r)+difficulty*.018+(boss ? .09 : source==='chest' ? .035 : 0);
    const luck=roll>=1.015 ? 4 : roll>=.925 ? 3 : roll>=.70 ? 2 : roll>=.38 ? 1 : 0;
    const rank=source==='legend' || r.pity>=19 ? 4 : Math.max(luck,boss?2:first?1:0);
    r.pity=rank===4 ? 0 : r.pity+1;
    const slot=first || random(r)<.42 ? 0 : 1+Math.floor(random(r)*3);
    const item={id:++r.serial,slot,job,rank,area,affix:Math.floor(random(r)*affixes.length),locked:false};
    let recycled=null;
    // Only convert new drops. An existing item may be part of a different build.
    if (r.gear.length>=BAG_SIZE+(rank>=3 ? EXTRA_SLOTS : 0)) {
      recycled=item;
      r.ore+=oreValue(item);
    }
    if(recycled!==item) r.gear.push(item);
    I.Quests.track(profile,'gear');
    return {item,recycled};
  }

  function equip(r,id,h) {
    const item=r.gear.find(g=>g.id===id);
    if(!item || (item.slot===0 && item.job!==h)) return false;
    const i=slotKey(item);
    r.worn[i]=r.worn[i]===id ? 0 : id;
    return true;
  }

  function dispose(profile,id,sell=false) {
    const r=profile.rpg, item=r.gear.find(g=>g.id===id);
    if(!item || item.locked || r.worn.includes(id)) return false;
    if(sell) profile.coins+=coinValue(item);
    else {
      r.ore+=oreValue(item);
      I.Quests.track(profile,'salvage');
    }
    r.gear.splice(r.gear.indexOf(item),1);
    return true;
  }

  function spares(r) {
    return r.gear.filter(g=>g.rank<2 && !g.locked && !r.worn.includes(g.id));
  }

  function salvageAll(profile) {
    let count=0, ore=0;
    for(const item of spares(profile.rpg)) {
      if(dispose(profile,item.id)) { count++; ore+=oreValue(item); }
    }
    return {count,ore};
  }

  function smith(profile,i) {
    const r=profile.rpg, lv=r.refine[i];
    if(!(lv<10) || r.ore<3+lv*2 || profile.coins<30+lv*22) return false;
    r.ore-=3+lv*2;
    profile.coins-=30+lv*22;
    r.refine[i]++;
    r.forgeCount++;
    I.Quests.track(profile,'forge');
    return true;
  }

  function capture(profile,id,rank) {
    const r=profile.rpg, prev=r.pets[id];
    const pet={id,rank:Math.max(prev?.rank || 0,rank),bond:Math.min(324,prev ? prev.bond+12+rank*4 : 0)};
    r.pets[id]=pet;
    I.Quests.track(profile,'catch');
    return pet;
  }

  function stats(r,h) {
    const skill=r.skills[h], pet=r.pets[r.pet], k=PETS[pet.id][2];
    const s={pet,skill,path:r.paths[h],hp:(r.lv-1)*3+skill[4]*8,damage:(r.lv-1)*2,mp:skill[4]*4,
      crit:skill[3]*2,money:0,spirit:skill[6]*8,dash:skill[7]*5,armor:0,cool:skill[5]*4,
      regen:0,xp:0,mana:0,air:0,potion:0,critDmg:0,basic:0,basicCrit:0,drain:0,art:0,boss:0};
    s[k]+=petPower(pet);
    for(const g of r.gear) {
      if (r.worn[slotKey(g)]!==g.id || (g.slot===0 && g.job!==h)) continue;
      s[['damage','hp','mp','crit'][g.slot]]+=gearStat(g,r.refine[g.slot]);
      s[['damage','money','crit','mp','spirit','hp','dash','armor'][g.affix]]+=affixes[g.affix][3]*g.rank;
    }
    return s;
  }

  function encounter(r,area,index) {
    const nests=NESTS[area];
    const id=nests[index===0 ? Math.floor(random(r)*2) : Math.floor(random(r)*nests.length)];
    const v=random(r);
    return {id,rank:v<.035 ? 4 : v<.13 ? 3 : v<.35 ? 2 : v<.69 ? 1 : 0};
  }
  I.RPG={QUALITY,ITEMS,SLOTS,WEAPONS,PETS,NESTS,TALENTS,PATHS,MAX_LEVEL,BAG_SIZE,EXTRA_SLOTS,spares,salvageAll,
    restore,random,threshold,points,petLevel,petPower,petText,coinValue,oreValue,iconOf,
    gearName,gearStat,slotKey,describeGear,experience,learn,buy,gearDrop,equip,dispose,smith,capture,stats,encounter};
})();
