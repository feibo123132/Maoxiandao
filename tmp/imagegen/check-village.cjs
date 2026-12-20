const {strict: assert} = require('node:assert');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {chromium} = require('playwright');
const out=path.resolve('output/imagegen/village-review');
const expected={
  street:[2061,763],
  room:[1672,941],
  ground:[2172,724]
};

(async ()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:840}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{
      if(/^https?:/.test(request.url())) errors.push('Unexpected request '+request.url());
    });
    await page.goto(pathToFileURL(path.join(out,'index.html')).href);
    assert.equal(await page.locator('.card').count(),16);
    assert.equal(await page.locator('#street .card').count(),5);
    assert.equal(await page.locator('#ground .card').count(),3);
    assert.equal(await page.locator('#room .card').count(),8);
    await page.locator('header .feature').click();
    await page.waitForFunction(()=>document.querySelector('#preview-image').naturalWidth>0);
    assert.equal(await page.locator('#preview-title').innerText(),'风铃广场');
    await page.locator('#toggle-original').click();
    await page.waitForFunction(()=>document.querySelector('#original-image').naturalWidth>0);
    assert.ok(await page.locator('#original-image').isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#preview').isVisible(),false);
    await page.locator('[data-select="plaza"]').check();
    await page.locator('[data-select="postoffice"]').check();
    await page.locator('#show-chosen').click();
    assert.match(await page.locator('#names').inputValue(),/^风铃广场 · plaza\.png\n风铃邮局 · postoffice\.png$/);
    await page.keyboard.press('Escape');
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:'tests/output/village-review.png'});
    if(process.argv.includes('--complete')) {
      const loaded=await page.evaluate(async ()=>{
        const pictures=[...document.querySelectorAll('.card img')];
        return Promise.all(pictures.map(async img=>{
          img.loading='eager';
          await img.decode();
          return [img.closest('section').id,img.getAttribute('src'),img.naturalWidth,img.naturalHeight];
        }));
      });
      for(const [category,file,w,h] of loaded) assert.deepEqual([w,h],expected[category],file+' dimensions');
      console.log('All 16 images decode at matching game source dimensions');
    }
    assert.deepEqual(errors,[]);
    console.log('Gallery layout, full-size preview, current-art comparison and selection list passed');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
