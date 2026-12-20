const assert=require('node:assert/strict');
const {decide}=require('./routes.cjs');
const {collect}=require('./collect.cjs');
for(const file of ['islands','quests','progress','voyage','trial','input','profile']) require('../src/'+file+'.js');
const I=globalThis.Isle;

// This function also runs inside the browser test and can only return player controls.
function sail(g) {
  const p=g.players[0], last=g.lastKeys[0] || {};
  const keys=collect(g);
  const marked=g.enemies.filter(e=>e.marked && e.hp>0);
  const e=g.nearest(p.x,p.y,marked.length ? marked : g.enemies);
  const objective=g.page && g.huntPage && !g.page.taken ? g.page : null;
  const bell=g.items.find(o=>o.kind==='bell' && !o.taken);
  if(objective && !g.arena && (!bell || objective.x<bell.x) && Math.abs(objective.x-p.x)<440) {
    const dx=objective.x-p.x,dy=p.y-objective.y;
    keys.left=dx<-18;keys.right=dx>18;
    if(p.ground && !last.jump) keys.jump=dy>95 && dx<290 || p.ground.x+p.ground.w-p.x<42 && dx>53;
    if(!p.ground && p.jumps && p.vy>-.8 && !last.jump && !p.ult) keys.jump=dy>74 || dx>126;
  }
  if(e) {
    const dx=e.x-p.x, dist=Math.abs(dx), dy=p.y-e.y;
    const range=[72,246,188,58][p.hero];
    const guarding=marked.length && (dist<range+105 || p.x>e.x+20);
    const inBattle=g.arena || guarding;
    if(inBattle) {
      keys.left=dx < -range;
      keys.right=dx > range;
      if(dx*p.dir<0 && dist>12) {keys.left=dx<0;keys.right=dx>0;}
      if(p.ground && !last.jump && dy>(e.def.flying ? 48 : 87) && !p.ult) keys.jump=true;
      if(dy < -97 && !p.ground?.base) {
        keys.jump=!!p.ground && !last.jump;
        keys.down=true;
      }
      if(!p.dashCD && !last.dash && (g.zones.some(z=>Math.abs(z.x-p.x)<z.radius+10 && z.timer<10) ||
         e.state==='warn' && e.timer<5 && dist<210)) keys.dash=true;
    }
    if(!p.skillCD && !last.skill && dist<[185,340,234,170][p.hero] && p.mp>=24) keys.skill=true;
    else keys.skill=false;
    if(!p.techCD && !last.tech && dist<[376,375,360,97][p.hero] &&
        p.mp>=18 && (p.hero!==3 || inBattle) && dx*p.dir>=0 && Math.abs(dy)<92) keys.tech=true;
    if(p.energy>=100 && !last.ult && (inBattle || p.hp<p.maxHp*.45)) keys.ult=true;
  }
  if(g.r && !p.potionCD) {
    if(p.hp<p.maxHp*.47 && g.r.items[0] && !last.red) keys.red=true;
    else if(g.arena && g.boss && !p.fury && g.r.items[2] && !last.gold) keys.gold=true;
    else if(g.arena && g.boss && p.mp<15 && g.r.items[1] && !last.blue) keys.blue=true;
  }
  if(!g.arena && keys.right && !p.ult) {
    const current=g.floor(p.x);
    const edge=current.x+current.w-p.x;
    const next=g.platforms.find(o=>o.base && o.x>p.x);
    const gap=next && next.x-p.x;
    const target=Math.min(bell?.x??Infinity,objective?.x??Infinity);
    const shortJump=target-p.x<345;
    if(p.ground && edge>46 && !shortJump && p.ground.y+24<current.y && edge>195) keys.jump=false;
    if(!p.ground && p.jumps===1 && p.vy>=0 && !shortJump && p.y<current.y && edge>233) {
      const gravity=g.level.mode==='float' ? .39 : .55;
      const untilLand=(Math.sqrt(p.vy*p.vy+2*gravity*(current.y-p.y))-p.vy)/gravity;
      if(edge>untilLand*6+50) keys.jump=false;
    }
    if(!p.ground && !p.jumps && !p.dashCD && !last.dash && p.vy>=-.5 && p.vy<6 && gap>92 &&
        gap<470 && p.y<next.y-55 && target>next.x) {
      const reach=(Math.sqrt(p.vy*p.vy+1.1*(next.y-p.y))-p.vy)/.55*(p.hero?5.95:5.65);
      if(reach<gap+10 && reach>gap-157) keys.dash=true;
    }
  }
  const highBell=!g.arena && bell && Math.abs(bell.x-p.x)<128 && g.floor(bell.x).y-bell.y>394;
  if(highBell && !p.bounce && p.y>bell.y+334 && (p.ground || p.vy>1)) {
    const spring=g.springs.find(s=>Math.abs(s.x-bell.x)<300);
    if(spring) {
      keys.left=spring.x<p.x-8; keys.right=spring.x>p.x+8;
      keys.jump=false;keys.dash=false;
    }
  }
  return keys;
}

function run(g,trace=false) {
  let idle=0,lead=0;
  for(let i=0;i<12000;i++) {
    if(g.status==='charm') g.takeCharm(g.level.charms.at(-1));
    if(g.status==='crossroad') g.takeGift(g.options[0]);
    if(g.status!=='play') break;
    const p=g.players[0],keys=sail(g);
    if(trace && (i%90===0 || i%15===0 && idle>180)) {
      const b=g.items.find(o=>o.kind==='bell' && !o.taken);
      const e=g.nearest(p.x,p.y,g.enemies);
      console.log([i,Math.round(p.x),Math.round(p.y),p.hp,p.jumps,p.ground?.x,p.dir,
        Object.keys(keys).filter(k=>keys[k]).join('/'),b && 'bell '+b.x+','+b.y,
        e && e.kind+' '+Math.round(e.x)+','+Math.round(e.y)+' hp'+e.hp,
        g.huntPage && !g.page?.taken?'page '+g.page?.x+','+g.page?.y:''].join(' '));
    }
    g.step([keys]);
    g.events.length=0;
    if(p.x>lead+5) {lead=p.x;idle=0;} else idle++;
    if(idle>1260 && !g.arena) break;
  }
  return {hero:g.players[0].hero,stage:g.stage+1,mode:g.level.mode,rift:g.rift,status:g.status,
    x:Math.round(g.players[0].x),hp:g.players[0].hp,bells:g.bells,page:g.page?.taken,
    tick:g.tick,kills:g.kills,dmg:g.damageTaken};
}
function provision(p) {
  const r=p.rpg,h=p.hero,R=I.RPG;
  for(let i=0;i<7;i++) {
    if(i<4 && i!==h) continue;
    const best=r.gear.filter(g=>R.slotKey(g)===i).sort((a,b)=>R.gearStat(b)-R.gearStat(a))[0];
    if(best && r.worn[i]!==best.id) R.equip(r,best.id,h);
  }
  for(const skill of [0,4,1,3,2,7]) while(R.learn(r,h,skill)) {}
  if(r.lv>=8) r.paths[h]=h%2+1;
  while(r.items[0]<5 && R.buy(p,0)) {}
}
function prepareStage(p,stage,bare=false) {
  let gate=I.entry(p,stage);
  while(gate.missing<0 && gate.xp>0) {
    if(!bare) provision(p);
    const replay=new I.Voyage({profile:p,stage:stage-1});
    const result=run(replay);
    assert.ok(I.bank(p,replay),JSON.stringify(result));
    const next=I.entry(p,stage);
    assert.ok(next.xp<gate.xp,next.reason);
    gate=next;
  }
  if(!bare) provision(p);
}
function campaign(hero,mode,options={}) {
  const p=I.createProfile({hero,rpg:{seed:options.seed || 49171},prefs:{difficulty:mode}});
  const results=[];
  for(let stage=0;stage<I.STAGES.length;stage++) {
    prepareStage(p,stage,options.bare);
    assert.ok(I.canEnter(p,stage),JSON.stringify({stage:stage+1,hero,lv:p.rpg.lv,reason:I.entry(p,stage).reason,last:results.at(-1)}));
    const g=new I.Voyage({profile:p,stage});
    g.huntPage=!!options.pages;
    const record=run(g,stage+1===options.trace);
    results.push(record);
    if(g.status==='clear') I.bank(p,g);
    if(options.trace===stage+1) break;
  }
  if(options.rifts) {
    for(let r=1;r<=9;r++) {
      provision(p);
      assert.ok(I.canRift(p,r));
      const g=new I.Voyage({profile:p,stage:I.riftStage(r),rift:r});
      const record=run(g);
      results.push(record);
      if(g.status==='clear') I.bank(p,g);
    }
  }
  console.log('hero',hero,'level',p.rpg.lv,'clear',results.filter(x=>x.status==='clear').length,
    'bells',results.reduce((n,r)=>n+r.bells,0),'lore',p.rpg.lore.filter(Boolean).length,
    'seconds',Math.round(results.reduce((n,r)=>n+r.tick,0)/60),'coins',p.coins);
  return results;
}
if(require.main===module) {
  const args=process.argv.slice(2);
  const options={trace:+args.find(k=>k.startsWith('trace='))?.slice(6),
    seed:+args.find(k=>k.startsWith('seed='))?.slice(5),pages:args.includes('--pages'),
    rifts:args.includes('--rifts'),bare:args.includes('--bare')};
  const hero=+args.find(k=>k.startsWith('hero='))?.slice(5);
  const results=(Number.isInteger(hero)?[hero]:[0,1,2,3]).flatMap(h=>campaign(h,1,options));
  const bad=results.filter(r=>r.status!=='clear' || !r.rift && (r.bells!==3 || options.pages && !r.page));
  for(const r of (args.includes('--detail')?results:bad)) console.log(JSON.stringify(r));
  assert.equal(bad.length,0);
}
module.exports={run,campaign,sail,provision,prepareStage};
