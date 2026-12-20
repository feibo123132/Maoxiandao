const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

const out=path.resolve(__dirname,'output');
const dest=process.argv.includes('--single')?'风铃岛.html':process.argv.includes('--dist')?'dist/index.html':'index.html';
const url=pathToFileURL(path.resolve(__dirname,'..',dest)).href;

async function check(browser) {
  fs.mkdirSync(out,{recursive:true});
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.setDefaultTimeout(6500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url())) errors.push('External request: '+r.url());});
  const button=(key,value)=>page.locator('[data-action="'+key+'"]'+
    (value===undefined?'':'[data-value="'+value+'"]')).filter({visible:true}).last();
  const click=(key,value)=>button(key,value).click();
  const back=()=>page.keyboard.press('Escape');
  const state=s=>page.waitForSelector('main[data-state="'+s+'"]');
  const saved=()=>page.evaluate(()=>new Isle.Archive(localStorage).read());
  const inspect=async name=>{
    await page.waitForTimeout(235);
    if(dest==='风铃岛.html') {
      const blank=await page.evaluate(()=>[...document.querySelectorAll('.panel canvas.pic')].filter(el=>{
        const pixels=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
        for(let i=3;i<pixels.length;i+=4) if(pixels[i]) return false;
        return true;
      }).map(el=>[el.dataset.sheet,el.dataset.frame]));
      assert.deepEqual(blank,[],name+' missing sprite');
    }
    const overflow=await page.evaluate(()=>{
      const selector='.panel,.panel h2,.panel button,.folio-content,.split>aside,.region-page,.natives,.gear-stats span,.store-list';
      return [...document.querySelectorAll(selector)].filter(o=>{
        const box=o.getBoundingClientRect();
        if(o.matches('.panel,.panel h2,.close') && (box.bottom>innerHeight || box.top<0 || box.left<0 || box.right>innerWidth)) return true;
        // The raised close button sits on the frame, outside the panel's padding.
        return o.scrollHeight-o.clientHeight>4 || !o.matches('.panel') && o.scrollWidth-o.clientWidth>4;
      }).map(el=>[el.className,el.innerText.slice(0,23),el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
    });
    await page.screenshot({path:path.join(out,'regions-'+name+'.png'),animations:'disabled'});
    assert.deepEqual(overflow,[],name+' '+JSON.stringify(overflow));
    assert.doesNotMatch(await page.locator('#layer').innerText(),/undefined|NaN/);
  };
  await page.goto(url);
  const load=async full=>{
    await page.evaluate(full=>{
      const I=Isle,R=I.RPG;
      const p=I.createProfile({coins:90000,rpg:{lv:full?60:6,seed:19,refine:[10,10,10,10]}});
      const r=p.rpg;
      if(!full) r.xp=R.threshold(6)-1;
      for(const record of p.records.slice(0,full?45:5)) record.stars=record.bells=3;
      if(full) {
        for(const id of R.NESTS.flat()) R.bond(R.capture(p,id,4),R.petThreshold(R.PET_MAX_LEVEL));
        r.pet=18;
        for(let i=0;i<20;i++) {
          const {item}=R.gearDrop(p,8,0,'legend');
          if(i<4) R.equip(r,item.id,0);
        }
        r.items.fill(999);
        r.items[5]=r.items[7]=990;
        r.fish.fill(99);r.fishSeen.fill(true);
      }
      new I.Archive(localStorage).add(full?'测试满级':'测试门槛',0,p);
    },full);
    await page.reload();
    await page.waitForFunction(()=>Isle.art.images.pantry && Object.values(Isle.art.images).every(img=>img.complete && img.naturalWidth>0));
  };

  await load(false);
  await click('map');await click('solo');await state('map');
  assert.equal(await page.locator('.region-tab').count(),9);
  assert.match(await page.locator('.region-info').innerText(),/还差 1 经验/);
  assert.ok(await button('stage',5).isDisabled());
  await inspect('locked');
  await click('post');
  assert.ok(await button('deliver',1).isDisabled());
  await back();await click('chapter',6);await click('petPage',18);
  await state('folio');
  assert.ok(await button('partner',18).isDisabled());
  assert.match(await page.locator('.pet-preview').innerText(),/发条都城/);
  await inspect('unseen');await back();
  assert.ok(await button('stage',30).isDisabled());
  await load(true);
  await page.setViewportSize({width:844,height:390});
  await click('map');
  for(let i=0;i<9;i++) {
    await click('chapter',i);
    assert.equal(await page.locator('.region-tab[aria-pressed=true]').getAttribute('data-value'),String(i));
    assert.equal(await page.locator('.natives button').count(),2);
    assert.equal(await page.locator('.map-card:enabled').count(),5);
    if([0,5,6,8].includes(i)) await inspect('area'+i);
  }
  await click('chapter',5);await click('petPage',17);await inspect('evolved');
  await click('partner',17);
  assert.equal((await saved()).rpg.pet,17);
  await click('folio',0);
  const slot=(await saved()).rpg.gear.find(g=>g.slot===2 && g.id>4);
  assert.ok(slot);
  await click('inspect',slot.id);await inspect('comparison');
  await click('folio',1);await inspect('supplies');
  await click('folio',5);await click('filter',2);
  assert.equal(await page.locator('.collection .region-guide').count(),9);
  assert.equal(await page.locator('.collection .line').count(),47);
  await inspect('collection');await back();
  await click('village');await state('town');
  await click('folio',5);await click('filter',3);await click('locate',1);await state('dialogue');
  await click('service','store');
  assert.ok(await button('buyItem',0).isDisabled());
  const wallet=(await saved()).coins;
  await click('stock',1);await click('buyFive',5);await inspect('food');
  await click('stock',2);await click('buyItem',7);await inspect('nets');
  const after=await saved();
  assert.equal(after.coins,wallet-5*10-72);
  assert.equal(after.rpg.items[5],995);
  assert.equal(after.rpg.items[7],991);
  await page.reload();await click('village');await state('town');
  assert.equal((await saved()).rpg.pet,17);
  await page.setViewportSize({width:1280,height:720});
  await click('warp');await click('building','nursery');await state('town');await inspect('lodge');
  await page.mouse.click(130,383);await state('folio');
  const picked=Number(await page.locator('.pet-preview [data-action="partner"]').getAttribute('data-value'));
  assert.notEqual(picked,17);
  await click('partner',picked);await back();await state('town');
  assert.equal((await saved()).rpg.pet,picked);
  await page.mouse.click(130,383);await state('folio');
  assert.notEqual(Number(await page.locator('.pet-preview [data-action="partner"]').getAttribute('data-value')),picked);
  assert.deepEqual(errors,[]);
  console.log(dest,'Level gates, regional previews, evolved companions, gear, stock and compact UI passed.');
}

(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER || 'msedge',headless:true});
  try {await check(browser);} finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
