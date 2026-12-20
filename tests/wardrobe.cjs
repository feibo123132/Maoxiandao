const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const out=path.resolve(__dirname,'output');
const file=process.argv.includes('--single')?'风铃岛.html':process.argv.includes('--dist')?'dist/index.html':'index.html';

async function test(browser) {
  fs.mkdirSync(out,{recursive:true});
  const errors=[];
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  page.on('request',r=>{if(/^https?:/.test(r.url())) errors.push('Unexpected network request');});
  const click=(key,value)=>page.locator('[data-action="'+key+'"]'+(value===undefined?'':'[data-value="'+value+'"]')).filter({visible:true}).last().click();
  const snap=name=>page.screenshot({path:path.join(out,'outfit-'+name+'.png'),animations:'disabled'});
  const state=s=>page.waitForSelector('main[data-state="'+s+'"]');
  const saved=()=>page.evaluate(()=>new Isle.Archive(localStorage).read().rpg.worn);
  const escape=()=>page.keyboard.press('Escape');
  const ready=()=>page.waitForFunction(()=>window.Isle?.art?.readyToDress());
  await page.goto(pathToFileURL(path.resolve(__dirname,'..',file)).href);
  await ready();
  await page.evaluate(()=>{
    const I=Isle,a=new I.Archive(localStorage);
    for(let hero=3;hero>=0;hero--) {
      a.add('旅人'+hero,hero);
      const p=a.read(),r=p.rpg;
      r.lv=60;
      for(let rank=0;rank<5;rank++) for(let slot=0;slot<4;slot++) {
        r.gear.push({slot,job:hero,rank,area:0,affix:3,id:++r.serial,locked:false});
      }
      const first=r.gear.find(g=>g.slot===0 && g.rank===4);
      const second={...first,id:++r.serial,area:5};
      r.gear.push(second);
      const proposal=I.Wardrobe.fitting(p,first.id);
      if(r.worn[hero] || proposal.rpg.worn[hero]!==first.id) throw Error('Fitting changed the original');
      for(const g of r.gear) {
        const f=I.Wardrobe.fitting(p,g.id).rpg;
        if(f.worn[I.RPG.slotKey(g)]!==g.id || r.worn.some(Boolean)) throw Error('Bad preview');
      }
      a.write(p);
    }
  });

  await page.reload();
  await ready();
  // Only the embedded image sources allow canvas readback on a file: URL.
  if(file==='风铃岛.html') {
    const frames=await page.evaluate(()=>{
      const I=Isle,canvas=document.createElement('canvas');
      canvas.width=320;canvas.height=194;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      const sheets=new Set();
      let total=0;
      for(const p of new I.Archive(localStorage).slots.values()) {
        function wear(...ids) {
          p.rpg.worn.fill(0);
          for(const id of ids) I.RPG.equip(p.rpg,id,p.hero);
        }
        function draw(frame) {
          c.clearRect(0,0,320,194);
          c.save();c.translate(160,171);I.Wardrobe.draw(c,p,frame,0);c.restore();
          return c.getImageData(0,0,320,194).data;
        }
        const looks=[[],[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
        let previous;
        for(const [level,gear] of looks.entries()) {
          wear(...gear);
          const {sheet}=I.Wardrobe.outfit(p);
          const standing=draw(4);
          if(level>=2) {
            // A different shade does not change the opaque silhouette.
            let total=0,difference=0;
            for(let i=3;i<standing.length;i+=4) {
              const old=previous[i]>=200,next=standing[i]>=200;
              if(old || next) total++;
              if(old!==next) difference++;
            }
            const change=difference/total;
            if(change<.055) throw Error('Too little silhouette change: '+sheet+' ('+(change*100).toFixed(1)+'%)');
          }
          previous=standing;
          if(sheets.has(sheet) || I.art.boxes[sheet].length!==16) throw Error('Missing action sheet '+sheet);
          sheets.add(sheet);
          for(let frame=0;frame<16;frame++) {
            const pixels=draw(frame);
            let area=0,bottom=0;
            for(let i=3;i<pixels.length;i+=4) if(pixels[i]>150) {
              const x=(i>>2)%320,y=Math.floor(i/1280);
              if(x<3 || x>316 || y<3) throw Error('Clipped pose '+sheet+' '+frame);
              bottom=y;area++;
            }
            if(area<1400 || bottom<167 || bottom>172)
              throw Error([sheet,frame,'solid pixels',area,'baseline',bottom].join(' '));
            total++;
          }
          if(p.hero>=2) {
            const stride=[0,1,2,3].map(frame=>{
              const pixels=draw(frame);
              const feet=[];
              for(let y=143;y<172;y++) for(let x=0;x<320;x++) {
                if(pixels[4*(320*y+x)+3]>150) feet.push(x);
              }
              return Math.max(...feet)-Math.min(...feet);
            });
            if(Math.min(stride[0],stride[2])-Math.max(stride[1],stride[3])<15)
              throw Error('Expected alternating extended and passing steps for '+sheet+': '+stride.join(', '));
          }
        }
        for(let grade=1;grade<4;grade++) for(const piece of [1,2]) {
          wear(grade*4+piece);
          if(I.Wardrobe.outfit(p).rank!==grade) throw Error('Equipping one piece did not advance the look');
        }
        wear(17);
        if(I.Wardrobe.outfit(p).rank!==3) throw Error('Legendary look should require both pieces');
        wear();
        const initial=draw(4);
        for(const id of [17,18,19,20]) {
          wear(id);
          const worn=draw(4);
          let changed=0;
          for(let i=0;i<worn.length;i+=4) {
            if(Math.abs(worn[i]-initial[i])+Math.abs(worn[i+1]-initial[i+1])+Math.abs(worn[i+2]-initial[i+2])>12) changed++;
          }
          if(changed<20) throw Error('Invisible item '+id+' on hero '+p.hero);
        }
      }
      return total;
    });
    assert.equal(frames,384);
    console.log('384 pose bounds, 16 silhouette transitions, and independent item changes passed');
  }
  await page.evaluate(()=>{
    const W=Isle.Wardrobe,draw=W.draw;
    W.draw=function(c,p,frame,t) {
      if(c.canvas.id && p.name) window.__wear={hero:p.hero,list:p.rpg.worn.slice(),frame};
      return draw.apply(this,arguments);
    };
  });
  await click('village');await state('town');await click('folio',0);
  const raw=await saved();
  await click('inspect',17);await click('fitting',17);await state('fitting');
  assert.deepEqual(await saved(),raw);
  const previewText=await page.locator('.outfit-card').last().innerText();
  assert.match(previewText,/试穿 · 史诗造型/);
  assert.match(previewText,/双件传奇解锁全装/);
  await snap('pair');
  await escape();
  assert.deepEqual(await saved(),raw);
  const check=async()=>{
    const overflow=await page.evaluate(()=>[...document.querySelectorAll('.panel,.panel button,.gear-preview,.split>aside,.outfit-card')].filter(n=>{
      const r=n.getBoundingClientRect();
      return r.bottom>innerHeight || r.top<0 || !n.matches('.panel') && n.clientWidth<n.scrollWidth-4 || n.clientHeight<n.scrollHeight-4;
    }).map(n=>[n.className,n.scrollHeight-n.clientHeight,n.scrollWidth-n.clientWidth]));
    assert.deepEqual(overflow,[]);
  };
  for(const id of [17,18,19,20]) {
    await click('inspect',id);await check();
    await click('fitting',id);await state('fitting');await check();
    await click('applyOutfit',id);await state('folio');
    assert.ok((await saved()).includes(id));
  }
  await snap('bag');await click('inspect',21);await click('fitting',21);await snap('dye');
  await page.setViewportSize({width:844,height:390});await check();await escape();
  await click('inspect',17);await click('fitting',17);await check();await snap('remove');
  await click('applyOutfit',17);assert.ok(!(await saved()).includes(17));
  await click('equip',17);await escape();
  await page.setViewportSize({width:1280,height:720});
  await state('town');await page.waitForFunction(()=>window.__wear?.list.includes(20));
  await snap('street');
  const expected=[17,0,0,0,18,19,20];
  assert.deepEqual(await saved(),expected);
  assert.deepEqual(await page.evaluate(()=>__wear.list),expected);
  await click('map');await click('stage',0);await click('start');await state('play');
  await page.keyboard.down('d');await page.waitForTimeout(440);await page.keyboard.up('d');
  assert.deepEqual(await page.evaluate(()=>__wear.list),expected);
  await snap('battle');
  await escape();await click('home');await page.reload();await ready();
  assert.deepEqual(await saved(),expected);
  await click('roster');await snap('roster');

  // This reference sheet uses the same full-body poses, pivots and colours as gameplay.
  await page.setViewportSize({width:1260,height:1440});
  await page.evaluate(()=>{
    const I=Isle,profiles=[...new I.Archive(localStorage).slots.values()].sort((a,b)=>a.hero-b.hero);
    const canvas=document.createElement('canvas');
    canvas.width=1260;canvas.height=1440;
    document.body.replaceChildren(canvas);
    const c=canvas.getContext('2d');
    c.fillStyle='#1b2f45';c.fillRect(0,0,1260,1440);
    function label(text,x,y,size,ink) {
      c.font='bold '+size+'px "Microsoft YaHei UI", sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(text,x,y);
    }
    I.art.sprite(c,'expressions',0,52,64,67,0,.5,.5);
    label('风铃岛',133,44,24,'#ffe4a6');label('装备图鉴',133,80,19,'#dfecf9');
    for(const p of profiles) {
      const x=316+p.hero*263,r=p.rpg;
      label(I.HEROES[p.hero].job,x,60,30,'#fff5df');
      for(let row=0;row<=5;row++) {
        const quality=I.RPG.QUALITY[row-1],y=114+row*219;
        r.worn.fill(0);
        if(row) for(let i=0;i<4;i++) I.RPG.equip(r,(row-1)*4+i+1,p.hero);
        if(!p.hero) {
          c.fillStyle=quality?.color || '#e8cd9c';c.beginPath();c.arc(92,y+73,7,0,Math.PI*2);c.fill();
          label(quality?.name || '初始',92,y+117,31,quality?.color || '#f8e6ca');
        }
        const gradient=c.createRadialGradient(x,y+97,14,x,y+96,172);
        gradient.addColorStop(0,'#fffdf4');gradient.addColorStop(1,'#d8c7b2');
        c.beginPath();c.roundRect(x-126,y,252,208,20);c.fillStyle=gradient;c.fill();
        c.save();c.translate(x,y+193);c.scale(1.54,1.54);
        I.draw.shadow(c,0,0,36);I.Wardrobe.draw(c,p,4,3);c.restore();
      }
    }
    window.showPoses=hero=>{
      const p=profiles[hero];
      c.fillStyle='#ede6cb';c.fillRect(0,0,1260,1440);
      for(let i=0;i<16;i++) {
        c.save();c.translate(158+315*(i%4),321+354*Math.floor(i/4));
        c.scale(1.79,1.79);I.draw.shadow(c,0,0,38);
        I.Wardrobe.draw(c,p,i,0);c.restore();
      }
    };
  });
  await page.screenshot({path:process.argv.includes('--sheet')?path.resolve(__dirname,'../风铃岛-装备图鉴.png'):path.join(out,'outfit-sheet.png')});
  for(let h=0;h<4;h++) {await page.evaluate(i=>showPoses(i),h);await snap('pose'+h);}
  assert.deepEqual(errors,[]);
  console.log('Wear/remove, fitting isolation, town and battle rendering, 4 jobs, 24 outfits and 64 poses passed',file);
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER || 'msedge',headless:true});
  try {await test(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
