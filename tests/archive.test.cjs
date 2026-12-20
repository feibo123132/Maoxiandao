const {test}=require('node:test');
const assert=require('node:assert/strict');
for(const name of ['content','islands','quests','progress','game','enemies','voyage','trial','input','profile','archive','cloud-save','town']) {
  require('../src/'+name+'.js');
}
const I=globalThis.Isle;
const {RPG:R,Archive,Quests:Q}=I;
class Memory extends Map {
  get length() {return this.size;}
  key(i) {return [...this.keys()][i];}
  getItem(k) {return this.get(k) ?? null;}
  setItem(k,v) {this.set(k,v);}
  removeItem(k) {this.delete(k);}
}

function cloudDatabase() {
  const docs=new Map();
  return uid=>({database:()=>({collection:name=>{
    assert.equal(name,'windchime_archives');
    return {
      where(query) {
        assert.equal(query._openid,'{openid}');
        const owned=()=>docs.get(query._id)?._openid===uid && docs.get(query._id);
        return {
          async get() { return {data:owned()?[{...owned()}]:[]}; },
          async update(data) {
            const doc=owned();
            if(!doc || doc.revision!==query.revision) return {updated:0};
            Object.assign(doc,data);
            return {updated:1};
          }
        };
      },
      async add(doc) {
        assert.equal(doc._id,uid);
        if(docs.has(doc._id)) return {code:'duplicate'};
        docs.set(doc._id,{...doc,_openid:uid});
        return {id:doc._id};
      }
    };
  }})});
}

test('cloud accounts sync both browsers, import local roles once and isolate accounts',async()=>{
  const {Sync,database,importLocal}=I.CloudSave;
  const connect=cloudDatabase();
  const first=new Memory(),second=new Memory();
  const localA=new Archive(first),localB=new Archive(second);
  const localRole=localA.add('大春',3);
  localB.add('JOY',3);
  const a=new Archive(first,true,'alice'),b=new Archive(second,true,'alice');
  const remote=database(connect('alice'),'alice');
  const fromA=new Sync(a,remote),fromB=new Sync(b,remote);
  assert.equal(a.slots.size,0);
  assert.equal(importLocal(a,localA),1);
  assert.equal(importLocal(a,localA),0);
  assert.equal(importLocal(b,localB),1);
  await Promise.all([fromA.sync(),fromB.sync()]);
  await fromA.sync();
  await fromB.sync();
  assert.deepEqual(a.snapshot(),b.snapshot());
  assert.deepEqual([...a.slots.values()].map(p=>p.name).sort(),['JOY','大春']);
  const id=a.active;
  const played=a.read();
  played.coins=212;
  played.records[0].stars=3;
  a.write(played);
  await fromA.sync();
  await fromB.sync();
  assert.equal(b.read(id).coins,212);
  assert.equal(b.read(id).records[0].stars,3);
  assert.equal(new Archive(first).read(localRole).coins,0);

  const other=new Archive(first,true,'bob');
  const fromOther=new Sync(other,database(connect('bob'),'bob'));
  await fromOther.sync();
  assert.equal(other.slots.size,0);
  assert.deepEqual((await database(connect('bob'),'alice').read()).roles,new Map());

  assert.ok(b.remove(id,'大春'));
  await fromB.sync();
  await new Sync(new Archive(first,true,'alice'),remote).sync();
  assert.equal(new Archive(first,true,'alice').slots.has(id),false);
  assert.equal(new Archive(first).slots.has(localRole),true);
});

test('cloud save keeps unsent progress across reload and preserves both versions after a conflict',async()=>{
  const {Sync,database}=I.CloudSave;
  const remote=database(cloudDatabase()('account'),'account');
  const store=new Memory(),a=new Archive(store,true,'account');
  const id=a.add('远航者',0);
  await new Sync(a,remote).sync();
  const b=new Archive(new Memory(),true,'account'),fromB=new Sync(b,remote);
  await fromB.sync();
  const first=a.read(id);first.coins=100;a.write(first);
  await assert.rejects(new Sync(a,{read:async()=>{throw Error('offline');}}).sync(),/offline/);
  const reopened=new Archive(store,true,'account');
  assert.equal(reopened.read(id).coins,100);
  const second=b.read(id);second.coins=200;b.write(second);
  await fromB.sync();
  const fromA=new Sync(reopened,remote);
  assert.equal(await fromA.sync(),1);
  await fromB.sync();
  assert.deepEqual([...b.slots.values()].map(p=>p.coins).sort(),[100,200]);
  assert.ok([...b.slots.values()].some(p=>p.name==='远航者云备'));
  assert.equal(fromA.hasChanges(),false);
});

test('new characters must choose a class and type a name, then can only use their own class',()=>{
  const s=new Memory(),all=new Archive(s);
  for(const v of ['','  ','<b>','\u202eABC','@','123456789','1&','---']) assert.throws(()=>all.add(v,0));
  for(const h of [-1,4,1.2,'1',undefined]) assert.throws(()=>all.add('云',h));
  all.add('  巡风７ ',1);
  assert.equal(all.read().name,'巡风7');
  assert.throws(()=>all.add('巡风7',0));
  const p=all.read(),r=p.rpg;
  assert.equal(new I.Voyage({profile:p,hero:3}).players[0].hero,1);
  assert.equal(new I.Trial({profile:p,hero:2}).players[0].hero,1);
  assert.equal(R.learn(r,3,0),false);
  assert.equal(R.learn(r,1,0),true);
  r.seed=1;
  const drop=R.gearDrop(p,0,0).item;
  assert.equal(drop.job,1);
  assert.equal(R.equip(r,drop.id,0),false);
  assert.equal(R.equip(r,drop.id,1),true);
  p.hero=3;
  assert.equal(all.write(p),false);
  assert.equal(new Archive(s).read().hero,1);
});

test('four independent characters survive switching, full reload, deletion and importing a backup',()=>{
  const s=new Memory(),a=new Archive(s),ids=[];
  for(const i of [0,1,2,3]) {
    ids.push(a.add('旅人'+i,i));
    const p=a.read(),r=p.rpg;
    assert.equal(p.coins,0);assert.equal(r.lv,1);
    assert.equal(r.gear.length,0);assert.equal(r.pets.filter(Boolean).length,1);
    assert.equal(r.quest.chapter,0);assert.equal(r.visits.some(Boolean),false);
    assert.ok(p.records.every(record=>!record.stars));
    p.coins=601+i;p.records[0].stars=1;p.trials[i*3]=400+i;p.prefs.music=20+i;
    R.experience(r,200*(1+i));R.learn(r,i,0);R.capture(p,i,i);R.gearDrop(p,1,i);
    Q.accept(p,'m0',0);Q.claim(p,'m0',0);
    a.write(p);
  }
  const b=new Archive(s);
  assert.equal(b.active,ids[3]);
  for(const [i,id] of ids.entries()) {
    assert.ok(b.use(id));
    const p=b.read();
    assert.equal(p.name,'旅人'+i);assert.equal(p.hero,i);
    assert.equal(p.coins,691+i);assert.equal(p.prefs.music,20+i);
    assert.equal(p.rpg.gear.length,1);assert.equal(p.rpg.gear[0].job,i);
    assert.equal(p.rpg.quest.chapter,1);
    assert.deepEqual(p.rpg.pets.filter(Boolean).map(p=>p.id),[i,16]);
    assert.equal(p.trials.filter(Boolean).length,1);
    assert.equal(p.rpg.skills[i][0],1);
    assert.equal(new Archive(s).read().hero,i);
  }
  const backup=I.readBackup(JSON.stringify({format:I.SAVE_KEY,profile:b.read()}));
  const copy=b.add(backup.name,0,backup);
  assert.notEqual(b.read().name,backup.name);
  assert.equal(b.read().hero,3);
  assert.equal(new Archive(s).slots.size,5);
  assert.equal(b.remove(copy,backup.name),false);
  assert.equal(b.remove(copy,b.read().name),true);
  assert.equal(new Archive(s).slots.size,4);
  assert.equal(b.read(ids[3]).name,backup.name);
});

test('legacy records keep their identities, avoid phantom stars and never consume the original',()=>{
  const s=new Memory(),p=I.createProfile({hero:2,rpg:{lv:30,seed:27}});
  p.records=Array.from({length:24},(_,i)=>({stars:i%3+1,bells:i%4,time:77+i}));
  p.rpg.lore=Array.from({length:24},(_,i)=>i%2===0);
  const before=JSON.stringify(p);
  s.setItem(I.SAVE_KEY,before);
  const archive=new Archive(s),up=archive.read();
  assert.equal(archive.slots.size,1);
  assert.equal(up.hero,2);
  assert.equal(up.records.filter(r=>r.stars).length,24);
  assert.equal(up.records[1].stars,0);
  for(const [i,stage] of I.legacyStages.entries()) {
    assert.deepEqual(up.records[stage],p.records[i]);
    assert.equal(up.rpg.lore[stage],p.rpg.lore[i]);
  }
  assert.ok(I.canEnter(up,44));assert.ok(I.canTrial(up));
  assert.equal(I.unlock(up),44);
  up.coins=815;
  archive.write(up);
  assert.equal(s.getItem(I.SAVE_KEY),before);
  const again=new Archive(s);
  assert.deepEqual(again.read(),up);
  assert.equal(again.remove(again.active,up.name),true);
  assert.equal(new Archive(s).slots.size,0);
  assert.equal(s.getItem(I.SAVE_KEY),before);
});

test('a new save cannot bridge any missing stage or level, even with a matching later boss result',()=>{
  const p=I.createProfile({name:'雨',hero:1,rpg:{lv:60}});
  p.records[4].stars=1;
  const next=I.createProfile(JSON.parse(I.serializeProfile(p)));
  assert.equal(I.entry(next,5).missing,0);
  assert.equal(I.nextStory(next),0);
  for(let i=0;i<5;i++) next.records[i].stars=1;
  next.rpg.lv=6;
  assert.equal(I.canEnter(next,5),false);
  assert.equal(I.entry(next,5).xp,R.threshold(6));
  R.experience(next.rpg,R.threshold(6));
  assert.equal(I.canEnter(next,5),true);
  assert.equal(I.nextStory(next),5);
});

test('disabled local storage retains session saves, invalid unrelated data is not overwritten',()=>{
  const a=new Archive(null);
  a.add('海鸟',1);
  assert.equal(a.error,true);
  assert.equal(a.read().name,'海鸟');
  const s=new Memory([[I.SAVE_KEY,'{'],[I.SAVE_KEY+':role:bad','null']]);
  const b=new Archive(s);
  assert.ok(b.damaged);
  assert.equal(b.slots.size,0);
  b.add('海鸟',0);
  assert.equal(s.getItem(I.SAVE_KEY),'{');
  assert.equal(s.getItem(I.SAVE_KEY+':role:bad'),'null');
});

test('visiting any villager respects their home, and F range checks both axes',()=>{
  const p=I.createProfile(),town=new I.Town(p);
  for(const [id] of Q.FOLKS.entries()) {
    assert.ok(town.visit(id));
    assert.equal(town.near().id,id);
    assert.equal(town.district,id%5);
    const home=I.ROOMS.find(h=>h.owner===id);
    assert.equal(town.room?.key,home?.key);
    assert.equal(I.homeOf(id),home?.name || Q.DISTRICTS[id%5][0]);
  }
  town.travel(0);
  const mayor=town.npcs[0];
  town.x=mayor.x;town.y=town.bounds().max;
  assert.equal(town.near(),undefined);
  town.click(mayor.x-town.camera,mayor.y-60-town.cameraY);
  for(let i=0;i<170 && !town.action;i++) town.step([{}]);
  assert.equal(town.action,mayor);
  assert.ok(town.y>mayor.y);
});

test('wind feathers reward roaming the upper path exactly once per run',()=>{
  for(const [stage,level] of I.STAGES.entries()) if(level.mode==='beacon') {
    const profile=I.createProfile(),g=new I.Voyage({profile,stage});
    assert.equal(g.challenge.length,3);
    const player=g.players[0];
    player.mp=0;
    for(const point of g.challenge) {
      player.x=point.x;player.y=point.y+48;
      g.progressLocks(player);g.progressLocks(player);
    }
    assert.equal(player.mp,54);
    assert.equal(g.goods.length,1);
    assert.equal(g.goods[0].rank,0);
  }
});

test('renaming changes only the requested slot and cannot collide with another name',()=>{
  const storage=new Memory(),book=new I.Archive(storage);
  const one=book.add('归途',0),two=book.add('Silver',3);
  const old=book.read(one),current=book.read();
  assert.throws(()=>book.rename(one,'ＳＩＬＶＥＲ'));
  assert.throws(()=>book.rename(one,' '));
  assert.throws(()=>book.rename(two,'<b>'));
  assert.equal(book.rename(one,' 风驰 '),'风驰');
  const again=new I.Archive(storage);
  assert.equal(again.active,two);
  assert.deepEqual(again.read(one),{...old,name:'风驰'});
  assert.deepEqual(again.read(),current);
});

test('the rabbit lodge shows only this character’s resting companions and refreshes on a swap',()=>{
  const p=I.createProfile(),r=p.rpg,town=new I.Town(p,2);
  town.enter('nursery');
  assert.equal(town.resting.length,0);
  for(let id=0;id<=7;id++) R.capture(p,id,3);
  town.readSigns();
  assert.equal(town.resting.length,4);
  assert.equal(new Set(town.resting.map(n=>n.pet)).size,4);
  for(const n of town.resting) {
    assert.ok(r.pets[n.pet]);
    assert.notEqual(n.pet,r.pet);
    assert.equal(town.targetAt(n.x,n.bed-30),n);
  }
  r.pet=town.resting[0].pet;town.readSigns();
  assert.ok(!town.resting.some(n=>n.pet===r.pet));
  town.leave();assert.equal(town.resting.length,0);
});

test('a single tap moves in the village without firing combat actions or duplicating later taps',()=>{
  const input=new I.Input(I.createProfile().prefs);
  input.remap('bag','KeyW');
  for(const [code,dir] of [['KeyW','up'],['KeyS','down'],['KeyA','left'],['KeyD','right'],['ArrowUp','up']]) {
    input.down(code,true);input.up(code);
    assert.deepEqual(input.sample(true),[{[dir]:true}]);
    assert.deepEqual(input.sample(true),[{}]);
  }
  input.down('KeyW');
  assert.deepEqual(input.sample(),[{bag:true}]);
});

test('all indoor edges, exits and counters can be reached by clicking from the floor',()=>{
  const town=new I.Town(I.createProfile());
  for(const room of I.ROOMS) {
    town.travel(room.district);
    town.enter(room.key);
    for(const x of [0,1279]) {
      town.click(x,610);
      for(let i=0;i<260;i++) town.step([{}]);
      assert.equal(town.destination,null);
      assert.equal(town.vx,0);
      assert.equal(town.room,room);
    }
    for(const target of [...town.stations,...town.doors]) {
      town.click(target.x,target.y-(target.exit?18:126));
      for(let i=0;i<240 && !town.action;i++) town.step([{}]);
      assert.equal(town.action,target,room.key+' '+target.name);
    }
  }
});
