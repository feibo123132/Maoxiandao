const {test}=require('node:test');
const assert=require('node:assert/strict');
for (const file of ['content','islands','quests','progress','game','enemies','voyage','trial','input','profile','town']) {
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
  assert.equal(migrated.records.length,24);
  assert.equal(I.unlock(migrated),6);
  assert.equal(migrated.rpg.lv,7);
  assert.equal(migrated.coins,899);
  assert.equal(migrated.prefs.keys.attack,'KeyF');
  assert.equal(migrated.prefs.keys.dash,'KeyL');
  assert.equal(migrated.prefs.keys.skill,'KeyU');
  assert.equal(new Set(Object.values(migrated.prefs.keys)).size,Object.keys(I.DEFAULTS).length);
  assert.deepEqual(backup(migrated),migrated);
});

test('island maps have working camps, terrain, collectibles and wild habitats',()=>{
  assert.equal(I.STAGES.length,24);
  assert.equal(I.HEROES.length,4);
  assert.equal(new Set(I.STAGES.map(s=>s.area)).size,9);
  assert.equal(new Set(I.STAGES.map(s=>s.name)).size,24);
  assert.equal(new Set(I.STAGES.map((_,i)=>I.chapterCode(i))).size,24);
  const nest=new Set();
  for(const [i,s] of I.STAGES.entries()) {
    const g=expedition(i%4,i);
    assert.equal(g.items.filter(x=>x.kind==='bell').length,3,s.name);
    assert.ok(g.wild.length<=3);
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

test('experience is shared, skill points and paths are independent and bounded',()=>{
  const {rpg:r}=fresh();
  assert.ok(R.learn(r,0,0));
  assert.equal(R.points(r,0),0);
  assert.equal(R.points(r,1),1);
  assert.equal(R.learn(r,0,1),false);
  assert.equal(R.experience(r,R.threshold(1)),1);
  assert.equal(r.xp,0);
  assert.equal(R.experience(r,1000000),28);
  assert.equal(r.lv,30); assert.equal(R.experience(r,10),0);
  for(let h=0;h<4;h++) {
    for(let i=0;i<5;i++) R.learn(r,h,0);
    assert.equal(r.skills[h][0],5);
    assert.equal(R.learn(r,h,0),false);
    assert.equal(R.points(r,h),25);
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

test('drops respect class, lock, equipped item, rarity guarantee and forging',()=>{
  const p=fresh(),r=p.rpg;
  const first=R.gearDrop(p,0,2).item;
  assert.equal(first.slot,0); assert.ok(first.rank>=1);
  assert.equal(R.equip(r,first.id,1),false); assert.ok(R.equip(r,first.id,2));
  assert.equal(R.dispose(p,first.id,true),false);
  const originally=R.stats(r,2).damage;
  assert.ok(originally>R.stats(r,1).damage);
  p.coins=30; r.ore=3;
  assert.equal(R.smith(p,0),true); assert.equal(R.smith(p,0),false);
  assert.equal(R.stats(r,2).damage,originally+2);
  assert.equal(p.coins,0); assert.equal(r.ore,0);
  const boss=R.gearDrop(p,8,1,'boss').item;
  assert.ok(boss.rank>=2);
  boss.locked=true; assert.equal(R.dispose(p,boss.id),false);
  const ranks=new Set();
  for(let i=0;i<500;i++) {
    const {item}=R.gearDrop(p,i%9,i%4);
    ranks.add(item.rank);
    assert.ok(r.pity<20 && r.gear.length<=R.BAG_SIZE+R.EXTRA_SLOTS);
  }
  assert.equal(ranks.size,5);
  assert.ok(r.gear.includes(first) && r.gear.includes(boss));
  for(const g of r.gear) g.locked=true;
  r.pity=19;
  const {item,recycled}=R.gearDrop(p,5,1);
  assert.equal(item.rank,4); assert.equal(r.pity,0);
  assert.equal(item,recycled);
  assert.equal(r.gear.length,100);
  boss.locked=false;
  assert.ok(R.dispose(p,boss.id,true));
  assert.equal(p.coins,R.coinValue(boss));
  assert.deepEqual(backup(p),p);
});

test('batch salvage preserves locked, equipped and rare items',()=>{
  const p=fresh(),r=p.rpg;
  for(let i=0;i<60;i++) R.gearDrop(p,0,0);
  R.equip(r,r.gear[0].id,0);r.gear[1].locked=true;
  const keep=r.gear.filter((g,i)=>i<2 || g.rank>=2);
  const value=R.spares(r).reduce((v,g)=>v+R.oreValue(g),0);
  assert.deepEqual(R.salvageAll(p),{count:60-keep.length,ore:value});
  assert.deepEqual(r.gear,keep);
  assert.deepEqual(R.salvageAll(p),{count:0,ore:0});
  assert.equal(r.ore,value);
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
    for(const n of t.npcs) seen.add(n.id);
    const initial=positions();
    for(let phase=0;phase<4;phase++) {
      t.tick=phase*10800;
      for(let j=0;j<630;j++) t.step([{}]);
      assert.deepEqual(positions(),initial);
    }
    t.travel((i+1)%5); t.travel(i);
    assert.deepEqual(positions(),initial);
    for(let j=0;j<400 && t.district===i;j++) t.step([{right:true}]);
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
