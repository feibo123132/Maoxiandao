const assert=require('node:assert/strict');
for(const name of ['content','islands','quests','progress','game','enemies','voyage','trial','courier','input','profile']) {
  require('../src/'+name+'.js');
}
const I=globalThis.Isle;

// Aim for the next marked landing using the same directional, drop and jump inputs as the player.
function deliver(g) {
  const p=g.players[0],n=g.destination;
  const dx=n.x+n.w/2-p.x, dy=p.y-n.y;
  const k={left:dx<-18,right:dx>18};
  const last=g.lastKeys[0] || {};
  if(p.ground && p.ground!==n) {
    const edge=dx>0?p.ground.x+p.ground.w-p.x:p.x-p.ground.x;
    if(dy<-35 && Math.abs(dx)<137 && !p.ground.base) {
      k.down=true;k.jump=!last.jump;
    } else if(!last.jump && (edge<27 || Math.abs(dx)<190 || dy>170 && Math.abs(dx)<265)) k.jump=true;
  }
  if(!p.ground && last.jump && p.vy<-6) k.jump=true;
  if(!p.ground && !last.jump && p.jumps && p.vy>=-.7 && !p.bounce && (dy>4 || Math.abs(dx)>116)) k.jump=true;
  if(!p.ground && !p.jumps && p.vy>2 && Math.abs(dx)>111 && dy>-60 && p.dir*dx>0 && !p.dashCD) k.dash=true;
  return k;
}
function run(route,hero,trace=false) {
  const profile=I.createProfile({hero}),g=new I.Courier({route,profile});
  for(let i=0;i<100;i++) g.step([{}]);
  assert.equal(g.tick,0);
  for(let i=0;i<3500 && g.status==='play';i++) {
    const k=deliver(g),p=g.players[0];
    if(trace && (i%30===0 || k.jump && !g.lastKeys[0]?.jump)) console.log(i,g.count,Math.round(p.x),Math.round(p.y),p.jumps,
      p.ground?.home,Math.round(g.destination.x+g.destination.w/2),Math.round(g.destination.y),JSON.stringify(k));
    g.step([k]);g.events.length=0;
  }
  const {ticks,medal}=g.result();
  if(g.status==='clear') {
    assert.ok(I.bank(profile,g)); assert.ok(g.newBest);
    assert.equal(profile.coins,75);
    const saved=I.serializeProfile(profile);
    assert.equal(I.bank(profile,g),false);
    assert.equal(I.serializeProfile(profile),saved);
    const copy=I.createProfile(JSON.parse(saved));
    assert.deepEqual(copy,profile);
    const replay=new I.Courier({profile:copy,route});
    replay.step([deliver(replay)]);assert.ok(replay.ghost());
    while(replay.status==='play' && replay.tick<3500) replay.step([deliver(replay)]);
    assert.equal(replay.clock,ticks);assert.equal(I.bank(copy,replay),true);
    assert.equal(replay.newBest,false);assert.deepEqual(copy,profile);
    assert.equal(I.unlock(copy),0);
  }
  return {hero,route:route+1,time:Math.round(ticks/6)/10,medal,count:g.count,falls:g.falls,status:g.status,x:Math.round(g.players[0].x)};
}
if(require.main===module) {
  if(process.argv.includes('--trace')) console.log(run(Number(process.argv[3])-1,Number(process.argv[4] || 0),true));
  else {
    const results=I.HEROES.flatMap((_,hero)=>I.Post.ROUTES.map((r,i)=>run(i,hero)));
    console.table(results);
    assert.deepEqual(results.filter(r=>r.status!=='clear'),[]);
    const profile=I.createProfile();
    for(let i=0;i<9;i++) {
      assert.equal(I.Post.unlocked(profile,i),i===0);
      if(i) {
        for(const record of profile.records.slice(0,I.Post.firstStage[i])) record.stars=1;
        assert.equal(I.Post.unlocked(profile,i),false);
        profile.rpg.lv=I.REGIONS[i].level;
      }
      assert.equal(I.Post.unlocked(profile,i),true);
    }
    const g=new I.Courier({profile,route:0});
    for(let i=0;i<110;i++) g.step([{right:true,attack:true,skill:true}]);
    assert.ok(g.falls>0 && g.clock>g.tick);
    assert.equal(g.players[0].mp,g.players[0].maxMp);
  }
}
module.exports={deliver,run};
