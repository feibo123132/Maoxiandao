const {test}=require('node:test');
const assert=require('node:assert/strict');
const {decide}=require('./routes.cjs');
require('../src/trial.js');
require('../src/input.js');
require('../src/quests.js');
require('../src/progress.js');
require('../src/profile.js');
const {Trial,createProfile,bank,stopwatch,improve}=globalThis.Isle;

test('one-life trial has three distinct fights and ignores permanent upgrades',()=>{
  const g=new Trial({upgrades:{life:5,power:5}});
  assert.equal(g.players[0].maxHp,140);
  for (const kind of ['king','moth','dragon']) {
    assert.equal(g.boss.kind,kind);
    const p=g.players[0];
    p.hp=61;
    p.energy=24;
    g.hurtEnemy(g.boss,p,1e4);
    g.step([{}]);
    if (kind!=='dragon') {
      const before=g.clock;
      for (let i=0;i<70;i++) g.step([{}]);
      assert.equal(g.clock,before);
      assert.equal(g.players[0].hp,86);
      assert.ok(g.players[0].energy>=24);
    }
  }
  assert.equal(g.status,'clear');
});

test('retry starts with the first boss and clears elapsed time',()=>{
  const g=new Trial({hero:1,difficulty:2});
  g.hurtEnemy(g.boss,g.players[0],10000);
  for (let i=0;i<78;i++) g.step([{}]);
  assert.equal(g.boss.kind,'moth');
  g.hurtPlayer(g.players[0],900,1);
  g.step([{}]);
  assert.equal(g.status,'defeat');
  g.retry();
  assert.equal(g.boss.kind,'king');
  assert.equal(g.clock,0);
  assert.equal(g.difficulty,2);
  assert.equal(g.players[0].hero,1);
});

test('both heroes can finish with ordinary controls, and only one payout is saved',()=>{
  const profile=createProfile();
  for(const hero of [0,1]) {
    const g=new Trial({hero});
    for(let i=0;i<18000 && g.status==='play';i++) {
      g.step([decide(g)]);
      g.events.length=0;
    }
    assert.equal(g.status,'clear','hero '+hero+', boss '+g.boss.kind+', time '+g.clock);
    const before=profile.coins;
    assert.ok(bank(profile,g));
    assert.ok(!bank(profile,g));
    assert.equal(profile.coins,before+160);
    assert.equal(profile.trials[hero*3+1],g.clock);
    assert.deepEqual(profile.records,createProfile().records);
  }
  assert.equal(stopwatch(3650),'01:00.83');
  assert.ok(improve(profile,'life'));
  assert.equal(profile.coins,230);
  assert.equal(improve(profile,'typo'),false);
});
