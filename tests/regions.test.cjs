const {test}=require('node:test');
const assert=require('node:assert/strict');
for(const name of ['content','islands','quests','progress','game','enemies','voyage','trial','courier','input','profile']) {
  require('../src/'+name+'.js');
}
const I=globalThis.Isle;
const {RPG:R,Quests:Q,REGIONS,STAGES,MONSTERS:M}=I;
const profile=(seed=19)=>I.createProfile({rpg:{seed}});
const voyage=(p,stage=0)=>new I.Voyage({profile:p,stage});

test('difficulty raises both forms of mobs independently of boss health',()=>{
  for(const [difficulty,mult] of [1.25,1.6,2].entries()) {
    const start=new I.Voyage({profile:profile(),difficulty});
    assert.equal(start.enemies[0].maxHp,[58,74,92][difficulty]);
    for(const r of REGIONS) {
      const stage=r.first+r.count-1;
      const game=new I.Voyage({profile:profile(),stage,difficulty});
      const spawn=kind=>game.spawn(kind,game.arenaX+897,game.endY,true);
      for(const family of r.species) {
        for(const kind of [family,M[family].adult]) {
          const expected=Math.round(M[kind].hp*((1+stage*.062)*mult));
          assert.equal(spawn(kind).maxHp,expected,kind);
        }
      }
      const bossScale=r.bossScale*[.78,1,1.25][difficulty];
      assert.equal(spawn(r.boss).maxHp,Math.round(M[r.boss].hp*bossScale),r.boss);
    }
  }
});

test('each of the nine regions requires its level and the whole preceding route',()=>{
  assert.equal(REGIONS.length,9);
  const p=profile();
  let prior=0;
  for(const [area,r] of REGIONS.entries()) {
    assert.ok(r.level>prior);
    assert.equal(r.first,p.records.filter(x=>x.stars).length);
    assert.equal(I.Post.firstStage[area],r.first);
    if(area) {
      assert.equal(I.canEnter(p,r.first),false);
      assert.equal(I.Post.unlocked(p,area),false);
      assert.equal(I.unlock(p),r.first-1);
      const need=I.entry(p,r.first).xp;
      assert.ok(need>0);
      R.experience(p.rpg,need-1);
      assert.equal(I.entry(p,r.first).xp,1);
      R.experience(p.rpg,1);
    }
    prior=p.rpg.lv;
    assert.ok(I.Post.unlocked(p,area));
    for(let i=r.first;i<r.first+r.count;i++) {
      assert.ok(I.canEnter(p,i));
      assert.equal(I.unlock(p),i);
      assert.equal(I.canEnter(p,i+1),false);
      p.records[i].stars=1;
    }
  }
  assert.equal(I.unlock(p),STAGES.length-1);
  assert.ok(I.canTrial(p));
  for(const index of [-1,STAGES.length,NaN,1.2,'3']) assert.equal(I.canEnter(p,index),false);
  p.records[2].stars=0;
  assert.equal(I.entry(p,STAGES.length-1).missing,2);
  assert.equal(I.canTrial(p),false);
  assert.equal(I.Post.unlocked(p,8),false);
  assert.equal(I.canRift(p,1),false);
});

test('rift sequence rotates through regional bosses without bypassing locked areas',()=>{
  const p=profile();
  p.rpg.lv=R.MAX_LEVEL;
  for(const [i,r] of REGIONS.entries()) {
    assert.equal(STAGES[I.riftStage(i+1)].boss,r.boss);
    if(i>=1) assert.equal(I.canRift(p,i+1),false);
    for(const record of p.records.slice(0,r.first)) record.stars=1;
    assert.equal(I.canRift(p,i+1),i>=3);
    assert.equal(I.canRift(p,i+2),false);
    p.rpg.rift++;
  }
  assert.equal(I.riftStage(10),I.riftStage(1));
  assert.ok(I.canRift(p,10));
  p.rpg.rift=8;p.rpg.lv=22;
  assert.equal(I.canRift(p,9),false);
});

test('all local families appear in both forms with distinct art, stats and a regional boss',()=>{
  const all=REGIONS.flatMap(r=>r.species);
  assert.equal(new Set(all).size,19);
  const frames=new Set();
  let last=0;
  for(const r of REGIONS) {
    const levels=STAGES.slice(r.first,r.first+r.count);
    assert.equal(levels.length,5);
    const end=levels.at(-1);
    assert.equal(end.boss,r.boss);
    const encounters=new Set();
    for(const [i,s] of levels.entries()) {
      assert.equal(s.area,r.area);
      assert.equal(s.minLevel,r.level);
      const group=s.enemies.concat(s.finish || []);
      for(const [kind] of group) {
        const m=M[kind];
        assert.ok(r.species.includes(m.family));
        if(!i) assert.ok(!m.mature);
        encounters.add(kind);
      }
    }
    for(const kind of r.species) {
      const m=M[kind], grown=M[m.adult];
      assert.ok(encounters.has(kind) && encounters.has(m.adult));
      assert.ok(grown.hp>m.hp && grown.damage>m.damage && grown.w>m.w && grown.h>m.h);
      assert.notEqual(grown.hint,m.hint);
      for(const form of [m,grown]) frames.add(form.sheet+':'+form.row);
    }
    const g=voyage(profile(),r.first+r.count-1);
    const boss=g.spawn(r.boss,g.arenaX+800,g.endY,true);
    assert.ok(boss.hp>last);
    last=boss.hp;
  }
  assert.equal(frames.size,38);
});

function arena(kind,second=false) {
  const stage=STAGES.findIndex(s=>s.boss===kind);
  const g=voyage(profile(),stage);
  const p=g.players[0];
  g.enemies=[];g.arena=true;g.camera=g.arenaX;
  p.x=g.arenaX+300;p.y=g.endY;p.inv=0;
  const e=g.boss=g.spawn(kind,g.arenaX+890,g.endY,true);
  e.cd=0;
  if(second) e.hp=Math.floor(e.maxHp/2);
  g.random=()=>.9;
  const advance=n=>{for(let i=0;i<n;i++) {g.tick++;I.think(g,e);}};
  advance(1);
  return {g,e,p,advance};
}

test('boss openers are unique, telegraphed and run in both phases',()=>{
  const openers=new Set();
  for(const r of REGIONS) for(const second of [false,true]) {
    const {g,e,advance}=arena(r.boss,second);
    openers.add(e.move);
    assert.equal(e.state,'warn');
    assert.ok(e.timer>=30 && e.def.signature && e.def.second);
    assert.equal(!!e.phase,second);
    assert.equal(g.events.filter(o=>o.type==='rage').length,Number(second));
    advance(e.timer);
    assert.equal(e.state,'act');
    advance(e.timer);
    assert.equal(e.state,'rest');
    assert.ok([e.x,e.y,...g.shots.flatMap(s=>[s.x,s.y,s.vx,s.vy]),...g.zones.flatMap(z=>[z.x,z.y,z.timer])].every(Number.isFinite));
    assert.equal(g.events.filter(o=>o.type==='rage').length,Number(second));
  }
  assert.equal(openers.size,9);
});

test('the king crashes, the moth fires from its reflection, and chained lightning tracks movement',()=>{
  const king=arena('king',true);
  king.advance(king.e.timer+29);
  assert.equal(king.e.x,king.g.arenaX+115);
  assert.ok(king.e.opening);
  assert.equal(king.g.shots.filter(s=>s.type==='acorn').length,3);
  const moth=arena('moth',true);
  moth.advance(moth.e.timer+48);
  assert.equal(moth.g.shots.filter(s=>s.x===moth.e.reflection).length,8);
  assert.equal(moth.g.shots.filter(s=>s.x===moth.e.x).length,5);
  const dragon=arena('dragon',true);
  const x=dragon.p.x;
  dragon.advance(dragon.e.timer);
  for(const step of [1,21,21]) {dragon.p.x+=100;dragon.advance(step);}
  assert.deepEqual(dragon.g.zones.map(z=>z.x),[x,x+100,x+200,x+300]);
  dragon.advance(15);
  assert.equal(dragon.g.shots.filter(s=>s.type==='wave').length,2);
});

test('shell protects its front, blizzards leave a moving safe lane, and lava returns before exposure',()=>{
  const {g,e,p,advance}=arena('shell',true);
  const hp=e.hp;
  g.hurtEnemy(e,p,100);
  p.x=e.x+120;
  g.hurtEnemy(e,p,100);
  assert.equal(hp-e.hp,138);
  advance(e.timer+46);
  assert.equal(g.shots.filter(s=>s.bounce).length,4);
  const wave=g.shots.find(s=>s.vx<0);
  wave.x=g.arenaX+2;g.moveShots();
  assert.ok(wave.vx>0 && !wave.bounce);
  const bear=arena('bear',true);
  const gap=bear.e.gap;
  assert.equal(bear.g.zones.length,4);
  bear.p.x=gap;
  for(const z of bear.g.zones) z.timer=1;
  bear.g.dangers();
  assert.equal(bear.p.hp,bear.p.maxHp);
  bear.advance(bear.e.timer+1);
  assert.notEqual(gap,bear.e.gap);
  assert.ok(bear.g.zones.every(z=>z.x!==bear.e.gap));
  const rock=arena('golem',true);
  assert.ok(rock.g.zones.every(z=>z.kind==='lava'));
  assert.equal(rock.g.zones.filter(z=>z.x===rock.p.x).length,2);
  rock.advance(rock.e.timer+84);
  assert.ok(rock.e.opening);
});

test('time stops before reversal, parry can be broken from behind, star gates replay old positions',()=>{
  const {g,e,advance}=arena('owl',true);
  advance(e.timer+1);
  const cog=g.shots[0];
  for(let i=0;i<33;i++) g.moveShots();
  const x=cog.x,vx=cog.vx;
  for(let i=0;i<34;i++) g.moveShots();
  assert.equal(cog.x,x);
  assert.equal(cog.vx,-vx);
  const front=arena('panda',true);
  front.g.hurtEnemy(front.e,front.p,100);
  assert.ok(front.e.counter);
  front.advance(front.e.timer+1);
  assert.deepEqual(front.g.shots.map(s=>s.type),['wave','leaf']);
  const back=arena('panda');
  back.p.x=back.e.x+120;
  back.g.hurtEnemy(back.e,back.p,100);
  assert.ok(back.e.opening && !back.e.counter);
  assert.equal(back.e.maxHp-back.e.hp,140);
  const end=arena('void');
  const marks=[150,450,650,730].map(x=>x+end.g.arenaX);
  end.e.state='idle';end.e.cd=0;end.e.tracks=marks.slice();end.e.hp=100;
  end.g.zones.length=0;
  end.advance(1);
  assert.deepEqual(end.g.zones.slice(0,4).map(z=>z.x),marks.reverse());
  assert.equal(end.g.zones.length,6);
});

test('each run has at most one wild pet and visible pets patrol walkable ground',()=>{
  assert.equal(new Set(R.NESTS.flat()).size,REGIONS.length*2);
  assert.ok(R.NESTS.every(pair=>pair.length===2 && !pair.includes(16)));

  for(const [rank,chance] of [.40,.32,.24,.16,.08].entries()) {
    const r={seed:53021},draws=12000,found=new Set();
    let count=0;
    for(let i=0;i<draws;i++) {
      const w=R.encounter(r,rank*2,0);
      if(!w) continue;
      assert.equal(w.rank,rank);
      found.add(w.id);
      count++;
    }
    assert.ok(Math.abs(count/draws-chance)<.015);
    assert.deepEqual(found,new Set(R.NESTS[rank*2]));
  }

  for(const [stage,s] of STAGES.entries()) {
    for(const seed of [97,19,8]) {
      const g=voyage(profile(seed),stage);
      assert.equal(g.wild.length,1);
      const [w]=g.wild;
      assert.equal(w.rank,Math.floor(s.area/2));
      assert.ok(R.NESTS[s.area].includes(w.id) && w.y>0 && w.x<g.arenaX);
      const floor=g.floor(w.x),start=w.x;
      g.explore();
      assert.notEqual(w.x,start);
      for(let i=0;i<300;i++) {
        g.explore();
        assert.equal(g.floor(w.x),floor);
        assert.ok(w.x>=w.left && w.x<=w.right);
      }
    }
  }

  const p=I.createProfile({rpg:{seed:3,dry:[2]}});
  for(let run=0;run<3;run++) {
    p.rpg.seed=3;
    const g=voyage(p);
    assert.equal(g.wild.length,0);
    g.status='clear';
    I.bank(p,g);
  }
  p.rpg.seed=19;
  const g=voyage(p),[w]=g.wild;
  assert.equal(g.r.seen[w.id],false);
  g.players[0].x=w.x;
  g.explore();
  assert.ok(g.r.seen[w.id] && !g.r.pets[w.id]);
});

test('feeding and net choice affect real odds, a perfectly aimed net may still fail, third miss ends the encounter',()=>{
  const g=voyage(profile()),r=g.r,w=g.wild[0];
  g.players[0].x=w.x;
  g.players[0].y=w.y+28;
  w.rank=4;
  assert.ok(g.beginCatch());
  const odds=g.catchChance(),span=g.catchWidth();
  const items=r.items.slice();
  assert.ok(g.bait());
  assert.equal(g.bait(),false);
  assert.equal(g.catchChance(),odds+17);
  g.net=7;
  assert.equal(g.catchChance(),odds+39);
  assert.ok(g.catchWidth()>span);
  assert.equal(g.throwNet(NaN),false);
  assert.equal(r.items[7],items[7]);
  r.seed=1950;
  assert.equal(g.throwNet(.5),false);
  assert.equal(r.items[7],items[7]-1);
  assert.equal(w.miss,1);
  assert.ok(g.beginCatch());
  assert.equal(g.catchChance(),odds+17+7);
  assert.ok(!g.bait());
  assert.equal(r.items[4],items[4]-1);
  assert.ok(!g.throwNet(0) && g.beginCatch());
  assert.ok(!g.throwNet(1));
  assert.ok(w.taken && !r.pets[w.id]);
  assert.equal(r.items[3],items[3]-2);
  assert.equal(g.beginCatch(),false);
});

test('each of the 19 companions evolves, learns an individual skill and retains its level across saves',()=>{
  const skills=new Set(),forms=new Set();
  for(const [id] of R.PETS.entries()) {
    const p=profile(),r=p.rpg;
    const buddy=r.pets[id] || R.capture(p,id,2);
    r.pet=id;
    R.bond(buddy,R.petThreshold(R.EVOLVE_LEVEL)-1);
    assert.equal(R.petLevel(buddy),30);
    const g=voyage(p),hero=g.players[0];
    assert.equal(g.pet.grown,false);
    forms.add(R.petArt(id).join(':'));
    g.trainPet(1);
    assert.equal(R.petLevel(buddy),31);
    assert.ok(g.pet.grown && g.events.some(e=>e.type==='evolve'));
    forms.add(R.petArt(id,true).join(':'));
    assert.equal(R.petName(buddy),R.EVOLUTIONS[id][0]);
    g.spawn('pig',hero.x+60);
    hero.hp-=50;hero.mp-=50;hero.skillCD=210;hero.techCD=100;
    g.petCD=0;g.companionSkill(hero);
    const fired=g.events.find(e=>e.type==='petSkill');
    assert.equal(fired?.text,R.EVOLUTIONS[id][1]);
    skills.add(fired.text);
    g.companionSkill(hero);
    assert.equal(g.events.filter(e=>e.type==='petSkill').length,1);
    assert.ok(g.petCD>0);
    const copy=I.createProfile(JSON.parse(I.serializeProfile(p)));
    assert.ok(R.evolved(copy.rpg.pets[copy.rpg.pet]));
    R.bond(buddy,R.petThreshold(R.PET_MAX_LEVEL));
    assert.equal(R.petLevel(buddy),60);
  }
  assert.equal(forms.size,38);
  assert.equal(skills.size,19);
});

test('equipped items change combat stats and armor reduces incoming damage',()=>{
  const p=profile(),r=p.rpg;
  const g=voyage(p),hero=g.players[0];
  const power=hero.power,hp=hero.maxHp,mp=hero.maxMp;
  const slots=new Set();
  for(let i=0;i<30 && slots.size<4;i++) {
    const {item}=R.gearDrop(p,3,0,'legend');
    assert.ok(R.equip(r,item.id,0));
    assert.ok(R.describeGear(item).length>=(item.slot ? 2 : 1));
    slots.add(item.slot);
  }
  assert.equal(slots.size,4);
  g.sync();
  assert.ok(hero.power>power && hero.maxHp>hp && hero.maxMp>mp);
  assert.ok(g.stats.dash && g.stats.armor && g.stats.crit && g.stats.critDmg);
  const before=hero.hp;
  g.hurtPlayer(hero,100,0);
  assert.ok(before-hero.hp<100 && hero.hp<before);
  const e=g.spawn('king',g.width-300,g.endY);
  g.random=()=>.1;
  const hpBefore=e.hp;
  g.hurtEnemy(e,hero,20);
  assert.equal(hpBefore-e.hp,Math.ceil(20*hero.power*(1.65+g.stats.critDmg/100)));
});

test('matching affixes and secondary stats use one total on the equipment card and in combat',()=>{
  const p=profile(),r=p.rpg;
  const boots={slot:2,rank:4,id:1,job:0,area:8,affix:6,locked:false};
  r.gear.push(boots);
  r.refine[2]=10;
  R.equip(r,1,0);
  assert.deepEqual(R.describeGear(boots,10),['魔力 +23','闪避冷却 −25%']);
  assert.equal(R.stats(r,0).dash,25);
});

test('supply prices, full pack compensation, single payment and food cooldowns agree',()=>{
  const p=profile(),r=p.rpg;
  Q.refresh(p,20261218);
  const tasks=Q.tasks(p);
  assert.ok(tasks.every(t=>t.gold>0 && t.xp>0 && t.prize && R.ITEMS[t.prize[0]]));
  assert.ok(new Set(tasks.map(t=>t.gold)).size>=4);
  r.items[3]=998;
  assert.ok(Q.accept(p,'m0',0));
  p.records[0].stars=1;
  const t=Q.claim(p,'m0',0);
  assert.deepEqual(t.prize,[3,1]);
  assert.equal(t.rebate,Math.floor(R.ITEMS[3][2]/2));
  assert.equal(p.coins,t.gold+t.rebate);
  assert.equal(Q.claim(p,'m0',0),null);
  const amount=p.coins;
  for(const i of [5,6]) assert.ok(R.buy(p,i));
  assert.equal(p.coins,amount-38);
  const g=voyage(p),hero=g.players[0];
  hero.hp-=75;hero.mp-=45;
  const initial=hero.hp;
  assert.ok(g.use(5));
  assert.equal(g.use(6),false);
  g.enemies=[];
  for(let i=0;i<360;i++) g.step();
  assert.equal(hero.hp,initial+30);
  assert.ok(g.use(6));
  assert.equal(hero.hp,Math.min(hero.maxHp,initial+30+Math.ceil(hero.maxHp*.3)));
  assert.equal(g.use(4),false);
});

test('end-of-stage bonding does not change the amount paid to the wallet',()=>{
  const p=profile();
  p.rpg.pet=1;
  R.capture(p,1,1);
  const g=voyage(p);
  g.status='clear';g.coins=450;
  const before=g.result().reward;
  assert.ok(I.bank(p,g));
  assert.equal(p.coins,before);
  assert.equal(g.result().reward,p.coins);
  assert.equal(I.bank(p,g),false);
});
