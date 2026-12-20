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
    ['樱桃露','立即恢复 40% 生命',20],
    ['月泉水','恢复 55 点魔力',14],
    ['烈阳饮','20 秒内伤害提升 30%',39],
    ['星砂网','命中绿区后按概率捕获',30],
    ['蜜露莓','喂食后捕获率提高 17 个百分点',12],
    ['麦香包','6 秒内逐渐恢复 30 生命',10],
    ['暖潮鱼汤','恢复 30% 生命和 30 魔力',28],
    ['星月网','绿区加宽，捕获率提高 22 个百分点',72]
  ];
  const itemArt=i=>i<4 ? ['goods',i] : ['pantry',i+1];
  const SLOTS = ['武器','护甲','鞋靴','饰品'];
  const WEAPONS = ['剑','弓','法杖','拳套'];
  const affixes = [
    ['利刃','damage',2],['丰饶','money',5],['星辉','crit',1],
    ['泉涌','mp',4],['回声','spirit',4],['坚韧','hp',5],
    ['敏捷','dash',3],['守望','armor',1]
  ];
  const gearLabels={damage:'伤害',attackSpeed:'攻速',hp:'生命',mp:'魔力',crit:'暴击率',armor:'减伤',dash:'闪避冷却',
    critDmg:'暴击伤害',money:'结算金币',spirit:'合击充能'};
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
    ['小铃','合击充能','spirit',6],
    ['绵火羊','专属技伤害','skillDmg',7],['齿羽雀','魔力上限','mp',10]
  ];
  const NESTS = [[0,1],[3,4],[2,5],[6,7],[9,8],[10,17],[11,18],[12,13],[14,15]];
  const EVOLUTIONS=[
    ['花境灵兔','春雨','恢复 12% 生命'],
    ['金栗掌柜','金栗连珠','连射三弹，每弹 24 伤害'],
    ['逐风信使','风邮','清除身边的敌弹，充能 8 点'],
    ['青庭玄龟','岛屿守护','获得一次抵挡伤害的护盾'],
    ['满月彩蛾','月华','恢复 28 魔力'],
    ['金翼狮鹫','破空爪','重击目标，造成 88 伤害'],
    ['深海泡皇','泡潮','充满氧气，水泡冲击周围敌人'],
    ['珍珠海獭','珍珠露','恢复 14 生命，药剂冷却归零'],
    ['霜华灵狐','冰封','冻结附近小怪，冰爆造成 40 伤害'],
    ['雪国领航员','暖绒','恢复 8% 生命和 18 魔力'],
    ['焰尾翼龙','龙息','点燃附近敌人 5 秒'],
    ['时轮金鸮','拨针','专属技冷却减少 3 秒'],
    ['听竹侠客','竹旋风','清空闪避冷却，击退附近小怪'],
    ['炽日雄狮','烈日咆哮','震击周围敌人并回复 8 生命'],
    ['夜幕星使','星幕','战技冷却归零，回复 18 魔力'],
    ['游云苍龙','天门雷','轰击目标，对首领造成双倍伤害'],
    ['风铃天使','铃音回响','合击充能 18 点，回复 6 生命'],
    ['烁焰角羊','炉心','激发 4 秒烈阳效果，伤害提高 30%'],
    ['流光蜂鸟','急速发条','连击两次，缩短两种技能冷却 1 秒']
  ];
  const PET_MAX_LEVEL=60, EVOLVE_LEVEL=31;
  const TALENTS = [
    ['剑术','弓术','星弹','拳法','普攻每级提高 7% 伤害'],
    ['旋风斩','流星雨','寒潮','烈火连拳','专属技每级提高 9% 伤害'],
    ['破空刃','贯月矢','星陨','升龙击','战技每级提高 10% 伤害'],
    ['凝神','凝神','凝神','凝神','每级提高 2% 暴击率'],
    ['守心','守心','守心','守心','每级增加 8 点生命与 4 点魔力'],
    ['流转','流转','流转','流转','每级缩短 4% 专属技冷却'],
    ['共鸣','共鸣','共鸣','共鸣','每级提升 8% 合击充能'],
    ['迅影','迅影','迅影','迅影','每级攻速 +2%，闪避冷却 −5%']
  ];
  const PATHS = [
    [['剑圣','连击第三段放出一道剑气'],['护卫','旋风斩结束后获得一次护盾']],
    [['风猎','第三箭同时射出两支斜箭'],['月影','闪避后下一次普攻射出三连箭']],
    [['霜语','寒潮造成的减速延长，冰冻目标额外受伤 25%'],['星使','星陨后在前方再坠落两颗小星']],
    [['炎拳','普攻末段灼烧敌人 3 秒'],['游龙','升龙击回复一次空中跳跃并恢复 12 生命']]
  ];
  const MAX_LEVEL=60, MAX_SKILL=10, BAG_SIZE=80, EXTRA_SLOTS=20;
  const skillCap=lv=>lv<30 ? 5 : Math.min(MAX_SKILL,6+Math.floor((lv-30)/6));
  const num=(n,def=0,max=999999)=>Number.isSafeInteger(n) && n>=0 && n<=max ? n : def;
  const vec=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const threshold=lv=>Math.round(1.8*(130+38*lv));
  const rarityOdds=[.40,.32,.24,.16,.08];
  const regionRank=area=>Math.floor(area/2);
  const bossHealth=I.REGIONS?.map(({boss,bossScale})=>I.MONSTERS[boss].hp*bossScale) ?? [];
  const weaponGrowth=bossHealth.map(hp=>Math.round(3*Math.log2(hp/bossHealth[0])));
  const weaponRankDamage=[0,4,7,10,13];
  const points=(r,h)=>r.job!==undefined && r.job!==h ? 0 : r.lv-r.skills[h].reduce((a,b)=>a+b,0);
  const petThresholds=vec(PET_MAX_LEVEL,i=>5*i+Math.floor(i*i/3));
  const petThreshold=lv=>petThresholds[lv-1];
  const maxBond=petThreshold(PET_MAX_LEVEL);
  const petLevel=pet=>petThresholds.findLastIndex(need=>pet.bond>=need)+1;
  const evolved=pet=>!!pet && pet.bond>=petThreshold(EVOLVE_LEVEL);
  const petName=pet=>evolved(pet) ? EVOLUTIONS[pet.id][0] : PETS[pet.id][0];
  const petArt=(id,grown=false,frame=3)=>{
    if(id===16 && !grown) return ['wings',frame];
    if(id>=16) return ['pantry',grown ? id-14 : id-17];
    return [grown?'ascended':'pets',id];
  };
  function bond(pet,amount) {
    const before=petLevel(pet);
    pet.bond=Math.min(maxBond,pet.bond+amount);
    return petLevel(pet)-before;
  }
  const petGrowth=pet=>(petLevel(pet)-1)/(PET_MAX_LEVEL-1);
  const petPower=pet=>Math.round(PETS[pet.id][3]*(1+pet.rank*.24+petGrowth(pet)*.9));
  const petDamage=pet=>11+3*pet.rank+Math.round(petGrowth(pet)*9);
  const petText=pet=>{
    const [,desc,type]=PETS[pet.id];
    return desc+' +'+petPower(pet)+(['hp','mp','regen','mana','drain'].includes(type)?'':'%');
  };
  const coinValue=item=>8+item.area*3+[0,7,18,36,81][item.rank];
  const oreValue=item=>[1,2,4,7,13][item.rank];
  const gearName=item=>realms[item.area]+(item.rank>=2?'·'+affixes[item.affix][0]:'')+
    (item.slot===0?WEAPONS[item.job]:['','甲','靴','坠'][item.slot]);
  const gearStat=(item,refine=0)=>{
    const base=2+item.area*2+[0,2,5,9,15][item.rank];
    const improved=base+refine*2;
    const weapon=2+(weaponGrowth[item.area] ?? item.area)+weaponRankDamage[item.rank];
    const baseStat=[weapon,base*2,Math.ceil(base*.42),Math.ceil(base*.3)][item.slot];
    const stat=[weapon+refine*2,improved*2,Math.ceil(improved*.42),Math.ceil(improved*.3)][item.slot];
    return Math.max(1,stat+(item.roll ?? 0)*Math.max(1,Math.round(baseStat*.06)));
  };
  const slotKey=item=>item.slot===0 ? item.job : item.slot+3;
  const secondary=(item,refine=0)=>{
    if(item.slot===0 && item.job===3) {
      return 4+item.rank*2+Math.floor(item.area/3)+Math.floor(refine/3)+(item.roll ?? 0);
    }
    const value=gearStat(item,refine);
    return [0,Math.ceil(value/8),Math.ceil(value*.53),Math.ceil(value*1.65)][item.slot];
  };
  function gearBonuses(item,refine) {
    const main=['damage','hp','mp','crit'][item.slot];
    const extra=item.slot===0 && item.job===3 ? 'attackSpeed' : ['','armor','dash','critDmg'][item.slot];
    const [,key,amount]=affixes[item.affix];
    const bonuses={[main]:gearStat(item,refine)};
    if(extra) bonuses[extra]=secondary(item,refine);
    if(item.rank) bonuses[key]=(bonuses[key] || 0)+(key==='damage' ? 1 : amount)*item.rank;
    return bonuses;
  }
  const describeGear=(item,refine=0)=>Object.entries(gearBonuses(item,refine)).map(([key,value])=>
    gearLabels[key]+(key==='dash'?' −':' +')+value+(key==='hp' || key==='mp'?'':'%'));

  function restore(data,records) {
    const v=data || {};
    const cleared=records.filter(x=>x.stars).length;
    const lv=num(v.lv,0,MAX_LEVEL) || (data ? 1 : 1+Math.min(cleared,6));
    const gear=[], ids=new Set();
    for(const g of (Array.isArray(v.gear)?v.gear:[]).slice(0,BAG_SIZE+EXTRA_SLOTS)) {
      if (!g || !num(g.id,0,999999999) || ids.has(g.id)) continue;
      ids.add(g.id);
      gear.push({id:g.id,slot:num(g.slot,0,3),job:num(g.job,0,3),rank:num(g.rank,0,4),
        area:num(g.area,0,8),affix:num(g.affix,0,affixes.length-1),roll:[-1,1].includes(g.roll)?g.roll:0,locked:!!g.locked});
    }
    const worn=vec(7,i=>gear.find(g=>g.id===v.worn?.[i] && slotKey(g)===i)?.id || 0);
    const skills=vec(4,h=>{
      let left=lv;
      return vec(TALENTS.length,i=>{
        const used=Math.min(left,skillCap(lv),num(v.skills?.[h]?.[i],0,MAX_SKILL));
        left-=used;
        return used;
      });
    });
    const pets=vec(PETS.length,id=>{
      const p=v.pets?.[id];
      if(!p && id!==16) return null;
      return {id,rank:num(p?.rank,id===16 ? 1 : 0,4),bond:num(p?.bond,0,maxBond)};
    });
    const fish=vec(8,i=>num(v.fish?.[i]));
    return {
      lv,xp:lv===MAX_LEVEL?0:num(v.xp,0,threshold(lv)-1),skills,paths:vec(4,h=>lv>=8?num(v.paths?.[h],0,2):0),
      items:vec(ITEMS.length,i=>num(v.items?.[i],[4,3,1,4,2,2,1,1][i],999)),gear,worn,serial:Math.max(num(v.serial,0,999999999),0,...ids),
      refine:vec(4,i=>num(v.refine?.[i],0,10)),ore:num(v.ore),pets,pet:pets[num(v.pet,16,PETS.length-1)]?.id ?? 16,
      seen:vec(PETS.length,i=>!!pets[i] || !!v.seen?.[i]),
      seed:num(v.seed,0,4294967295) || (Date.now()>>>0) || 17,
      dropStreak:{key:num(v.dropStreak?.key,-1,314),count:num(v.dropStreak?.count,0,3)},
      quest:I.Quests.restore(v.quest),rift:num(v.rift,0,999),
      post:vec(9,i=>{
        const best=v.post?.[i], path=best?.path;
        return {time:num(best?.time,0,9999999),hero:num(best?.hero,0,3),
          path:typeof path==='string' && path.length<=6000 && path.length%5===0 && /^[0-9a-z]+$/.test(path)?path:''};
      }),
      visits:vec(5,i=>!!v.visits?.[i]),fish,fishSeen:vec(8,i=>!!v.fishSeen?.[i] || fish[i]>0),herbs:num(v.herbs),
      townTime:num(v.townTime,0,86400),lore:vec(I.STAGES.length,i=>!!v.lore?.[i]),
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
    if (!Number.isInteger(i) || !(points(r,h)>0) || !(r.skills[h][i]<skillCap(r.lv))) return false;
    r.skills[h][i]++;
    return true;
  }

  function buy(profile,index,qty=1) {
    const r=profile.rpg;
    if (!Number.isInteger(index) || !ITEMS[index] || ![1,5,10].includes(qty) || r.items[index]+qty>999) return false;
    const price=ITEMS[index][2]*qty;
    if (profile.coins<price) return false;
    profile.coins-=price;
    r.items[index]+=qty;
    I.Quests.track(profile,'shop',qty);
    return true;
  }

  function gearDrop(profile,area,job,source='foe') {
    const r=profile.rpg;
    const loot=source==='giant' ? {rank:4,chance:.25} : source==='boss' ? I.REGIONS[area].bossLoot : null;
    let rank=0;
    if(source==='legend') rank=4;
    else if(loot) {
      rank=loot.rank;
      if(random(r)>=(loot.chance ?? rarityOdds[rank])) return {item:null,recycled:null};
    } else if(source==='post') {
      const roll=random(r);
      rank=roll>=.907 ? 4 : roll>=.817 ? 3 : 2;
    }
    const roll=random(r);
    const slots=loot?.slots ?? [0,1,2,3];
    const slot=slots.length<4 ? slots[Math.floor(roll*slots.length)] : roll<.36 ? 0 : 1+Math.floor((roll-.36)*3/.64);
    const item={id:++r.serial,slot,
      job:r.job ?? job,rank,area,affix:Math.floor(random(r)*affixes.length),
      roll:Math.floor(random(r)*3)-1,locked:false};
    const group=(area*5+rank)*7;
    const last=r.dropStreak;
    let key=group+slotKey(item);
    if(last?.key===key && last.count===3 && slots.length>1) {
      const alternatives=slots.filter(candidate=>candidate!==slot);
      item.slot=alternatives[Math.floor(random(r)*alternatives.length)];
      key=group+slotKey(item);
    }
    r.dropStreak={key,count:last?.key===key ? Math.min(3,last.count+1) : 1};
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
    if(!item || (r.job!==undefined && h!==r.job) || (item.slot===0 && item.job!==h)) return false;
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
    if(!Number.isInteger(id) || !PETS[id] || id===16 || !Number.isInteger(rank) || !QUALITY[rank]) return null;
    const r=profile.rpg, prev=r.pets[id];
    const pet={id,rank:Math.max(prev?.rank || 0,rank),bond:Math.min(maxBond,prev ? prev.bond+12+rank*4 : 0)};
    r.pets[id]=pet;
    r.seen[id]=true;
    I.Quests.track(profile,'catch');
    return pet;
  }

  function stats(r,h) {
    const skill=r.skills[h], pet=r.pets[r.pet], k=PETS[pet.id][2];
    const s={pet,skill,path:r.paths[h],hp:Math.floor((r.lv-1)*2.4)+skill[4]*8,damage:Math.floor((r.lv-1)*1.6),mp:skill[4]*4,
      crit:skill[3]*2,money:0,spirit:skill[6]*8,dash:skill[7]*5,attackSpeed:skill[7]*2,armor:0,cool:skill[5]*4,
      regen:0,xp:0,mana:0,air:0,potion:0,critDmg:0,basic:0,basicCrit:0,drain:0,art:0,boss:0,skillDmg:0};
    s[k]+=petPower(pet);
    for(const g of r.gear) {
      if (r.worn[slotKey(g)]!==g.id || (g.slot===0 && g.job!==h)) continue;
      for(const [key,value] of Object.entries(gearBonuses(g,r.refine[g.slot]))) s[key]+=value;
    }
    s.armor=Math.min(55,s.armor);
    s.dash=Math.min(68,s.dash);
    s.attackSpeed=Math.min(30,s.attackSpeed);
    return s;
  }

  function encounter(r,area,part) {
    const rank=regionRank(area);
    if(random(r)>=rarityOdds[rank]) return null;
    const id=NESTS[area][Number(random(r)<.28+part*.09)];
    return {id,rank};
  }
  I.RPG={QUALITY,ITEMS,SLOTS,WEAPONS,PETS,NESTS,TALENTS,PATHS,MAX_LEVEL,MAX_SKILL,skillCap,BAG_SIZE,EXTRA_SLOTS,spares,salvageAll,
    itemArt,secondary,EVOLUTIONS,PET_MAX_LEVEL,EVOLVE_LEVEL,petArt,petName,petThreshold,petDamage,evolved,bond,
    restore,random,threshold,points,petLevel,petPower,petText,coinValue,oreValue,
    gearName,gearStat,gearLabels,slotKey,describeGear,experience,learn,buy,gearDrop,equip,dispose,smith,capture,stats,encounter};
})();
