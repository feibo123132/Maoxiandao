const { chromium } = require('playwright');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const out = path.resolve(__dirname, 'output');
const url = process.env.GAME_URL || pathToFileURL(path.resolve(__dirname, process.argv.includes('--single')?'../风铃岛.html':'../index.html')).href;
fs.mkdirSync(out, {recursive:true});

async function test(browser) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', error => { console.error(error); errors.push(error.message); });
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  const snap = async name => page.screenshot({path:path.join(out,name+'.png'), animations:'disabled'});
  await page.goto(url);
  await page.waitForLoadState('load');
  if (process.argv[2] === 'title') {
    for (const [width,height] of [[1366,768],[1280,870],[844,390]]) {
      await page.setViewportSize({width,height});
      await page.waitForTimeout(120);
      await snap('title-'+width);
    }
  }
  if (process.argv[2] === 'play') {
    const click = (action,value) => page.locator('[data-action="'+action+'"]'+(value===undefined?'':'[data-value="'+value+'"]')).filter({visible:true}).last().click({timeout:3500});
    const key = code => page.keyboard.press(code);
    const state = async name => page.waitForSelector('#isle[data-state="'+name+'"]',{timeout:4000});
    const check = async name => { await state(name); await page.waitForTimeout(265); await snap(name); };
    await page.waitForFunction(()=>window.Isle && Isle.art.images.sword && Isle.art.images.sword.complete);
    await click('village'); await click('hero',1);
    await page.locator('#role-name').fill('测试星璃');
    await click('createRole'); await state('town');
    await click('book'); await check('book'); await click('bookTab',2); await snap('bestiary');
    await key('Escape'); await click('map'); await check('map');
    await click('stage',0); await check('select');
    await click('shop'); await check('shop'); await key('Escape');
    await key('Enter');
    await check('play');
    await page.keyboard.down('d'); await page.keyboard.down('j');
    await page.waitForTimeout(1600);
    await snap('attack');
    await page.keyboard.up('d'); await page.keyboard.up('j');
    await key('Escape'); await check('pause');
    await click('settings'); await check('settings');
    await click('keys'); await check('keys');
    await click('bind','jump'); await key('z');
    await key('Escape'); await key('Escape'); await key('Escape');
    await state('play');
    await page.keyboard.down('z'); await page.waitForTimeout(300); await snap('jump'); await page.keyboard.up('z');
    await click('pause'); await click('home'); await state('title');
    await click('map'); await click('solo'); await key('ArrowRight'); await check('select');
    assert.match(await page.locator('.departure').innerText(),/测试星璃/);
    await click('start'); await state('play'); await page.waitForTimeout(350); await snap('archer');
    await key('Escape'); await click('home');
    assert.equal(await page.evaluate(()=>new Isle.Archive(localStorage).read().prefs.keys.jump),'KeyZ');
  }
  if (process.argv[2]==='save') {
    const click=action=>page.locator('[data-action="'+action+'"]').filter({visible:true}).last().click({timeout:3500});
    const at=name=>page.waitForSelector('main[data-state="'+name+'"]',{timeout:3500});
    const value=()=>page.evaluate(()=>new Isle.Archive(localStorage).read());
    await click('village');
    await page.locator('[data-action="hero"][data-value="0"]').click();
    await page.locator('#role-name').fill('测试剑士');
    await click('createRole'); await at('town'); await click('home');
    await click('settings');
    await click('motion');
    await snap('save-settings');
    const initial=await value();
    const [download]=await Promise.all([page.waitForEvent('download',{timeout:4000}),click('export')]);
    assert.equal(download.suggestedFilename(),'风铃岛-测试剑士.json');
    const parsed=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
    assert.deepEqual(parsed.profile,initial);
    const loadFile=async text=>page.locator('#restore').setInputFiles({
      name:'test.json',mimeType:'application/json',buffer:Buffer.from(text)
    });
    await loadFile('bad data');
    await page.waitForSelector('#notice:not([hidden])',{timeout:2800});
    assert.deepEqual(await value(),initial);
    parsed.profile.coins=251;
    parsed.profile.name='导入星璃';
    parsed.profile.hero=parsed.profile.rpg.job=1;
    parsed.profile.records[0]={stars:3,bells:3,time:37};
    await loadFile(JSON.stringify(parsed));
    await at('importSave'); await snap('save-confirm');
    assert.ok(await page.locator('#notice').isHidden());
    await page.keyboard.press('Escape');
    assert.deepEqual(await value(),initial);
    await loadFile(JSON.stringify(parsed));
    await at('importSave');
    await click('confirmSave');
    await at('roster');
    assert.equal(await page.locator('.save-slot').count(),2);
    const original=await page.evaluate(()=>[...new Isle.Archive(localStorage).slots.values()].find(p=>p.hero===0));
    assert.deepEqual(original,initial);
    await page.reload();
    assert.deepEqual(await value(),parsed.profile);
    await click('map');await click('solo');
    assert.match(await page.locator('.departure h3').innerText(),/麦浪小径/);
    assert.match(await page.locator('.departure').innerText(),/导入星璃/);
    assert.equal(await page.locator('.hero').count(),0);
  }
  assert.deepEqual(errors, []);
  console.log('Browser checks passed.');
}

(async () => {
  const browser = await chromium.launch({channel: process.env.BROWSER || 'msedge', headless:true});
  try { await test(browser); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
