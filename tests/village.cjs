const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const out = path.resolve(__dirname,'output');
const single = process.argv.includes('--single');


async function campaign(browser) {
  const errors=[];
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.setDefaultTimeout(8000);
  page.on('pageerror',err=>{console.error(err);errors.push(err.message);});
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
  page.on('request',r=>{ if (/^https?:/.test(r.url())) errors.push('External request: '+r.url());});
  const snap = async name => page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
  const click=(id,v)=>page.locator('[data-action="'+id+'"]'+(v!==undefined?'[data-value="'+v+'"]':'')).filter({visible:true}).last().click();
  const state=async()=>page.locator('main').getAttribute('data-state');
  const url=pathToFileURL(path.resolve(__dirname,single?'../风铃岛.html':'../index.html')).href;
  await page.goto(url);
  await page.evaluate(() => {
    const begin=Isle.Renderer.prototype.begin;
    Isle.Renderer.prototype.begin = function(g) {
      window.__game = g;
      begin.call(this,g);
    };
  });

  const key=code=>page.keyboard.press(code);
  const wait=s=>page.waitForSelector('main[data-state="'+s+'"]');
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem(Isle.SAVE_KEY)));
  const overflow=[];
  const inspect=async (s,photo=s)=>{
    await wait(s);
    await page.waitForTimeout(245);
    const bad=await page.evaluate(()=>[...document.querySelectorAll('.panel,.panel button,.folio-content,.split>section,.split>aside,.stack')].filter(el=>{
      const b=el.getBoundingClientRect();
      if (el.matches('.hero')) return false;
      return (!el.matches('.panel') && el.scrollWidth>el.clientWidth+4) || el.scrollHeight>el.clientHeight+5 ||
        el.matches('.panel') && (b.bottom>innerHeight || b.top<0);
    }).map(el=>[el.className,el.innerText.slice(0,20),el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]));
    if(bad.length) {console.log(photo,JSON.stringify(bad.slice(0,5)));overflow.push(photo);}
    await snap('v-'+photo);
  };
  const back=()=>key('Escape');
  const posts=()=>page.evaluate(()=>window.__game.npcs.map(({id,x,y})=>[id,x,y]));
  const locate=async id=>{
    await click('folio',5);await click('filter',3);await click('locate',id);await wait('dialogue');
  };
  const walkTo=async i=>{
    await click('warp');await click('teleport',i);await wait('town');
  };
  const visit=async id=>{
    const [x,y]=await page.evaluate(id=>{
      const g=window.__game,npc=g.npcs.find(n=>n.id===id);
      const rect=document.querySelector('canvas#world').getBoundingClientRect();
      return [rect.left+(npc.x-g.camera)*rect.width/1280,rect.top+(npc.y-60)*rect.height/720];
    },id);
    await page.mouse.click(x,y);
    await wait('dialogue');
  };
  try{
    await inspect('title'); await click('village');await inspect('town','plaza');
    const plaza=await posts();
    await key('f');await inspect('dialogue','mayor');await click('accept','m0');await click('accept','d0');
    await back();await wait('town');
    assert.ok((await saved()).rpg.quest.tasks.m0);
    for(let i=0;i<6;i++) {
      await click('folio',i);await inspect('folio','bag'+i);
      if (i===3) await click('learn',0);
      if (i===4) {await click('filter',3);await inspect('folio','stories');}
      await back();await wait('town');
    }
    await click('warp');await inspect('warp');
    await click('residents');await inspect('folio','residents');
    assert.equal(await page.locator('.collection [data-action="locate"]').count(),20);
    await back();await wait('warp');
    await click('teleport',1);await inspect('town','market'); await visit(1);
    await click('service','store'); await inspect('stall','store');
    const before=await saved();await click('buyItem',1);
    const after=await saved();
    assert.equal(after.coins,before.coins-14);
    assert.equal(after.rpg.items[1],before.rpg.items[1]+1);
    await back();await back();await wait('town');
    await walkTo(2);await inspect('town','orchard');await key('f');await wait('dialogue');
    await click('service','pets');await inspect('folio','pet-service');await back();await back();
    await locate(17);
    await click('service','garden');await inspect('activity','garden');
    for(let i=0;i<3;i++) await page.locator('.ripe').click();
    assert.equal((await saved()).rpg.herbs,3);
    await back();await back();await wait('town');
    await walkTo(3);await inspect('town','pier');await key('f');await wait('dialogue');await click('service','fish');
    await inspect('activity','fish');
    await page.waitForFunction(()=>{
      const bar=document.querySelector('.meter b'),cur=document.querySelector('#cursor');
      if(!bar || !cur || !document.querySelector('.biting')) return false;
      const zone=parseFloat(bar.style.left)+parseFloat(bar.style.width)/2;
      if (Math.abs(parseFloat(cur.style.left)-zone)>6) return false;
      document.querySelector('[data-action="reel"]').click();return true;
    });
    assert.equal((await saved()).rpg.fish.reduce((a,b)=>a+b,0),1);
    await back();await back();await wait('town');
    await locate(5);await click('accept','p5');await back();
    await locate(18);await click('service','cook');await inspect('stall','cook');
    await click('craft',0);
    assert.deepEqual((await saved()).rpg.fish,Array(8).fill(0));
    assert.ok((await saved()).rpg.fishSeen.some(Boolean));
    await back();await back();await locate(5);
    await click('claim','p5');await click('letter');await inspect('letter','letter');
    const gifts=(await saved()).rpg.items[0];await click('claimLetter');
    assert.equal((await saved()).rpg.items[0],gifts+3);
    await back();await back();
    await locate(7);await click('service','brew');await click('craft',1);
    assert.equal((await saved()).rpg.herbs,1);
    await back();await back();
    await locate(15);await click('service','music');await inspect('activity','music');
    await back();await back();
    await walkTo(4);await inspect('town','academy');await key('f'); await wait('dialogue');
    await click('service','rift');await inspect('stall','rift');await back();await back();
    await click('map');await inspect('map','chart');
    await click('chapter',3);await inspect('map','last');await click('chapter',0);
    await click('stage',0);await click('hero',2);await inspect('select','party');
    await click('start');await wait('play');
    await page.keyboard.down('d');
    await page.waitForFunction(()=>window.__game.players[0].x>410);
    await page.keyboard.up('d');await key('f');await inspect('capture');
    await page.waitForFunction(()=>Math.abs(parseFloat(document.getElementById('cursor').style.left)-50)<5);
    await key('f');await wait('play');
    if ((await saved()).rpg.pets.filter(Boolean).length<2) {
      await key('f'); await wait('capture');
      await page.waitForFunction(()=>Math.abs(parseFloat(document.getElementById('cursor').style.left)-50)<5);
      await key('f');await wait('play');
    }
    assert.equal((await saved()).rpg.pets.filter(Boolean).length,2);
    await key('u');await page.waitForTimeout(166);await snap('v-fight');
    await page.keyboard.down('j');await page.waitForTimeout(1500);await page.keyboard.up('j');
    await key('b');await inspect('folio','drops');
    const a=await saved();
    assert.ok(a.rpg.gear.length>0);
    await click('equip',a.rpg.gear[0].id);
    await back(); await wait('play');await key('Escape');await inspect('pause','pause');
    await click('village');await wait('town');
    assert.deepEqual(await posts(),plaza);
    await page.reload();await click('village');await wait('town');
    const loaded=await saved();
    assert.equal(loaded.hero,2);assert.equal(loaded.rpg.worn[2],a.rpg.gear[0].id);
    assert.equal(loaded.rpg.skills[0][0],1);
    await page.setViewportSize({width:1024,height:600});
    await click('folio',3);await inspect('folio','compact-skills');
    assert.deepEqual(errors,[]);
    assert.deepEqual(overflow,[]);
    console.log('Village and journey checks passed');
  } catch (err) { console.log('Failed state',await state()); await snap('v-failure');throw err; }
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({channel: process.env.BROWSER || 'msedge',headless:true});
  try { await campaign(browser); } finally { await browser.close(); }
})().catch(err=>{ console.error(err); process.exitCode=1; });
