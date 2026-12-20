const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const {decide} = require('./routes.cjs');
const {collect} = require('./collect.cjs');
const {sail} = require('./journey.cjs');
const {deliver} = require('./courier.cjs');
const out = path.resolve(__dirname,'output');
const single = process.argv.includes('--single');
const hero = ['--sword','--archer','--mage','--fist'].reduce((v,k,i)=>process.argv.includes(k)?i:v,0);

async function campaign(browser) {
  const errors=[];
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.setDefaultTimeout(10000);
  page.on('pageerror',err=>{console.error(err);errors.push(err.message);});
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
  page.on('request',r=>{ if (/^https?:/.test(r.url())) errors.push('External request: '+r.url());});
  const snap = async name => page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
  const click=(id,v)=>page.locator('[data-action="'+id+'"]'+(v!==undefined?'[data-value="'+v+'"]':'')).filter({visible:true}).last().click();
  const state=async()=>page.locator('main').getAttribute('data-state');
  await page.addInitScript(() => {
    const native = window.requestAnimationFrame;
    window.__clock = 0;
    Date.now=()=>49171;
    window.requestAnimationFrame = function(cb) {
      if (cb.name !== 'frame') return native.call(window,cb);
      window.__sim = cb;
      return 0;
    };
  });
  const url=pathToFileURL(path.resolve(__dirname,single?'../风铃岛.html':'../index.html')).href;
  await page.goto(url);
  await page.evaluate(() => {
    const begin=Isle.Renderer.prototype.begin, paint=Isle.Renderer.prototype.paint;
    Isle.Renderer.prototype.paint=function() {
      if(!window.__driving || window.__game.tick%60===0) paint.call(this);
    };
    Isle.Renderer.prototype.begin = function(g) {
      window.__game = g;
      window.__redraw=()=>paint.call(this);
      begin.call(this,g);
    };
  });
  // Advance the real game loop using keyboard events, with deterministic frame timing.
  await page.evaluate(['(() => {',decide.toString(),collect.toString(),sail.toString(),deliver.toString(),`
    window.__drive = (until,limit) => {
      let g=window.__game;
      window.__driving=true;
      g.huntPage=true;
      for(let i=0;i<limit;i++) {
        if(document.querySelector('main').dataset.state!=='play') break;
        const input=g.courier?deliver(g):sail(g);
        for (const [name,code] of Object.entries(Isle.DEFAULTS)) {
          const was=window.__held?.[name];
          if (!!was !== !!input[name]) {
            window.dispatchEvent(new KeyboardEvent(input[name]?'keydown':'keyup',{code,bubbles:true}));
          }
        }
        window.__held=input;
        window.__clock += 1000/60;
        window.__sim(window.__clock);
        if(until==='full' && g.players[0].ult>16 && g.players[0].ult<41) break;
        if(until==='boss' && g.arena && g.tick-g.arenaTime>=45) break;
        if(until==='landscape' && g.tick>212) break;
      }
      window.__driving=false;
      window.__redraw();
      if(g.status!=='play') window.__held={};
      return {tick:g.tick,x:g.players[0].x,status:g.status,bells:g.bells,arena:g.arena,stars:g.result().stars};
    };`, '})()'].join('\n'));
  const drive = async (until,limit=5400) => page.evaluate(([goal,ticks])=>window.__drive(goal,ticks),[until,limit]);
  const nextXP=()=>page.evaluate(()=>{
    const {profile,stage}=window.__game;
    return Isle.entry(profile,stage+1).xp || 0;
  });
  await click('village');await click('hero',hero);
  await page.locator('#role-name').fill('旅人'+hero);
  await click('createRole');await click('map');await click('solo');await click('start');
  await page.waitForFunction(()=>window.__game && window.__sim);
  for (let stage=0;stage<45;stage++) {
    assert.equal(await state(),'play');
    await drive('landscape',260);
    if (stage%5===0) await snap('area-'+stage);
    const atCamp=await drive('camp');
    assert.equal(atCamp.status,'charm',JSON.stringify(atCamp));
    if (stage===0) await snap('camp');
    await page.keyboard.press('3');
    assert.equal(await state(),'play');
    const arena=await drive('boss');
    if(arena.status==='play' && stage%5===4) await snap('battle-'+stage);
    if(stage===4 || stage===14 || stage===29 || stage===44) {
      await drive('full',90);
      await snap('burst-'+stage);
    }
    const result=await drive('clear',7200);
    console.log('Stage '+(stage+1),result.status,'bells',result.bells,'stars',result.stars,'x',Math.round(result.x));
    assert.equal(await state(),'clear');
    assert.equal(result.bells,3);
    assert.equal(result.stars,3);
    if(stage===0 || stage===14 || stage===44) await snap('win-'+stage);
    let needed=await nextXP();
    while(needed>0) {
      await click('restart');
      assert.equal((await drive('camp')).status,'charm');
      await page.keyboard.press('3');
      assert.equal((await drive('clear',7200)).status,'clear');
      const remaining=await nextXP();
      assert.ok(remaining<needed);
      needed=remaining;
    }
    await click('next');
  }
  assert.equal(await state(),'ending');
  await snap('ending');
  await click('map');
  await snap('map-complete');
  await click('trial');
  await snap('trial-choice');
  await click('start');
  await drive('boss',80);
  await snap('trial-boss');
  const trial = await drive('clear',12000);
  console.log('Trial',trial);
  assert.equal(await state(),'clear');
  await snap('trial-success');
  await click('map');
  await click('toRift');await click('service','rift');await click('rift',1);
  for(let round=1;round<3;round++){
    const wave=await drive('clear');
    assert.equal(wave.status,'crossroad',JSON.stringify(wave));
    await snap('rift-gift-'+round);
    await page.keyboard.press('1');
  }
  const rift=await drive('clear');
  assert.equal(rift.status,'clear',JSON.stringify(rift));
  await snap('rift-clear');
  await click('village');
  await click('map');
  await click('post'); await snap('post-map');
  for(const route of [0,1,2,3,4,5,6,7,8,0]) {
    await click('deliver',route);
    assert.equal(await state(),'play');
    await drive('preview',112); await snap('post-run-'+route);
    const sent=await drive('clear');
    assert.equal(sent.status,'clear',JSON.stringify(sent));
    if(route===8) await snap('post-win');
    if(!route && await page.evaluate(()=>!window.__game.newBest)) {
      assert.ok(await page.evaluate(()=>window.__game.prizes.length===0 && window.__game.best.path.length>0));
    }
    await click('post');
  }
  await click('deliver',0);await page.keyboard.press('Escape');await click('village');
  await click('map');
  await click('shop');
  const save = () => page.evaluate(()=>new Isle.Archive(localStorage).read());
  const before = await save();
  await click('buy','power');
  await page.reload();
  const after = await save();
  assert.equal(after.coins,before.coins-90);
  assert.equal(after.upgrades.power,1);
  assert.ok(after.trials[hero*3+1]>0);
  assert.equal(after.records.reduce((n,r)=>n+r.bells,0),135);
  assert.equal(after.records.reduce((n,r)=>n+r.stars,0),135);
  assert.equal(after.rpg.lore.filter(Boolean).length,45);
  assert.equal(after.rpg.rift,1);
  assert.ok(after.rpg.post.every(r=>r.time>0 && r.path.length>0));
  await click('map'); await click('ending');
  assert.equal(await state(),'ending');
  assert.deepEqual(errors,[]);
  console.log('All 45 levels, 135 bells, 45 notes, trial, rift, nine postal courses, ending, shop and reload passed.');
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({channel: process.env.BROWSER || 'msedge',headless:true});
  try { await campaign(browser); } finally { await browser.close(); }
})().catch(err=>{ console.error(err); process.exitCode=1; });
