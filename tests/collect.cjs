const assert = require('node:assert/strict');
const {decide} = require('./routes.cjs');
const {STAGES,Adventure} = globalThis.Isle;

function collect(g) {
  const p = g.players[0];
  const bell = g.items.find(o=>o.kind==='bell' && !o.taken);
  const k = decide(g);
  if (g.arena || !bell) return k;
  const dx = bell.x-p.x, dy = p.y-bell.y;
  if (dx>437) return k;
  const last = g.lastKeys[0] || {};
  k.left = dx < -18;
  k.right = dx > 18;
  if (p.ground && !last.jump) {
    const edge = p.ground.x + p.ground.w - p.x;
    k.jump = dy>94 && dx<294 || edge<38 && dx>edge+21;
  }
  if (!p.ground && p.jumps===1 && !last.jump && p.vy>-.8 && !p.ult) k.jump = dy>74 || dx>126;
  if (p.y>g.floor(p.x).y-50 && !p.jumps && !p.dashCD && Math.abs(dx)>112) k.dash = true;
  return k;
}

function run(stage,hero,difficulty=1) {
  const g=new Adventure({stage,hero,difficulty});
  const trace=process.argv.includes('--trace');
  const spent = [];
  for(let i=0;i<6200;i++) {
    if (g.status==='clear' || g.status==='defeat') break;
    if (g.status==='charm') g.takeCharm(g.level.charms.at(-1));
    const p = g.players[0], k=collect(g);
    if(trace && (i%50===0 || k.jump && !g.lastKeys[0]?.jump)) {
      console.log(i, 'x',Math.floor(p.x),'y',Math.floor(p.y),'floor',p.ground?.x,'hp',p.hp,'bells',g.bells,'j',k.jump);
    }
    g.step([k]);
    if(g.events.some(e=>e.type==='bell')) spent.push(g.tick);
    g.events.length=0;
  }
  return {hero,stage:stage+1,difficulty,status:g.status,stars:g.result().stars,bells:g.bells,
    time:g.result().seconds,x:Math.floor(g.players[0].x),hp:g.players[0].hp,times:spent.join(' ')};
}

if (require.main===module) {
  if(process.argv.includes('--trace')) console.log(run(Number(process.argv[3])-1,Number(process.argv[4])));
  else {
    const results=[0,1].flatMap(hero=>STAGES.map((_,i)=>run(i,hero)));
    console.table(results);
    for (const row of results) {
      assert.equal(row.status,'clear',JSON.stringify(row));
      assert.equal(row.bells,3,JSON.stringify(row));
    }
  }
}
module.exports={collect,run};
