const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {once}=require('node:events');
const {chromium}=require('playwright');

const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname.replace(/^\/(Maoxiandao\/)?/,'') || 'index.html';
  if(!/^(index\.html|style\.css|src\/[a-z-]+\.js|assets\/[a-z0-9/-]+\.(webp|mp3))$/.test(file)) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader('Content-Type',mime[path.extname(file)]);
  fs.createReadStream(path.join(root,file)).on('error',()=>res.writeHead(404).end()).pipe(res);
});
const documents=new Map();

function fakeSDK() {
  window.cloudbase={init:()=>({
    auth:()=>({
      hasLoginState:()=>localStorage.getItem('test-user'),
      getLoginState:async()=>{
        const id=localStorage.getItem('test-user');
        return id ? {user:{uid:id}} : null;
      },
      getVerification:async({email})=>({email}),
      signInWithEmail:async({email,verificationInfo,verificationCode})=>{
        if(verificationInfo.email!==email || verificationCode!=='123456') return {error:{code:'INVALID_OTP'}};
        localStorage.setItem('test-user',email);
        return {data:{}};
      },
      signOut:async()=>{localStorage.removeItem('test-user');return {data:{}};}
    }),
    database:()=>({collection:()=>({
      where:query=>({
        get:()=>cloudRequest('get',query),
        update:record=>cloudRequest('update',query,record)
      }),
      add:record=>cloudRequest('add',{_id:record._id},record)
    })})
  })};
}

async function client(browser,host,base,role,viewport) {
  const context=await browser.newContext({viewport});
  await context.exposeBinding('cloudRequest',async({page},action,query,record)=>{
    const user=await page.evaluate(()=>localStorage.getItem('test-user'));
    assert.equal(user,query._id);
    const current=documents.get(user);
    if(action==='get') return {data:current?[current]:[]};
    if(action==='add' && documents.has(user)) return {code:'duplicate'};
    if(action==='update' && current?.revision!==query.revision) return {updated:0};
    documents.set(user,record);
    return {updated:1};
  });
  await context.addInitScript(fakeSDK);
  const page=await context.newPage();
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const url='http://'+host+':'+server.address().port+base;
  await page.goto(url);
  await page.evaluate(name=>new Isle.Archive(localStorage).add(name,3),role);
  await page.reload();
  const button=action=>page.locator('[data-action="'+action+'"]').filter({visible:true}).last();
  const names=()=>page.locator('.roster-list h3').allTextContents();
  const expectNames=expected=>page.waitForFunction(want=>{
    const names=[...document.querySelectorAll('.roster-list h3')].map(h=>h.firstChild.textContent.trim()).sort();
    return JSON.stringify(names)===JSON.stringify(want.sort());
  },expected);
  async function login(email) {
    await button('cloudLogin').click();
    await page.locator('#cloud-email').fill(email);
    await button('cloudCode').click();
    await page.locator('#cloud-code').fill('123456');
    const [mail,code]=await page.locator('.cloud-field').evaluateAll(fields=>fields.map(field=>{
      const label=field.querySelector('span'),input=field.querySelector('input');
      const range=document.createRange();
      range.selectNodeContents(label);
      return {
        labelLeft:label.offsetLeft,lines:range.getClientRects().length,
        inputLeft:input.offsetLeft,inputWidth:input.offsetWidth,
        inputTop:input.offsetTop,inputBottom:input.offsetTop+input.offsetHeight
      };
    }));
    assert.equal(mail.lines,1);
    assert.equal(code.lines,1);
    assert.equal(mail.labelLeft,code.labelLeft);
    assert.equal(mail.inputLeft,code.inputLeft);
    assert.equal(mail.inputWidth,code.inputWidth);
    assert.ok(code.inputTop>mail.inputBottom);
    await button('cloudVerify').click();
    await page.getByText('云存档已同步',{exact:true}).waitFor();
  }
  await button('roster').click();
  await expectNames([role]);
  return {context,page,button,login,names,expectNames,errors};
}

(async()=>{
  server.listen(0);
  await once(server,'listening');
  const browser=await chromium.launch({headless:true,channel:process.env.BROWSER || 'msedge'});
  try {
    const a=await client(browser,'localhost','/','大春',{width:1280,height:720});
    const b=await client(browser,'127.0.0.1','/Maoxiandao/','JOY',{width:740,height:520});
    const email='windchime@example.test';
    await a.login(email);
    await a.button('cloudImport').click();
    await a.expectNames(['大春']);
    await b.login(email);
    await b.expectNames(['大春']);
    await b.button('cloudImport').click();
    await b.expectNames(['大春','JOY']);
    await a.button('cloudSync').click();
    await a.expectNames(['大春','JOY']);
    await a.page.reload();
    await a.expectNames(['大春','JOY']);
    await b.button('cloudLogout').click();
    await b.expectNames(['JOY']);
    await b.login('other@example.test');
    assert.deepEqual(await b.names(),[]);
    assert.deepEqual([...a.errors,...b.errors],[]);
    console.log('Cloud sign-in, two origins, legacy import, reload and account isolation passed.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
