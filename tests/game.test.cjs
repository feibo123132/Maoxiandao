const {test} = require('node:test');
const assert = require('node:assert/strict');
require('../src/content.js');
require('../src/game.js');
require('../src/enemies.js');
const {Adventure,STAGES,MONSTERS} = globalThis.Isle;
function steps(game,n,keys={}) {
  for (let i=0;i<n;i++) game.step([keys]);
}
function field(options) {
  const g = new Adventure(options);
  g.enemies = [];
  g.items = [];
  return g;
}

test('each island has three bells, a reachable camp and valid spawn surfaces', () => {
  assert.equal(STAGES.length,6);
  STAGES.forEach((stage,i) => {
    const game = new Adventure({stage:i});
    assert.equal(game.items.filter(o=>o.kind==='bell').length,3);
    assert.ok(game.floor(stage.camp).x < stage.camp);
    assert.ok(game.enemies.every(e => e.def && e.ground && Number.isFinite(e.y)));
    for (const [x,y] of stage.bells) {
      assert.ok(game.platforms.some(p=>x>=p.x && x<=p.x+p.w && y<p.y && y>p.y-75));
    }
    assert.equal(game.players.length,1);
    assert.ok(game.level.boss ? MONSTERS[game.level.boss].boss : game.level.finish.length>0);
  });
});

test('double jump requires releases and a third press does not add lift', () => {
  const g = field();
  const p = g.players[0];
  steps(g,17,{jump:true});
  assert.equal(p.jumps,1);
  steps(g,1);
  steps(g,1,{jump:true});
  assert.ok(p.vy < -12);
  assert.equal(p.jumps,0);
  steps(g,3);
  const v = p.vy;
  steps(g,1,{jump:true});
  assert.ok(p.vy>v);
  steps(g,65);
  assert.equal(p.y,586);
  assert.equal(p.jumps,2);
});

test('a jump is accepted shortly after crossing a platform edge and just before landing', () => {
  const g = field();
  const p = g.players[0];
  p.x = 1398;
  steps(g,7,{right:true});
  assert.ok(!p.ground && p.coyote>0);
  steps(g,1,{jump:true});
  assert.equal(p.jumps,1);
  assert.ok(p.vy < -12);
  p.y=570; p.vy=7; p.x=305; p.jumps=0;
  steps(g,1);
  steps(g,4,{jump:true});
  assert.ok(p.vy < 0);
  assert.equal(p.jumps,1);
});

test('down and jump drops through only the upper ledge', () => {
  const g = field();
  const p = g.players[0];
  Object.assign(p,{x:660,y:446,ground:g.platforms.find(v=>v.y===446)});
  steps(g,35,{down:true,jump:true});
  assert.equal(p.y,586);
});

test('a fall respawns on a safe surface, deals damage once and grants protection', () => {
  const g = field();
  const p=g.players[0];
  Object.assign(p,{x:1440,y:785,vy:12,ground:null});
  steps(g,2);
  assert.equal(p.hp,p.maxHp-14);
  assert.equal(p.x,165);
  assert.ok(p.inv>0);
});

test('one perfect dash can only trigger one refund, even through overlapping projectiles', () => {
  const g=field();
  const p=g.players[0];
  p.skillCD=130;
  steps(g,1,{dash:true});
  g.hurtPlayer(p,12,1);
  steps(g,1);
  g.hurtPlayer(p,12,1);
  assert.equal(p.hp,p.maxHp);
  assert.equal(p.energy,22);
  assert.equal(p.skillCD,63);
  steps(g,20);
  g.hurtPlayer(p,12,1);
  assert.equal(p.hp,p.maxHp-12);
});

test('sword chains, piercing arrows, skill cooldown and companion burst', () => {
  for (const hero of [0,1]) {
    const g=field({hero});
    const p=g.players[0];
    const e=g.spawn('pig',hero?425:280);
    Object.assign(e,{hp:1800,maxHp:1800,cd:999});
    steps(g,59,{attack:true});
    assert.ok(g.combo>=3, hero+' combo '+g.combo);
    const before=e.hp;
    steps(g,50,{skill:true});
    assert.ok(e.hp<before && p.skillCD>0);
    p.energy=100;
    const health=e.hp;
    steps(g,58,{ult:true});
    assert.ok(e.hp<health);
    assert.equal(p.energy,0);
  }
});

test('camp freezes play and exactly one valid blessing can be chosen', () => {
  const g = new Adventure();
  const p=g.players[0];
  p.x=g.level.camp;
  steps(g,1);
  assert.equal(g.status,'charm');
  const time=g.tick;
  steps(g,30,{right:true});
  assert.equal(g.tick,time);
  assert.equal(g.takeCharm('fake'),false);
  assert.equal(g.takeCharm(g.level.charms[0]),true);
  assert.equal(g.takeCharm(g.level.charms[1]),false);
  steps(g,2);
  assert.equal(g.status,'play');
});

test('loot cannot be collected twice after checkpoint retry', () => {
  const g = new Adventure();
  const p=g.players[0];
  const chest=g.items.find(o=>o.kind==='chest');
  p.x=chest.x; p.y=chest.y; g.explore();
  assert.ok(chest.taken);
  const coins=g.coins;
  g.hurtPlayer(p,999,0);
  steps(g,1);
  assert.equal(g.status,'defeat');
  g.retry();
  const fresh=g.players[0];
  fresh.x=chest.x; fresh.y=chest.y; g.explore();
  assert.equal(g.coins,coins);
  assert.equal(g.downs,1);
});

test('a gate opens only on the last defeat and a victory cannot be collected twice', () => {
  for (let stage=0;stage<STAGES.length;stage++) {
    const game=field({stage});
    game.reachedCamp=true;
    const p=game.players[0];
    p.x=game.arenaX+155; p.y=game.endY;
    steps(game,3);
    assert.ok(game.arena && !game.open);
    p.x=game.gate;
    for(const e of [...game.enemies]) {
      assert.equal(game.open,false);
      game.hurtEnemy(e,p,20000);
      steps(game,1);
    }
    assert.ok(game.open);
    steps(game,60);
    assert.equal(game.status,'clear');
    const stats=game.result();
    steps(game,60);
    assert.deepEqual(game.result(),stats);
  }
});

test('the third bell grants exactly one shield, never spent on a dodge or fall', () => {
  const g=new Adventure(), p=g.players[0];
  for (const b of g.items.filter(o=>o.kind==='bell')) {
    p.x=b.x; p.y=b.y+48;
    g.explore();
    assert.equal(p.ward,g.bells===3);
  }
  p.inv=3;
  g.hurtPlayer(p,35,-1);
  assert.ok(p.ward);
  p.inv=0;
  g.hurtPlayer(p,14,0,true);
  assert.ok(p.ward);
  assert.equal(p.hp,p.maxHp-14);
  p.inv=0;
  g.hurtPlayer(p,31,-1);
  assert.ok(!p.ward && p.inv);
  assert.equal(p.hp,p.maxHp-14);
  p.inv=0;
  g.hurtPlayer(p,31,-1);
  assert.equal(p.hp,p.maxHp-45);
});

test('arrows stay horizontal, do not turn the archer, and expire outside bow range',()=>{
  const g=field({hero:1}), p=g.players[0];
  g.pet.cd=999;
  const behind=g.spawn('pig',75), high=g.spawn('bee',420), far=g.spawn('pig',775);
  behind.cd=high.cd=far.cd=999;
  steps(g,51,{attack:true});
  assert.equal(p.dir,1);
  assert.ok(g.shots.some(s=>s.pierce));
  assert.ok(g.shots.every(s=>s.vx>0 && s.vy===0 && !s.target));
  steps(g,25);
  assert.equal(g.shots.length,0);
  for (const e of [behind,high,far]) assert.equal(e.hp,e.maxHp);
  steps(g,26,{left:true,attack:true});
  assert.ok(behind.hp<behind.maxHp);
});

test('meteor shower covers the original sector even after moving and turning',()=>{
  const g=field({hero:1}), p=g.players[0];
  const first=g.spawn('pig',321), second=g.spawn('pig',545), far=g.spawn('pig',850);
  first.cd=second.cd=far.cd=g.pet.cd=1000;
  steps(g,3,{skill:true});
  assert.ok(g.shots.some(s=>s.type==='star' && s.y<p.y-300 && s.vy>0));
  steps(g,29,{left:true});
  assert.equal(p.dir,-1);
  assert.ok(g.shots.every(s=>s.vx===7 && !s.target));
  steps(g,20);
  assert.ok(first.hp<first.maxHp && second.hp<second.maxHp);
  assert.equal(far.hp,far.maxHp);
  assert.ok(p.skillCD>0);
});

test('each regular enemy telegraphs distinct close and ranged attacks',()=>{
  for(const [kind,near,far] of [
    ['sprout','hop','seed'],['pig','stomp','rush'],['bee','dive','sting'],
    ['knight','punch','shock'],['shroom','orb','bolt']
  ]) {
    for (const [distance,move] of [[95,near],[390,far]]) {
      const g=field(), p=g.players[0];
      const e=g.spawn(kind,p.x+distance);
      e.cd=0;
      steps(g,1);
      assert.equal(e.move,move);
      assert.equal(e.state,'warn');
      assert.ok(e.timer>=16);
      steps(g,e.timer);
      assert.equal(p.hp,p.maxHp);
      steps(g,1);
      if (move==='sting') assert.equal(g.shots.filter(s=>s.type==='sting').length,3);
      if (move==='bolt' || move==='stomp') assert.ok(g.zones[0].timer>=29);
      steps(g,100);
      assert.ok(p.hp<p.maxHp,move);
    }
  }
});

test('standing still and firing cannot stop a distant mage, but moving dodges its spell',()=>{
  for(const dodge of [false,true]) {
    const g=field({hero:1}), p=g.players[0];
    const e=g.spawn('shroom',p.x+482);
    e.cd=0;
    steps(g,25,{attack:true});
    assert.equal(g.zones[0].x,p.x);
    steps(g,40,{attack:true,right:dodge});
    assert.equal(p.hp===p.maxHp,dodge);
  }
});
