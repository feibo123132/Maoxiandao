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
  const saved=()=>page.evaluate(()=>new Isle.Archive(localStorage).read());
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
      return [rect.left+(npc.x-g.camera)*rect.width/1280,rect.top+(npc.y-60-g.cameraY)*rect.height/720];
    },id);
    await page.mouse.click(x,y);
    await wait('dialogue');
  };
  try{
    await inspect('title');await click('village');await click('hero',2);
    await page.locator('#role-name').fill('潮音');await click('createRole');await inspect('town','plaza');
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
    await click('teleport',1);await inspect('town','market');await click('warp');await click('building','mart');await visit(1);
    await click('service','store'); await inspect('stall','store');
    const before=await saved();await click('buyItem',1);
    const after=await saved();
    assert.equal(after.coins,before.coins-14);
    assert.equal(after.rpg.items[1],before.rpg.items[1]+1);
    await back();await back();await wait('town');
    await walkTo(2);await inspect('town','orchard');await locate(2);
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
    const soups=(await saved()).rpg.items[6];
    await click('craft',6);
    assert.equal((await saved()).rpg.items[6],soups+2);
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
    await walkTo(4);await inspect('town','academy');await locate(4);
    await click('service','rift');await inspect('stall','rift');await back();await back();
    await click('map');await inspect('map','chart');
    assert.equal(await page.locator('[data-action="giants"]').count(),0);
    await click('chapter',8);await inspect('map','last');await click('chapter',0);
    // Use a known meadow encounter, independent of the random village mini-games.
    await page.evaluate(()=>{window.__game.profile.rpg.seed=12;});
    await click('stage',0);await inspect('select','party');
    await click('start');await wait('play');
    await page.keyboard.down('d');
    await page.waitForFunction(()=>window.__game.nearWild());
    await page.keyboard.up('d');await key('f');await inspect('capture');
    await click('bait',4);await click('net',7);
    assert.equal(await page.locator('.catching p b').first().innerText(),'96%');
    await page.waitForFunction(()=>Math.abs(parseFloat(document.getElementById('cursor').style.left)-50)<5);
    await key('f');await wait('play');
    if ((await saved()).rpg.pets.filter(Boolean).length<2) {
      await key('f'); await wait('capture');
      await page.waitForFunction(()=>Math.abs(parseFloat(document.getElementById('cursor').style.left)-50)<5);
      await key('f');await wait('play');
    }
    assert.equal((await saved()).rpg.pets.filter(Boolean).length,2);
    // Ensure the next ordinary loot roll succeeds before checking the equipment UI.
    await page.evaluate(()=>{window.__game.profile.rpg.seed=2124;});
    await key('u');await page.waitForTimeout(166);await snap('v-fight');
    await page.keyboard.down('j');await page.waitForTimeout(1500);await page.keyboard.up('j');
    await key('b');await inspect('folio','drops');
    const a=await saved();
    assert.ok(a.rpg.gear.length>0);
    const gear=a.rpg.gear[0];
    await click('equip',gear.id);
    await back(); await wait('play');await key('Escape');await inspect('pause','pause');
    await click('village');await wait('town');
    assert.deepEqual(await posts(),plaza);
    await page.reload();await click('village');await wait('town');
    const loaded=await saved();
    assert.equal(loaded.hero,2);assert.equal(loaded.rpg.worn[gear.slot ? gear.slot+3 : 2],gear.id);
    assert.equal(loaded.rpg.skills[2][0],1);
    await page.setViewportSize({width:1024,height:600});
    await click('folio',3);await inspect('folio','compact-skills');
    // A second, late-game profile exercises full lists and one-time confirmations.
    await page.evaluate(()=>{
      const I=window.Isle;
      const p=I.createProfile({coins:12048,hero:3,rpg:{lv:60,seed:77,ore:245,refine:[9,6,8,7],
        visits:[true,true,true,true,true],paths:[1,2,1,2],quest:{hearts:Array(20).fill(9)}}});
      for(const r of p.records) {r.stars=3;r.bells=3;r.time=80;}
      for(let i=0;i<I.RPG.PETS.length;i++) I.RPG.capture(p,i,i%5);
      I.RPG.bond(p.rpg.pets[15],I.RPG.petThreshold(I.RPG.EVOLVE_LEVEL));
      for(let i=0;i<100;i++) I.RPG.gearDrop(p,i%9,3,i===0 || i>=80?'legend':'foe');
      const a=p.rpg;
      for(let slot=0;slot<4;slot++) I.RPG.equip(a,a.gear.find(g=>g.slot===slot).id,3);
      a.gear.find(g=>g.rank<2 && !a.worn.includes(g.id)).locked=true;
      new I.Archive(localStorage).add('测试拳师',3,p);
    });
    await page.reload();
    await page.evaluate(()=>{
      const begin=Isle.Renderer.prototype.begin;
      Isle.Renderer.prototype.begin=function(g){window.__game=g;begin.call(this,g);};
    });
    await click('village');await wait('town');
    await click('folio',0);await inspect('folio','full-pack');
    assert.equal(await page.locator('.gear-stats b').count(),7);
    assert.match(await page.locator('.gear-stats').innerText(),/攻速/);
    assert.equal(await page.locator('[data-action="inspect"]').count(),100);
    await click('inspect',100);await click('recycle',100);await inspect('confirmGear','rare');
    await back();assert.equal((await saved()).rpg.gear.length,100);
    await click('recycle',100);await click('confirmGear',100);
    assert.equal((await saved()).rpg.gear.length,99);
    const oldBag=(await saved()).rpg;
    const keep=oldBag.gear.filter(g=>g.locked || oldBag.worn.includes(g.id) || g.rank>=2);
    await click('clean');await inspect('clean','batch');await click('salvageAll');
    assert.deepEqual((await saved()).rpg.gear,keep);
    await click('folio',2);await click('lookPet',15);await click('partner',15);
    await inspect('folio','full-pets');assert.equal((await saved()).rpg.pet,15);
    assert.equal(await page.locator('.pet-forms .active b').innerText(),'游云苍龙');
    await click('folio',3);await click('path',1);await click('learn',2);
    assert.equal((await saved()).rpg.paths[3],1);
    assert.equal(await page.locator('[data-action="lookHero"]').count(),0);
    await inspect('folio','full-talents');await click('path',2);
    assert.equal((await saved()).rpg.paths[3],2);
    await back();await wait('town');
    const registry=[];
    for(let i=0;i<5;i++) {
      await walkTo(i);
      for(const [id,x,y] of await posts()) registry[id]=[id,x,y];
    }
    for(const room of await page.evaluate(()=>Isle.ROOMS.map(h=>h.key))) {
      await click('warp');await click('building',room);await wait('town');
      for(const [id,x,y] of await posts()) registry[id]=[id,x,y];
    }
    for(let id=0;id<20;id++) {
      await locate(id);
      const target=await page.evaluate(id=>{
        const g=window.__game,n=g.npcs.find(x=>x.id===id);
        return {at:[n.id,n.x,n.y],near:g.near()?.id,owner:Isle.Quests.FOLKS[id][0]};
      },id);
      assert.deepEqual(target.at,registry[id]);
      assert.equal(target.near,id);
      assert.equal(await page.locator('.speaker strong').innerText(),target.owner);
      if(id===6) {
        await click('service','forge');await inspect('stall','forge');await click('smith',0);
        assert.equal((await saved()).rpg.refine[0],10);await back();
      }
      await back();await wait('town');
    }
    await click('map');await inspect('map','giants-map');
    await click('giants');await inspect('giants');
    for(const kind of ['furnace','crescent']) {
      await click('giant',kind);await wait('play');
      await page.evaluate(()=>{window.__game.players[0].hp=0;});
      await wait('defeat');await click('retry');await wait('play');
      await page.waitForFunction(()=>window.__game.boss?.state==='warn');
      await snap('v-'+kind);
      assert.equal(await page.evaluate(()=>window.__game.boss.kind),kind);
      await page.evaluate(()=>{
        const g=window.__game;
        g.hurtEnemy(g.boss,g.players[0],100000,'pet');
      });
      await inspect('clear',kind+'-clear');
      if(kind==='furnace') await click('giants');
      else {
        await click('restart');await wait('play');
        assert.equal(await page.evaluate(()=>window.__game.boss.kind),kind);
      }
    }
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
