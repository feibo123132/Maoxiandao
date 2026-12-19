const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../src/content.js');
require('../src/game.js');
require('../src/enemies.js');
require('../src/input.js');
require('../src/quests.js');
require('../src/progress.js');
require('../src/profile.js');
const {Adventure,Input,DEFAULTS,createProfile,unlock,bank,improve,cost} = globalThis.Isle;

test('empty, stale or malformed local records always have bounded values and valid controls',()=>{
  const profile=createProfile(null);
  assert.equal(unlock(profile),0);
  assert.equal(profile.records.length,6);
  assert.deepEqual(profile.prefs.keys,DEFAULTS);
  const bad=createProfile({
    hero:17, coins:-600, prefs:{difficulty:90,music:-1,effects:'100',keys:{...DEFAULTS,attack:'KeyA'}},
    records:[{stars:9,bells:-1},null,{time:-8}],upgrades:{life:'5',power:99}
  });
  assert.equal(bad.hero,1);
  assert.equal(bad.records[0].stars,3);
  assert.equal(unlock(bad),1);
  assert.equal(bad.coins,0);
  assert.equal(bad.prefs.music,0);
  assert.equal(bad.prefs.effects,67);
  assert.equal(bad.upgrades.life,0);
  assert.equal(bad.upgrades.power,5);
  assert.deepEqual(bad.prefs.keys,DEFAULTS);
});

test('remapping exchanges duplicate keys, preserves taps, ignores invalid input',()=>{
  const settings=createProfile().prefs;
  const input=new Input(settings);
  assert.equal(input.remap('jump','Escape'),false);
  assert.equal(input.remap('skill','KeyJ'),true);
  assert.equal(settings.labels.attack,'U');
  assert.equal(settings.labels.skill,'J');
  input.down('KeyJ');input.up('KeyJ');
  assert.ok(input.sample()[0].skill);
  assert.deepEqual(input.sample(),[{}]);
  input.down('Space');input.down('KeyK');input.up('Space');
  input.contact(3,'attack');
  assert.deepEqual(input.sample(),[{jump:true,attack:true}]);
  input.clear();
  assert.deepEqual(input.sample(),[{}]);
});

test('old L/U defaults migrate once without overwriting deliberate remaps',()=>{
  const legacy={left:'KeyA',right:'KeyD',down:'KeyS',jump:'KeyK',attack:'KeyF',skill:'KeyL',dash:'KeyU',ult:'KeyI'};
  const keys={...DEFAULTS,...legacy,interact:'KeyJ'};
  const data=createProfile({prefs:{keys:legacy}});
  const input=new Input(data.prefs);
  assert.deepEqual(data.prefs.keys,{...keys,skill:'KeyU',dash:'KeyL'});
  input.down('KeyL');
  assert.deepEqual(input.sample(),[{dash:true}]);
  input.clear();
  input.down('KeyU');
  assert.deepEqual(input.sample(),[{skill:true}]);
  input.remap('skill','KeyL');
  assert.deepEqual(createProfile(JSON.parse(Isle.serializeProfile(data))).prefs.keys,keys);
  const custom={...legacy,dash:'KeyV'};
  const loaded=createProfile({prefs:{keys:custom}}).prefs.keys;
  for(const [name,key] of Object.entries(custom)) assert.equal(loaded[name],key);
  assert.equal(new Set(Object.values(loaded)).size,Object.keys(DEFAULTS).length);
});

test('best stars, time and bell records survive a replay with worse results',()=>{
  const data=createProfile();
  const g=new Adventure();
  assert.equal(bank(data,g),false);
  Object.assign(g,{status:'clear',coins:100,bells:3,finishTime:3600});
  assert.ok(bank(data,g));
  assert.equal(data.coins,160);
  assert.ok(!bank(data,g));
  assert.equal(unlock(data),1);
  const next=new Adventure({difficulty:2});
  Object.assign(next,{status:'clear',coins:40,bells:0,downs:1,finishTime:7200});
  assert.ok(bank(data,next));
  assert.equal(data.coins,250);
  const loaded=createProfile(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(loaded.records[0],{stars:3,bells:3,time:60});
  assert.deepEqual(loaded,data);
});

test('equipment purchases reject unknown items, excessive levels and insufficient funds',()=>{
  const data=createProfile();
  assert.equal(improve(data,'power'),false);
  assert.equal(improve(data,'missing'),false);
  data.coins=10000;
  for(let i=0;i<5;i++){
    const before=data.coins;
    assert.ok(improve(data,'power'));
    assert.equal(data.coins,before-cost(i));
  }
  assert.equal(improve(data,'power'),false);
  assert.equal(new Adventure({upgrades:data.upgrades}).players[0].power,1.4);
});

test('a portable save round-trips progress and excludes transient controller state',()=>{
  const {readBackup,serializeProfile,SAVE_KEY}=globalThis.Isle;
  const data=createProfile({coins:365,hero:1,records:[{stars:3,bells:3,time:50}],trials:[1562]});
  const expected=structuredClone(data);
  new Input(data.prefs);
  data.prefs.touch=true;
  const text=serializeProfile(data);
  assert.deepEqual(JSON.parse(text),expected);
  assert.deepEqual(readBackup(JSON.stringify({format:SAVE_KEY,profile:JSON.parse(text)})),expected);
  for(const bad of ['hello','{}','[]','null','x'.repeat(40000),JSON.stringify({format:SAVE_KEY,profile:{coins:12}})]) {
    assert.throws(()=>readBackup(bad));
  }
});
