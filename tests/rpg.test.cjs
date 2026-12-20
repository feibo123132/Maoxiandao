const {test}=require('node:test');
const assert=require('node:assert/strict');
for (const file of ['content','islands','quests','progress','game','enemies','voyage','trial','input','profile','town','art','wardrobe','render']) {
  require('../src/'+file+'.js');
}
const I=globalThis.Isle;
const {RPG:R,Quests:Q}=I;
const fresh=()=>I.createProfile({rpg:{seed:49171,quest:{salt:73}}});
const expedition=(hero=0,stage=0,profile=fresh())=>new I.Voyage({profile,hero,stage});
const backup=profile=>I.readBackup(JSON.stringify({format:I.SAVE_KEY,profile}));

test('migration preserves old routes, keyboard choices and coins',()=>{
  const profile=fresh();
  profile.records=Array.from({length:6},()=>({stars:3,bells:3,time:80}));
  profile.coins=899; profile.hero=1;
  delete profile.rpg;
  profile.prefs.keys={attack:'KeyF',skill:'KeyL',dash:'KeyU'};
  delete profile.prefs.keyLayout;
  const migrated=backup(profile);
  assert.equal(migrated.records.length,45);
  assert.equal(I.unlock(migrated),15);
  assert.equal(migrated.rpg.lv,I.REGIONS[3].level);
  assert.equal(migrated.coins,899);
  assert.equal(migrated.prefs.keys.attack,'KeyF');
  assert.equal(migrated.prefs.keys.dash,'KeyL');
  assert.equal(migrated.prefs.keys.skill,'KeyU');
  assert.equal(new Set(Object.values(migrated.prefs.keys)).size,Object.keys(I.DEFAULTS).length);
  assert.deepEqual(backup(migrated),migrated);
});

test('island maps have working camps, terrain, collectibles and wild habitats',()=>{
  assert.equal(I.STAGES.length,45);
  assert.equal(I.HEROES.length,4);
  assert.equal(new Set(I.STAGES.map(s=>s.area)).size,9);
  assert.equal(new Set(I.STAGES.map(s=>s.name)).size,45);
  assert.equal(new Set(I.STAGES.map((_,i)=>I.chapterCode(i))).size,45);
  const nest=new Set();
  for(const [i,s] of I.STAGES.entries()) {
    const g=expedition(i%4,i);
    assert.equal(g.items.filter(x=>x.kind==='bell').length,3,s.name);
    assert.ok(g.wild.length<=1);
    assert.ok(g.page && g.page.y>0 && g.page.x<g.arenaX,s.name);
    assert.ok(s.camp<g.arenaX && g.floor(s.camp).base);
    assert.ok(g.wild.every(w=>R.NESTS[s.area].includes(w.id) && w.y>0 && w.x<g.arenaX));
    for(const n of R.NESTS[s.area]) nest.add(n);
    for(const [kind] of s.enemies) assert.ok(I.MONSTERS[kind]);
    for(let j=0;j<60;j++) g.step([{}]);
    assert.ok(Number.isFinite(g.players[0].hp));
  }
  assert.equal(nest.size,18);
  assert.equal(nest.has(16),false);
});

test('the skill cap expands gradually and a level 60 character must still choose a build',()=>{
  const {rpg:r}=fresh();
  assert.ok(R.learn(r,0,0));
  assert.equal(R.points(r,0),0);
  assert.equal(R.points(r,1),1);
  assert.equal(R.learn(r,0,1),false);
  assert.equal(R.experience(r,R.threshold(1)),1);
  assert.equal(r.xp,0);
  assert.equal(R.experience(r,1000000),58);
  assert.equal(r.lv,60); assert.equal(R.experience(r,10),0);
  for(let h=0;h<4;h++) {
    for(let i=0;i<10;i++) R.learn(r,h,0);
    assert.equal(r.skills[h][0],10);
    assert.equal(R.learn(r,h,0),false);
    assert.equal(R.points(r,h),50);
    r.paths[h]=h%2+1;
    assert.equal(R.stats(r,h).path,h%2+1);
  }
  const p=I.createProfile({rpg:{lv:3,skills:r.skills,paths:r.paths,xp:-1,pet:99,
    gear:[{id:1},{id:1},{id:-7}],worn:[9],items:[-3,999999]}});
  assert.equal(p.rpg.gear.length,1); assert.equal(p.rpg.worn[0],0);
  assert.equal(p.rpg.xp,0); assert.equal(p.rpg.pet,16);
  assert.deepEqual(p.rpg.paths,[0,0,0,0]);
  assert.equal(R.points(p.rpg,3),0);
});

test('level costs increase by a factor of 1.8 and old saves keep their earned XP',()=>{
  const p=fresh(),r=p.rpg;
  r.xp=83;
  const restored=backup(p).rpg;
  assert.equal(restored.lv,1);
  assert.equal(restored.xp,83);
  assert.equal(R.experience(restored,218),0);
  assert.equal(restored.xp,301);
  assert.equal(R.experience(restored,1),1);
  assert.equal(restored.xp,0);
  for(let lv=1;lv<R.MAX_LEVEL;lv++) {
    const oldCost=130+38*lv;
    assert.equal(R.threshold(lv),Math.floor((9*oldCost+2)/5));
  }
  assert.equal(R.experience(restored,R.threshold(2)+R.threshold(3)+9),2);
  assert.equal(restored.lv,4);
  assert.equal(restored.xp,9);
});

test('all classes can learn, fight, use mana and dodge separately',()=>{
  for(const [h] of I.HEROES.entries()) {
    const g=expedition(h), p=g.players[0];
    g.step([{tech:true}]);
    assert.ok(g.events.some(e=>e.type==='tech' && e.hero===h));
    assert.ok(p.mp<p.maxMp && p.techCD>0);
    const f=expedition(h);
    f.step([{skill:true}]);
    assert.equal(f.players[0].mp,f.players[0].maxMp-24);
    assert.ok(f.players[0].skillCD>0);
    const k=expedition(h);
    k.step([{dash:true}]);
    assert.ok(k.players[0].dashCD>0 && !k.players[0].skillCD);
    assert.equal(k.players[0].mp,k.players[0].maxMp);
  }
});

test('fighter held attacks leave recovery after the finisher and require close range',()=>{
  const g=expedition(3),p=g.players[0];
  g.enemies.length=0;
  const punches=[];
  for(let i=0;i<60;i++) {
    g.step([{attack:true}]);
    for(const e of g.events) if(e.type==='fist') punches.push([g.tick,e.up]);
    g.events.length=0;
  }
  assert.deepEqual(punches,[[5,false],[19,false],[36,true],[59,false]]);

  g.random=()=>.5;
  const close=g.spawn('pig',p.x+85,p.y),far=g.spawn('pig',p.x+137,p.y);
  p.chain=1;
  g.strike(p);
  assert.equal(close.maxHp-close.hp,22);
  assert.equal(far.hp,far.maxHp);
  p.chain=3;
  g.strike(p);
  assert.equal(far.maxHp-far.hp,36);
});

test('all region bosses build a walk cycle from actual travel and stop it to telegraph',()=>{
  for(const region of I.REGIONS) {
    const g=expedition(0,region.first+region.count-1),p=g.players[0];
    const e=g.spawn(region.boss,g.arenaX+600);
    p.x=g.arenaX+200;
    e.cd=100;
    const start=e.x;
    for(let i=0;i<40;i++) I.think(g,e);
    assert.ok(e.walking && e.x<start && e.stride>48,region.boss);
    assert.ok(Math.abs(e.stride-(start-e.x))<1e-8);
    assert.equal(I.art.boxes[e.def.sheet+'-walk'].length,12);
    p.x=e.x;
    for(let i=0;i<15;i++) I.think(g,e);
    assert.equal(e.walking,false);
    assert.equal(e.stride,0);
    e.cd=1;
    I.think(g,e);
    assert.equal(e.state,'warn');
    assert.equal(e.walking,false);
  }
});

test('passive points and equipped fist weapons speed up sustained normal attacks',()=>{
  const p=fresh(),r=p.rpg,glove={id:1,slot:0,job:3,rank:1,area:0,affix:3,roll:0};
  r.gear.push(glove);
  const time=()=>{
    const g=expedition(3,0,p);
    g.enemies.length=0;
    let hits=0;
    for(let tick=0;tick<360 && hits<18;tick++) {
      g.step([{attack:true}]);
      hits+=g.events.filter(e=>e.type==='fist').length;
      g.events.length=0;
    }
    assert.equal(hits,18);
    return g.tick;
  };
  const baseline=time();
  assert.equal(R.stats(r,3).attackSpeed,0);
  assert.ok(R.learn(r,3,7));
  assert.equal(R.stats(r,3).attackSpeed,2);
  const trained=time();
  assert.ok(trained<baseline);
  assert.ok(R.equip(r,glove.id,3));
  assert.equal(R.stats(r,3).attackSpeed,8);
  assert.equal(I.Wardrobe.outfit({...p,hero:3}).sheet,'fist-leaf');
  assert.ok(R.describeGear(glove).includes('攻速 +6%') && time()<trained);
  assert.equal(R.stats(r,2).attackSpeed,0);
  assert.equal(R.stats(backup(p).rpg,3).attackSpeed,8);
  r.lv=60;r.skills[3][7]=10;
  Object.assign(glove,{rank:4,area:8,roll:1});
  r.refine[0]=10;
  assert.equal(R.stats(r,3).attackSpeed,30);
});

test('fighter punches skip the glove sprite and loot uses the same icon and dye as inventory',()=>{
  const game=new I.Adventure({hero:3}),p=game.players[0];
  const renderer=Object.assign(Object.create(I.Renderer.prototype),{
    game,settings:{motion:true},effects:[],dust:[],shake:0
  });
  const noop=()=>{};
  const draws=[],filters=[];
  const c={
    filter:'none',save(){filters.push(this.filter);},restore(){this.filter=filters.pop();},
    translate:noop,scale:noop,rotate:noop,
    beginPath:noop,arc:noop,fill:noop,stroke:noop,lineTo:noop,closePath:noop,
    createRadialGradient:()=>({addColorStop:noop}),
    drawImage(...args){draws.push({args,filter:this.filter});}
  };
  const moves=[
    ()=>game.strike(p),
    ()=>{p.chain=3;game.strike(p);},
    ()=>{p.skill=30;game.cast(p);},
    ()=>game.technique(p)
  ];
  for(const move of moves) {
    game.events.length=renderer.effects.length=renderer.dust.length=0;
    move();
    renderer.update(game.events.filter(e=>e.type==='fist'));
    assert.equal(renderer.effects.length,1);
    renderer.paintFx(c,game.tick+1,false);
    assert.equal(draws.length,0);
  }
  for(const [slot,rank,job,area,affix] of [[0,0,3,0,0],[1,1,2,1,5],[2,2,1,2,3],[3,4,0,8,6]]) {
    renderer.effects.length=renderer.dust.length=draws.length=0;
    const item={slot,job,rank,area,affix};
    renderer.update([{type:'drop',x:p.x,y:p.y,item}]);
    renderer.paintFx(c,game.tick+1,false);
    assert.equal(draws.length,1);
    const [sheet,frame]=I.Wardrobe.tile(item);
    const [l,a,r,b]=I.art.boxes[sheet][frame],w=r-l,h=b-a;
    const {args,filter}=draws[0],dye=I.Wardrobe.dye(item);
    assert.deepEqual(args.slice(1,5),[l,a,w,h]);
    assert.ok(Math.abs(args[7]/args[8]-w/h)<1e-10);
    assert.ok(Math.abs(Math.max(args[7],args[8])-52)<1e-10);
    assert.equal(filter,dye ? 'hue-rotate('+dye+'deg)' : 'none');
    assert.equal(c.filter,'none');
  }
});

test('drops respect class, equipped items, locks, forging and bag capacity',()=>{
  const p=fresh(),r=p.rpg;
  r.seed=1;
  const first=R.gearDrop(p,0,2).item;
  assert.equal(first.slot,0); assert.equal(first.rank,0);
  assert.equal(R.equip(r,first.id,1),false); assert.ok(R.equip(r,first.id,2));
  assert.equal(R.dispose(p,first.id,true),false);
  const originally=R.stats(r,2).damage;
  assert.ok(originally>R.stats(r,1).damage);
  p.coins=30; r.ore=3;
  assert.equal(R.smith(p,0),true); assert.equal(R.smith(p,0),false);
  assert.equal(R.stats(r,2).damage,originally+2);
  assert.equal(p.coins,0); assert.equal(r.ore,0);
  const boss=R.gearDrop(p,8,1,'legend').item;
  assert.equal(boss.rank,4);
  boss.locked=true; assert.equal(R.dispose(p,boss.id),false);
  for(let i=2;i<R.BAG_SIZE;i++) R.gearDrop(p,i%9,i%4);
  const ordinary=R.gearDrop(p,8,1);
  assert.equal(ordinary.item,ordinary.recycled);
  assert.equal(r.gear.length,R.BAG_SIZE);
  for(let i=0;i<R.EXTRA_SLOTS;i++) R.gearDrop(p,8,1,'legend');
  assert.ok(r.gear.includes(first) && r.gear.includes(boss));
  for(const g of r.gear) g.locked=true;
  const {item,recycled}=R.gearDrop(p,8,1,'legend');
  assert.equal(item.rank,4);
  assert.equal(item,recycled);
  assert.equal(r.gear.length,R.BAG_SIZE+R.EXTRA_SLOTS);
  boss.locked=false;
  assert.ok(R.dispose(p,boss.id,true));
  assert.equal(p.coins,R.coinValue(boss));
  assert.deepEqual(backup(p),p);
});

test('ordinary gear rolls at 6% for young foes and 9% for mature foes, even before the first drop',()=>{
  for(const [kind,seed,expected] of [
    ['sprout',2124,1], ['sprout',2126,0],
    [I.MONSTERS.sprout.adult,2201,1], [I.MONSTERS.sprout.adult,2204,0]
  ]) {
    const g=expedition();
    g.r.seed=seed;
    g.rewardKill(g.spawn(kind,500),g.players[0]);
    assert.equal(g.goods.length,expected,kind+' seed '+seed);
    assert.equal(g.r.serial,expected);
    if(expected) assert.equal(g.goods[0].rank,0);
  }
});

test('field drops stay ordinary and bosses either drop excellent or better or miss',()=>{
  for(const [area,region] of I.REGIONS.entries()) {
    const stage=region.first+region.count-1;
    const p=fresh(),g=expedition(0,stage,p),hero=g.players[0];
    for(const source of ['foe','chest','challenge']) assert.equal(g.drop(0,0,source).rank,0);
    const boss=g.spawn(I.STAGES[stage].boss,g.arenaX+200);
    p.rpg.seed=423;
    g.rewardKill(boss,hero);
    assert.equal(g.goods.length,3);
    p.rpg.seed=1972;
    g.rewardKill(boss,hero);
    assert.equal(g.goods.at(-1).rank,[1,1,2,2,3,3,3,4,4][area]);
    assert.equal(g.goods.at(-1).area,area);
  }
  const p=fresh();
  assert.ok(R.gearDrop(p,0,0,'post').item.rank>=2);
  const prize=R.gearDrop(p,0,0,'legend').item;
  assert.equal(prize.rank,4);
  assert.deepEqual(backup(p).rpg.gear.at(-1),prize);
});

test('boss rolls follow the configured rates and three repeats block only the same equipment',()=>{
  const pools=[[0,1],[2,3],[2,3],[0,1],[1],[2,3],[0],[2,3],[0,1]];
  const ranks=[1,1,2,2,3,3,3,4,4],odds=[0,.32,.24,.16,.08];
  for(const [area,pool] of pools.entries()) {
    const p=fresh(),draws=16000,slots=new Set();
    const rank=ranks[area],chance=odds[rank];
    let count=0;
    for(let n=0;n<draws;n++) {
      const {item}=R.gearDrop(p,area,0,'boss');
      if(!item) continue;
      assert.equal(item.rank,rank);
      slots.add(item.slot);
      count++;
    }
    assert.deepEqual([...slots].sort(),pool);
    assert.ok(Math.abs(count/draws-chance)<.012);
  }

  for(const [area,wanted] of [[0,[0,0,0,1]],[4,[1,1,1,1]],[6,[0,0,0,0]],[7,[2,2,2,3]],[8,[0,0,0,1]]]) {
    const p=fresh();
    const slots=wanted.map(()=>{
      p.rpg.seed=1972;
      return R.gearDrop(p,area,0,'boss').item.slot;
    });
    assert.deepEqual(slots,wanted);
    assert.deepEqual(backup(p).rpg.dropStreak,p.rpg.dropStreak);
  }

  let repeat=fresh();
  for(let i=0;i<3;i++) {
    repeat.rpg.seed=1;
    assert.equal(R.gearDrop(repeat,0,0).item.slot,0);
  }
  repeat=backup(repeat);
  repeat.rpg.seed=423;
  assert.equal(R.gearDrop(repeat,0,0,'boss').item,null);
  repeat.rpg.seed=1;
  const fourth=R.gearDrop(repeat,0,0).item;
  assert.notEqual(fourth.slot,0);
  assert.equal(fourth.rank,0);
  repeat.rpg.seed=1;
  assert.equal(R.gearDrop(repeat,0,0).item.slot,0);
});

test('excellent weapons gain damage over ordinary weapons despite worse rolls',()=>{
  const ordinary={id:1,slot:0,job:3,rank:0,area:1,affix:0,roll:0};
  const excellent={id:2,slot:0,job:3,rank:1,area:0,affix:3,roll:1};
  const p=fresh();
  p.rpg.gear.push(ordinary,excellent);
  const r=backup(p).rpg;
  assert.deepEqual(R.describeGear(r.gear[0]),['伤害 +4%','攻速 +4%']);
  assert.deepEqual(R.describeGear(r.gear[1]),['伤害 +7%','攻速 +7%','魔力 +4']);
  assert.ok(R.equip(r,ordinary.id,3));
  const ordinaryDamage=R.stats(r,3).damage;
  assert.ok(R.equip(r,excellent.id,3));
  assert.equal(R.stats(r,3).damage,ordinaryDamage+3);

  for(const {area} of I.REGIONS) {
    const bestOrdinary={...ordinary,area,roll:1};
    const worstExcellent={...excellent,area,roll:-1};
    assert.ok(R.gearStat(worstExcellent)>=R.gearStat(bestOrdinary)+2);
  }
});

test('the same equipment has bounded persistent rolls and late weapons stay within the damage budget',()=>{
  const p=fresh();
  p.rpg.seed=2;
  const low=R.gearDrop(p,8,0).item;
  p.rpg.seed=3;
  const high=R.gearDrop(p,8,0).item;
  assert.equal(R.gearName(high),R.gearName(low));
  assert.ok(R.gearStat(high)>R.gearStat(low));
  assert.deepEqual(backup(p).rpg.gear,[low,high]);
  const legacy=structuredClone(p);
  delete legacy.rpg.gear[0].roll;
  assert.equal(backup(legacy).rpg.gear[0].roll,0);

  let prior=0;
  for(const region of I.REGIONS) {
    const best={slot:0,area:region.area,rank:4,roll:1};
    const stat=R.gearStat(best,10);
    assert.ok(stat>=prior && stat<=47);
    prior=stat;
  }
});

test('batch salvage preserves locked, equipped and rare items',()=>{
  const p=fresh(),r=p.rpg;
  for(let i=0;i<60;i++) R.gearDrop(p,0,0,i>=58?'legend':'foe');
  R.equip(r,r.gear[0].id,0);r.gear[1].locked=true;
  const keep=r.gear.filter((g,i)=>i<2 || g.rank>=2);
  const value=R.spares(r).reduce((v,g)=>v+R.oreValue(g),0);
  assert.deepEqual(R.salvageAll(p),{count:60-keep.length,ore:value});
  assert.deepEqual(r.gear,keep);
  assert.deepEqual(R.salvageAll(p),{count:0,ore:0});
  assert.equal(r.ore,value);
});

test('pet levels, maturity and capped bond survive save round trips and recapture',()=>{
  const p=fresh(),buddy=R.capture(p,0,4);
  assert.equal(R.petLevel(buddy),1);
  assert.equal(R.petDamage(buddy),23);
  for(let level=2;level<=60;level++) {
    R.bond(buddy,R.petThreshold(level)-1-buddy.bond);
    assert.equal(R.petLevel(buddy),level-1);
    assert.equal(R.bond(buddy,1),1);
    assert.equal(R.petLevel(buddy),level);
    assert.equal(R.evolved(buddy),level>=31);
  }
  assert.equal(R.petDamage(buddy),32);
  assert.equal(R.bond(buddy,100),0);
  assert.equal(R.capture(p,buddy.id,0).bond,R.petThreshold(60));
  assert.deepEqual(backup(p).rpg.pets[buddy.id],buddy);
  p.rpg.pets[buddy.id].bond=324;
  const restored=backup(p).rpg.pets[buddy.id];
  assert.equal(restored.bond,324);
  assert.equal(R.evolved(restored),false);
});

test('letters require four hearts and cannot be claimed again after reload or a new day',()=>{
  let p=fresh();
  assert.equal(Q.LETTERS.length,Q.FOLKS.length);
  for(let id=0;id<20;id++) {
    assert.equal(Q.readLetter(p,id),false);
    for(let day=0;day<4;day++) {
      Q.refresh(p,20261201+day+id*4);
      Q.greet(p,id);
    }
    assert.equal(Q.readLetter(p,id),true);
    p=backup(p); Q.refresh(p,20261224);
    assert.equal(Q.readLetter(p,id),false);
  }
  p.rpg.fish[2]=3;
  p=backup(p); p.rpg.fish[2]=0;
  assert.equal(backup(p).rpg.fishSeen[2],true);
});

test('potions cost money, consume once and respect cooldown, changing gear does not heal',()=>{
  const g=expedition(),p=g.players[0],r=g.r;
  assert.equal(R.buy(g.profile,0),false);
  g.profile.coins=103;
  for(let i=0;i<4;i++) assert.equal(R.buy(g.profile,i),true);
  assert.equal(g.profile.coins,0);
  assert.equal(g.use(0),false);
  p.hp=1; p.mp=0;
  r.skills[0][4]=1;g.sync();r.skills[0][4]=0;g.sync();
  assert.equal(p.hp,1); assert.equal(p.mp,0);
  const items=r.items.slice();
  assert.equal(g.use(0),true); assert.ok(p.hp>1);
  assert.equal(r.items[0],items[0]-1);
  assert.equal(g.use(1),false);
  for(let i=0;i<120;i++) g.step([{}]);
  assert.equal(g.use(1),true); assert.ok(p.mp>=55);
  for(let i=0;i<120;i++) g.step([{}]);
  assert.equal(g.use(2),true); assert.equal(p.fury,1200);
  r.items[3]=999;g.profile.coins=200;
  assert.equal(R.buy(g.profile,3),false);
  assert.equal(R.buy(g.profile,2,-1),false);
});

test('net timing, missed attempts, bonding and companion-specific effects',()=>{
  const g=expedition(),r=g.r, target=g.wild[0],initial=r.items[3];
  assert.equal(g.beginCatch(),false);
  g.players[0].x=target.x;
  g.players[0].y=target.y+28;
  assert.ok(g.beginCatch());
  const span=g.catchWidth();
  assert.equal(g.throwNet(0),false);
  assert.equal(g.status,'play');
  assert.ok(g.beginCatch()); assert.ok(g.catchWidth()>span);
  r.seed=1;
  assert.ok(g.throwNet(.5)); assert.equal(g.status,'play');
  assert.equal(g.throwNet(.5),false);
  assert.equal(r.items[3],initial-2);assert.ok(target.taken);
  assert.equal(g.bells,0); assert.ok(!g.events.some(e=>e.type==='bell'));
  R.capture(g.profile,target.id,4);R.capture(g.profile,target.id,0);
  assert.ok(r.pets[target.id].bond>0 && r.pets[target.id].rank===4);
  for(let i=0;i<R.PETS.length;i++) {
    R.capture(g.profile,i,3); r.pet=i;g.sync();
    assert.equal(g.pet.id,i);
    assert.ok(g.stats[R.PETS[i][2]]>0);
  }
  assert.deepEqual(backup(g.profile),g.profile);
});

test('daily turnover keeps story, tracks unique meetings and rejects duplicate payment',()=>{
  const p=fresh(),q=p.rpg.quest;
  assert.ok(Q.refresh(p,20261218)); assert.equal(Q.refresh(p,20261218),false);
  const offered=Q.tasks(p);
  assert.equal(offered.filter(t=>t.group==='日常').length,3);
  assert.equal(new Set(offered.filter(t=>t.group==='偶遇').map(t=>t.owner)).size,5);
  assert.deepEqual(Q.tasks(backup(p)),offered);
  assert.ok(Q.accept(p,'p5',5)); assert.ok(Q.accept(p,'m0',0));
  assert.equal(Q.accept(p,'p5',5),false);
  assert.equal(Q.accept(p,'d0',2),false);assert.ok(Q.accept(p,'d0',0));
  Q.greet(p,18);Q.greet(p,18);
  assert.equal(q.hearts[18],1);
  assert.equal(Q.claim(p,'p5',18),null);
  const reward=Q.claim(p,'p5',5);
  assert.ok(reward);assert.equal(p.coins,reward.gold);assert.equal(q.done,1);
  assert.equal(Q.claim(p,'p5',5),null);
  assert.ok(Q.refresh(p,20261219));
  assert.ok(!q.tasks.d0 && q.tasks.m0 && q.tasks.p5.paid);
  assert.notDeepEqual(Q.tasks(p).map(t=>t.name),offered.map(t=>t.name));
  Q.greet(p,18);assert.equal(q.hearts[18],2);
  for(let i=0;i<12;i++) {
    const id='m'+i;
    if(i) assert.ok(Q.accept(p,id,0));
    assert.equal(Q.claim(p,id,0),null);
    p.records[Q.MAIN[i][0]-1].stars=1;
    const done=Q.claim(p,id,0);assert.ok(done);
    if(i%4===3) assert.equal(done.gear.item.rank,4);
    assert.equal(Q.claim(p,id,0),null);
  }
  assert.equal(q.chapter,12);
  assert.equal(Q.tasks(p).some(t=>t.group==='主线'),false);
  assert.deepEqual(backup(p),p);
});

test('a complete walk of the five districts, residents, portals and the village clock',()=>{
  const p=fresh(),t=new I.Town(p);
  const seen=new Set(),start=t.time;
  assert.equal(t.near().id,0);
  t.step([{interact:true}]);assert.equal(t.action.id,0);t.action=null;
  const positions=()=>t.npcs.map(({id,x,y})=>[id,x,y]);
  for(let i=0;i<5;i++) {
    assert.equal(t.district,i);
    assert.equal(t.portals.length,2);
    for(const n of t.npcs) {
      assert.equal(seen.has(n.id),false);
      seen.add(n.id);
    }
    const initial=positions();
    for(let phase=0;phase<4;phase++) {
      t.tick=phase*10800;
      for(let j=0;j<630;j++) t.step([{}]);
      assert.deepEqual(positions(),initial);
    }
    t.travel((i+1)%5); t.travel(i);
    assert.deepEqual(positions(),initial);
    for(const {room} of t.doors) {
      assert.ok(t.enter(room.key));
      assert.equal(t.npcs.length,1);
      const post=positions();
      assert.equal(seen.has(room.owner),false);
      seen.add(room.owner);
      for(let j=0;j<135;j++) t.step([{left:true,up:true}]);
      assert.ok(t.x>=0 && t.y>=t.bounds().min);
      const old=t.y;
      for(let j=0;j<167;j++) t.step([{right:true,down:true}]);
      assert.ok(t.y>old && t.y<=t.bounds().max);
      assert.deepEqual(positions(),post);
      assert.ok(t.leave());
      assert.equal(t.near()?.room,room);
      assert.equal(t.x,room.x);
      assert.deepEqual(positions(),initial);
    }
    for(let j=0;j<430 && t.district===i;j++) t.step([{right:true}]);
  }
  assert.equal(seen.size,20);
  assert.ok(p.rpg.visits.every(Boolean));assert.equal(t.district,0);
  assert.notEqual(t.time,start);
  assert.equal(new I.Town(backup(p)).time,t.time);
  t.travel(3,100);assert.ok(t.near().warp);
});

test('collecting every note before meeting the astronomer still allows her quest',()=>{
  const p=fresh();
  p.rpg.lore.fill(true);
  assert.ok(Q.accept(p,'p4',4));
  assert.ok(Q.claim(p,'p4',4));
  assert.equal(Q.claim(p,'p4',4),null);
});

test('seals block movement until the marked encounter is resolved',()=>{
  for(const mode of ['rescue','siege']) {
    const g=expedition(2,I.STAGES.findIndex(s=>s.mode===mode));
    const m=g.challenge[0],p=g.players[0];
    p.x=m.x+240;g.progressLocks(p);
    assert.equal(p.x,m.x+174);
    assert.ok(m.started && !m.done && m.group.every(e=>e.marked));
    for(const e of m.group) e.hp=0;
    g.progressLocks(p);assert.ok(m.done);
    const earned=g.xpEarned;g.progressLocks(p);
    assert.equal(g.xpEarned,earned);
  }
});

test('both giant arenas unlock after the ending, skip mobs and bank exactly once outside the story',()=>{
  const profile=fresh();
  assert.equal(I.canGiant(profile),false);
  assert.throws(()=>new I.Voyage({profile,giant:'furnace'}),RangeError);
  profile.records.at(-1).stars=1;
  const records=structuredClone(profile.records);
  assert.ok(I.canGiant(profile));
  assert.throws(()=>new I.Voyage({profile,giant:'void'}),RangeError);
  assert.throws(()=>new I.Voyage({profile,giant:'crescent',rift:3}),RangeError);
  for(const giant of ['furnace','crescent']) {
    for(const [seed,count] of [[35,1],[36,0]]) {
      const g=new I.Voyage({profile,giant,difficulty:1});
      assert.ok(g.arena && g.camera===g.arenaX);
      assert.deepEqual(g.enemies,[g.boss]);
      assert.equal(g.boss.kind,giant);
      assert.ok(g.boss.maxHp>22230 && g.boss.power>48);
      assert.equal(g.wild.length+g.items.length+g.challenge.length,0);
      profile.rpg.seed=seed; // First rolls straddle 25% at 0.24963 and 0.25002.
      g.hurtEnemy(g.boss,g.players[0],100000,'pet');
      for(let i=0;i<55;i++) g.step();
      assert.equal(g.status,'clear');
      assert.ok(!g.events.some(e=>e.type==='portal'));
      assert.ok(I.bank(profile,g));
      assert.equal(I.bank(profile,g),false);
      assert.equal(g.goods.length,count);
      if(count) assert.equal(g.goods[0].rank,4);
      assert.deepEqual(profile.records,records);
      assert.equal(profile.rpg.rift,0);
    }
    assert.equal(backup(profile).rpg.kills[giant],2);
  }
});

test('giants walk, telegraph and execute three distinct attacks per phase with a punish window',()=>{
  const profile=fresh();
  profile.records.at(-1).stars=1;
  const moves=new Set();
  for(const giant of Object.keys(I.GIANTS)) {
    for(const phase of [0,1]) {
      const g=new I.Voyage({profile,giant}), e=g.boss;
      g.players[0].inv=5000;
      if(phase) e.hp=Math.floor(e.maxHp/2);
      const seen=new Set(), warned=new Set();
      let walked=false,opening=false;
      for(let n=0;n<1150;n++) {
        g.step();
        walked ||= e.walking;
        opening ||= e.opening;
        if(e.state==='warn') warned.add(e.move);
        if(e.state==='act' && (g.zones.length || g.shots.length || e.y<g.endY)) seen.add(e.move);
      }
      assert.equal(e.phase,phase);
      assert.ok(walked && opening);
      assert.deepEqual(seen,new Set(Object.keys(e.def.moves)));
      assert.deepEqual(warned,seen);
      for(const m of seen) moves.add(m);
    }
  }
  assert.equal(moves.size,6);
});

test('rift uses three rounds, two non-repeating gift draws and isolated progression',()=>{
  const profile=fresh(),g=new I.Voyage({profile,stage:8,rift:3});
  const count=()=>g.enemies.filter(e=>e.hp && e.sentry).length;
  assert.equal(count(),4);
  for(let wave=1;wave<=3;wave++) {
    assert.equal(g.round,wave);
    if(wave===3) assert.ok(g.boss);
    for(const e of g.enemies) e.hp=0;
    g.step([{}]);
    if(wave===3) break;
    assert.equal(g.status,'crossroad');
    assert.equal(new Set(g.options).size,3);
    assert.ok(g.options.every(i=>!g.boosts.includes(i)));
    assert.equal(g.takeGift(999),false);
    assert.equal(g.takeGift(g.options[0]),true);
    assert.equal(g.status,'play');
    assert.equal(count(),wave===1?5:1);
  }
  for(let t=0;t<380 && g.status==='play';t++) g.step([{right:true}]);
  assert.equal(g.status,'clear');
  assert.ok(I.bank(profile,g));
  const earned=profile.coins;
  assert.equal(I.bank(profile,g),false);assert.equal(profile.coins,earned);
  assert.equal(profile.rpg.gear.at(-1).rank,4);
  assert.equal(profile.rpg.rift,3);assert.equal(I.unlock(profile),0);
  assert.equal(profile.records[8].stars,0);
});
