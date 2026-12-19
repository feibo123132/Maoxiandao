const assert = require('node:assert/strict');
require('../src/content.js');
require('../src/game.js');
require('../src/enemies.js');
const {Adventure, STAGES} = globalThis.Isle;

// Input-only test player. No warping, changing health or skipping battles.
function decide(g) {
  const p = g.players[0];
  const e = g.nearest(p.x,p.y,g.enemies);
  const keys = {right:true, attack:true};
  const last = g.lastKeys[0] || {};
  const floor = g.floor(p.x);
  const edge = floor.x + floor.w - p.x;
  const ledge = p.ground ? p.ground.x+p.ground.w-p.x : Infinity;
  if ((edge<42 || ledge<48 && edge<410) && p.ground && !last.jump && !g.arena) keys.jump=true;
  if (!p.ground && p.vy < -5 && last.jump) keys.jump=true;
  if (!p.ground && p.jumps===1 && p.vy>=-.1 && !last.jump && !p.ult && !(g.arena && p.hero)) keys.jump=true;
  if (g.arena && e) {
    const range = p.hero ? 296 : 75;
    const dist = Math.abs(p.x-e.x);
    keys.right=e.x > p.x+range;
    keys.left=e.x < p.x-range;
    if (p.hero && (e.x-p.x)*p.dir<0) {
      keys.right=e.x>p.x;
      keys.left=e.x<p.x;
    }
    if (p.hero && e.def.flying && p.y-e.y>48 && p.ground && !last.jump && !p.ult) keys.jump=true;
    if (dist<range+150 && p.y-e.y>91 && p.ground) keys.jump=true;
    if (e.state==='warn' && e.timer<8 && ['rush','waves','punch','dive'].includes(e.move) && p.ground && !p.ult) keys.jump=true;
    if (g.zones.some(z=>Math.abs(z.x-p.x)<z.radius+15 && z.timer<9)) keys.dash = !last.dash;
  }
  if (e && Math.abs(e.x-p.x)<(p.hero ? 440 : 170)) {
    if (!p.skillCD && !last.skill) keys.skill=true;
    if (p.energy>=100 && !last.ult && (g.arena || p.hp<p.maxHp/2)) keys.ult=true;
    if (p.ground && p.y-e.y>106 && !last.jump && edge>90 && !p.ult) keys.jump=true;
  }
  return keys;
}

function run(stage,hero,difficulty=1) {
  const g = new Adventure({stage,hero,difficulty});
  let falls=0,stalled=0,lastX=0;
  for (let i=0; i<9000; i++) {
    if (g.status==='clear') break;
    if (g.status==='charm') g.takeCharm(g.level.charms[0]);
    if (g.status==='defeat') {
      if (g.downs>2) break;
      g.retry();
    }
    const p = g.players[0];
    const input=decide(g);
    if (p.y+p.vy>790) falls++;
    if (process.argv.includes('--trace') && (p.y+p.vy>790 || input.jump || g.tick%120===0)) {
      console.log(g.tick, 'x',Math.floor(p.x),'y',Math.floor(p.y),'floor',p.ground?.x || 0,
        'jump',!!input.jump,'safe',Math.floor(p.safeX),'hp',p.hp);
    }
    g.step([input]);
    g.events.length=0;
    if (p.x<=lastX) stalled++;
    else { lastX=p.x; stalled=0; }
    if (stalled>1050 && !g.arena) break;
  }
  return {hero,stage:stage+1,difficulty,status:g.status,time:Math.round(g.tick/60),x:Math.round(g.players[0].x),
    bells:g.bells,kills:g.kills,damage:g.damageTaken,downs:g.downs,falls};
}

if (process.argv.includes('--trace')) {
  console.log(run(Number(process.argv[3]??3)-1,Number(process.argv[4]??0)));
} else if (require.main===module) {
  const modes = process.argv.includes('--all') ? [0,1,2] : [1];
  const results = modes.flatMap(mode=>[0,1].flatMap(hero=>STAGES.map((s,i)=>run(i,hero,mode))));
  console.table(results);
  for (const result of results) assert.equal(result.status,'clear',JSON.stringify(result));
}
module.exports = {decide,run};
