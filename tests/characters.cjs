const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const out=path.resolve(__dirname,'output');
const file=process.argv.includes('--single')?'风铃岛.html':process.argv.includes('--dist')?'dist/index.html':'index.html';

async function run(browser) {
  fs.mkdirSync(out,{recursive:true});
  const errors=[];
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.setDefaultTimeout(8500);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  page.on('request',r=>{ if(/^https?:/.test(r.url())) errors.push('Unexpected network request'); });
  await page.addInitScript(()=>{
    // External file: sprites make the local canvas unreadable. Count actual draws in that build.
    const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage;
    ctx.drawImage=function(...args) {
      const result=draw.apply(this,args);
      if(this.canvas.hasAttribute('data-avatar')) this.canvas.dataset.drawn='true';
      return result;
    };
  });
  const button=(a,v)=>page.locator('[data-action="'+a+'"]'+(v===undefined?'':'[data-value="'+v+'"]')).filter({visible:true}).last();
  const click=(a,v)=>button(a,v).click();
  const state=name=>page.waitForSelector('main[data-state="'+name+'"]');
  const key=k=>page.keyboard.press(k);
  const shot=async name=>{
    await page.waitForTimeout(265);
    await page.screenshot({path:path.join(out,'char-'+name+'.png'),animations:'disabled'});
    const blank=await page.locator('canvas[data-avatar]').evaluateAll((items,single)=>items.filter(el=>{
      if(!single) return !el.dataset.drawn;
      const pixels=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
      for(let i=3;i<pixels.length;i+=4) if(pixels[i]>128) return false;
      return true;
    }).length,file==='风铃岛.html');
    assert.equal(blank,0,name+' empty preview');
    assert.deepEqual(errors,[]);
    assert.doesNotMatch(await page.locator('#layer').innerText(),/undefined|NaN/);
    const overflow=await page.evaluate(()=>[...document.querySelectorAll('.panel,.panel h2,.panel button,.split>aside,.folio-content,.region-page,.identity')]
      .filter(n=>n.offsetWidth && !n.matches('.hero') &&
        (!n.matches('.panel') && n.scrollWidth>n.clientWidth+5 || n.scrollHeight>n.clientHeight+4 ||
        n.matches('.panel,h2,.close') && (n.getBoundingClientRect().top<0 || n.getBoundingClientRect().bottom>innerHeight)))
      .map(n=>[n.className,n.innerText.slice(0,14),n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]));
    assert.deepEqual(overflow,[],name+' layout '+JSON.stringify(overflow));
  };
  const hook=async()=>{
    await page.waitForFunction(()=>window.Isle?.art && Object.values(Isle.art.images).every(img=>img.complete && img.naturalWidth>0));
    await page.evaluate(()=>{
      const begin=Isle.Renderer.prototype.begin;
      Isle.Renderer.prototype.begin=function(g){window.__game=g;begin.call(this,g);};
    });
  };
  const saved=()=>page.evaluate(()=>new Isle.Archive(localStorage).read());
  const enterName=name=>page.locator('#role-name').fill(name);
  const at=()=>page.evaluate(()=>({x:__game.x,y:__game.y,room:__game.room?.key}));
  const hold=async key=>{
    await page.keyboard.down(key);
    const tick=await page.evaluate(()=>__game.tick);
    await page.waitForFunction(start=>__game.tick>=start+9,tick);
    await page.keyboard.up(key);
    await page.waitForTimeout(90);
  };
  const target=async(type,index)=>{
    const [x,y]=await page.evaluate(([type,index])=>{
      const g=__game,n=g[type][index];
      return [n.x-g.camera,n.y-g.cameraY-(n.exit?18:n.room?105:n.service?126:60)];
    },[type,index]);
    await page.mouse.click(x,y);
  };
  await page.goto(pathToFileURL(path.resolve(__dirname,'..',file)).href);
  await hook();
  await shot('new');
  await click('map');await state('create');await shot('choose');
  await enterName('无职业');await click('createRole');await state('create');
  await click('hero',0);await enterName('    ');await click('createRole');await state('create');
  await enterName('川风一号');await click('hero',1);await click('hero',0);
  assert.equal(await page.locator('#role-name').inputValue(),'川风一号');
  await page.locator('#role-name').focus();await key('Enter');await state('town');
  assert.equal((await saved()).coins,100);
  assert.equal(await page.locator('#town-ui .wallet').count(),0);
  await page.waitForSelector('#notice',{state:'hidden'});
  await shot('square');
  await key('f');await state('dialogue');await key('Escape');
  const y=(await at()).y;
  await hold('w');assert.ok((await at()).y<y-16);
  await hold('s');assert.ok((await at()).y>y-13);
  await click('warp');await shot('travel');await click('teleport',1);
  await state('town');await shot('market');
  await target('doors',0);await page.waitForFunction(()=>__game.room?.key==='mart');
  await shot('mart');
  if(process.argv.includes('--pose')) {
    const spawn=await at();
    await page.setViewportSize({width:2304,height:1296});
    await page.evaluate(()=>__game.center(835,535,-1));
    await page.waitForFunction(()=>document.querySelector('#world').width===2304);
    await page.waitForTimeout(300);
    await page.screenshot({path:path.resolve(__dirname,'../风铃岛-新手剑士.png'),animations:'disabled',
      clip:{x:1368,y:648,width:396,height:360}});
    await page.evaluate(({x,y})=>__game.center(x,y,-1),spawn);
    await page.setViewportSize({width:1280,height:720});
  }
  const location=await at();
  await hold('d');await hold('w');
  assert.ok((await at()).x>location.x+23 && (await at()).y<location.y-20);
  await target('stations',2);await state('stall');await shot('nets');
  assert.equal(await page.locator('.stall .wallet').count(),0);
  await click('buyItem',3);assert.equal((await saved()).coins,70);
  await click('folio',0);await state('folio');
  assert.match(await page.locator('.folio .wallet').innerText(),/70/);
  await key('Escape');await state('stall');
  await key('Escape');await state('town');
  await target('npcs',0);await state('dialogue');await click('service','store');
  await click('buyItem',0);assert.equal((await saved()).coins,50);
  await key('Escape');await key('Escape');await key('Escape');await state('town');
  assert.equal((await at()).room,undefined);
  await key('f');await page.waitForFunction(()=>__game.room?.key==='mart');

  await target('doors',0);await page.waitForFunction(()=>!__game.room);
  for(const k of await page.evaluate(()=>Isle.ROOMS.map(r=>r.key))) {
    await click('warp');await click('building',k);await state('town');
    assert.equal((await at()).room,k);
    await shot(k);
    await key('Escape');await state('town');
    assert.equal((await at()).room,undefined);
  }
  await key('b');await state('folio');await shot('bag');
  await key('v');await shot('skills');
  assert.equal(await page.locator('.wallet:visible').count(),0);
  await key('Escape');
  await click('map');await state('map');await shot('stages');
  await click('stage',0);await state('select');await shot('depart');
  assert.equal(await page.locator('#layer [data-action="hero"]').count(),0);
  await key('ArrowRight');await click('start');await state('play');
  await shot('battle');
  assert.equal(await page.evaluate(()=>__game.players[0].hero),0);
  await key('Escape');await click('home');await state('title');await shot('title');
  await click('roster');await state('roster');await click('newSlot');await click('hero',2);
  await enterName('川风一号');await click('createRole');await state('create');
  await enterName('小法师二号');await click('createRole');await state('town');
  assert.equal((await saved()).hero,2);assert.equal((await saved()).coins,100);
  await page.reload();await click('roster');await state('roster');
  await page.waitForFunction(()=>[...document.querySelectorAll('.save-slot canvas')].every(el=>el.dataset.drawn));
  await shot('roster');await hook();
  assert.equal(await page.locator('.save-slot').count(),2);
  await page.locator('.save-slot').filter({hasText:'川风一号'}).locator('[data-action="renameSlot"]').click();
  await page.locator('#rename-name').fill('小法师二号');await key('Enter');await state('rename');
  await page.locator('#rename-name').fill('川风一号的新旅程');await key('Enter');await state('roster');
  await shot('renamed');
  assert.equal((await saved()).hero,2);
  await page.locator('.save-slot').filter({hasText:'川风一号'}).locator('[data-action="loadSlot"]').click();
  await state('town');assert.equal((await saved()).hero,0);assert.equal((await saved()).coins,50);
  await click('home');await click('roster');
  await page.locator('.save-slot').filter({hasText:'小法师二号'}).locator('[data-action="deleteSlot"]').click();
  await page.locator('#delete-name').fill('川风一号');await click('confirmDelete');await state('remove');
  await page.locator('#delete-name').fill('小法师二号');await click('confirmDelete');await state('roster');
  assert.equal(await page.locator('.save-slot').count(),1);
  assert.equal((await saved()).name,'川风一号的新旅程');
  await click('renameSlot');await state('rename');
  await page.locator('#rename-name').fill('归风');await click('confirmRename');await state('roster');
  await key('Escape');await state('title');assert.match(await page.locator('#active-role').innerText(),/归风/);
  await page.reload();assert.equal((await saved()).name,'归风');
  assert.equal((await saved()).coins,50);
  assert.deepEqual(errors,[]);
  console.log('Independent saves, career lock, indoor movement, 8 rooms, purchases and layouts passed',file);
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER || 'msedge',headless:true});
  try {await run(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
