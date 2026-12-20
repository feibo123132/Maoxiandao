// Offline capture of the actual game renderer and its synthesized audio.
// Requires the single-file build, Playwright with Edge, and ffmpeg on PATH.
const {chromium} = require('playwright');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const path = require('node:path');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const {decide} = require('../tests/routes.cjs');
const {collect} = require('../tests/collect.cjs');
const {sail} = require('../tests/journey.cjs');
const {deliver} = require('../tests/courier.cjs');
const out=path.resolve(__dirname,'../tests/output');
const url=pathToFileURL(path.resolve(__dirname,'../风铃岛.html')).href;

const scenes=[
  {still:'title',ticks:112},
  {still:'create',ticks:154},
  {district:0,hero:0,ticks:199},
  {still:'mayor',district:0,ticks:129},
  {still:'warp',district:0,ticks:104},
  {district:1,hero:0,ticks:133,door:true},
  {district:1,room:'mart',hero:0,ticks:206},
  {still:'store',district:1,ticks:116},
  {stage:0,hero:0,ticks:241},
  {still:'gear',district:1,ticks:125},
  {still:'fitting',district:1,ticks:153},
  {district:1,room:'smithy',hero:0,rank:2,level:17,ticks:154},
  {still:'roster',ticks:128},
  {district:2,room:'nursery',hero:0,rank:2,level:17,pet:6,ticks:165},
  {still:'pets',district:2,ticks:126},
  {still:'skills',district:2,ticks:122},
  {still:'map',district:2,ticks:129},
  {route:7,hero:1,rank:3,level:48,pet:3,ticks:266},
  {stage:13,hero:2,rank:2,level:17,pet:6,ticks:251},
  {stage:15,hero:1,rank:2,level:21,pet:11,ticks:248},
  {stage:29,hero:3,rank:3,level:38,pet:9,battle:true,ticks:314},
  {stage:44,hero:0,rank:4,level:60,pet:15,battle:true,ticks:352},
  {district:4,hero:0,rank:4,level:60,pet:15,ticks:179},
  {still:'title',ticks:118}
];
const frames=scenes.reduce((total,scene)=>total+scene.ticks,0);

function recordingProfile(I,scene) {
  const hero=scene.hero || 0;
  const profile=I.createProfile({name:I.HEROES[hero].name,hero,rpg:{seed:49171,lv:scene.level || 1}});
  if(scene.rank!==undefined) {
    for(let slot=0;slot<4;slot++) {
      const id=++profile.rpg.serial;
      profile.rpg.gear.push({id,slot,rank:scene.rank,area:0,job:hero,affix:3,locked:false});
      I.RPG.equip(profile.rpg,id,hero);
    }
  }
  if(scene.pet!==undefined) {
    I.RPG.capture(profile,scene.pet,2);
    profile.rpg.pet=scene.pet;
  }
  if(scene.room==='nursery') {
    for(const id of [0,2,5,8]) I.RPG.capture(profile,id,2);
  }
  return profile;
}

function checkScenes() {
  const I=globalThis.Isle;
  const {run}=require('../tests/journey.cjs');
  for(const scene of scenes.filter(s=>s.battle)) {
    const checks=[];
    for(const pages of [false,true]) {
      const profile=recordingProfile(I,scene);
      const g=new I.Voyage({profile,stage:scene.stage});
      g.huntPage=pages;
      const r=run(g);
      checks.push({pages,status:r.status,arena:g.arena,x:r.x,hp:r.hp,clearTicks:g.tick-g.arenaTime});
    }
    console.log(scene.stage+1,checks);
    if(!checks.some(c=>c.pages===!!scene.pages && c.status==='clear')) process.exitCode=1;
  }
}

async function setup({scenes,frames}) {
  const {Renderer,Sound,Input,createProfile}=window.Isle;
  await Promise.all(Object.values(Isle.art.images).map(img=>img.decode()));
  const prefs=createProfile().prefs;
  new Input(prefs);
  const canvas=document.querySelector('#world');
  const renderer=new Renderer(canvas,prefs);
  const ctx=new OfflineAudioContext(1,frames*800,48000);
  const Audio=window.AudioContext;
  window.AudioContext = function(){ return ctx; };
  const audio=new Sound(prefs,{recordings:false});
  audio.open();
  window.AudioContext=Audio;
  clearInterval(audio.timer);
  let frame=0, clip=0, age=0, g, tail=0, stop=0;
  audio.ac=new Proxy(ctx,{get(target,prop) {
    if(prop==='state') return 'running';
    if(prop==='currentTime') return frame/60;
    const v=target[prop];
    return typeof v==='function' ? v.bind(target) : v;
  }});
  function tick() {
    if(g.town) {
      const scene=scenes[clip],start=scene.room==='mart'?55:21;
      const moving=age>=start && age<scene.ticks-38;
      const input=scene.door ? {right:moving && g.x<438,up:moving && g.y>564} :
        scene.room==='nursery' ? {right:moving && age>60 && g.x<848,down:moving && g.y<582} :
        scene.room ? {left:moving && g.x>288,up:moving && age>start+62 && g.y>459} :
        {right:moving,up:age>=58 && age<91,down:age>=118 && age<145};
      g.step([input]);
      return;
    }
    if(g.status==='charm') g.takeCharm(g.level.charms.at(-1));
    if(g.status==='play') g.step([g.courier?window.postInput(g):window.collectInput(g)]);
  }
  function begin(scene) {
    age=tail=stop=0;
    const profile=window.recordingProfile(Isle,scene);
    if(scene.still && scene.district===undefined) {g=null;audio.scene('title');return;}
    if(scene.district!==undefined) {
      g=new Isle.Town(profile,scene.district);
      if(scene.room) g.enter(scene.room);
      else if(!scene.still) g.travel(scene.district,scene.door?223:384,scene.door?764:788);
      renderer.begin(g);
      audio.scene('town',g);
      if(scene.still) audio.play('click');
      return;
    }
    g=scene.route!==undefined?new Isle.Courier({profile,route:scene.route}):
      new Isle.Voyage({profile,stage:scene.stage});
    g.huntPage=!!scene.pages;
    if(scene.battle) {
      for(let i=0;i<6900 && !g.arena && g.status!=='defeat';i++) {
        tick(); if(!g.arena) g.events.length=0;
      }
      if(!g.arena) throw Error('Could not reach boss on stage '+scene.stage);
    }
    renderer.begin(g);
    audio.scene('play',g);
  }
  const stills={};
  window.loadStills=async pages=>{
    for(const [id,url] of Object.entries(pages)){
      const img=new Image();img.src=url;
      await img.decode();
      stills[id]=img;
    }
  };
  begin(scenes[0]);
  window.capture = () => {
    if (frame>=frames) throw Error('Capture timed out');
    const scene=scenes[clip];
    if(scene.still) {
      renderer.c.drawImage(stills[scene.still],0,0,1280,720);
    } else {
      if (!stop) {
        tick();
        const events=g.events?.splice(0) || [];
        if(!g.town) renderer.update(events);
        audio.events(events);
        if(events.some(e=>e.type==='impact' && e.crit)) stop=2;
      } else stop--;
      renderer.paint();
    }
    audio.schedule();
    age++;
    if (g?.open) tail++;
    if(g?.status==='defeat') throw Error('Unexpected defeat');
    const left = Math.min(scene.ticks-age,tail ? 46-tail : Infinity);
    const fade = Math.max(0,1-Math.min(age, left)/10);
    if(fade) {
      renderer.c.fillStyle='rgba(12,24,51,'+fade+')';
      renderer.c.fillRect(0,0,1280,720);
    }
    const jpeg=canvas.toDataURL('image/jpeg',.955).split(',')[1];
    frame++;
    if(left<=0) {
      if(++clip===scenes.length) return {jpeg,done:true};
      begin(scenes[clip]);
    }
    return {jpeg,done:false};
  };
  window.finish = async () => {
    const audio=await ctx.startRendering();
    const samples=audio.getChannelData(0).slice(0,Math.round(frame/60*48000));
    let sum=0,peak=0;
    for(let i=0;i<samples.length;i++){
      const gain=Math.min(1,(samples.length-i)/21000,i/5000);
      samples[i]*=gain;
      const v=samples[i];
      sum+=v*v; peak=Math.max(peak,Math.abs(v));
    }
    const raw=new Uint8Array(samples.buffer);
    const chunks=[];
    for(let i=0;i<raw.length;i+=0x6000) chunks.push(btoa(String.fromCharCode(...raw.subarray(i,i+0x6000))));
    return {data:chunks.join(''),peak,rms:Math.sqrt(sum/samples.length)};
  };
}

async function captureMenus(page) {
  const stills={};
  const snap=async id=>{
    await page.waitForTimeout(285);
    const png=await page.screenshot({type:'png',animations:'disabled'});
    stills[id]='data:image/png;base64,'+png.toString('base64');
  };
  const click=(id,val)=>page.locator('[data-action="'+id+'"]'+(val===undefined?'':'[data-value="'+val+'"]')).filter({visible:true}).last().click();
  const escape=()=>page.keyboard.press('Escape');
  const wait=s=>page.waitForSelector('main[data-state="'+s+'"]');
  const art=()=>page.evaluate(()=>Promise.all(Object.values(Isle.art.images).map(i=>i.decode())));
  await art();
  await snap('title');
  await click('village');await click('hero',0);
  await page.locator('#role-name').fill('洛风');await snap('create');
  await click('createRole');await wait('town');await page.keyboard.press('f');
  await wait('dialogue');await snap('mayor');await escape();
  await click('warp');await snap('warp');await click('building','mart');await wait('town');
  await page.mouse.click(236,302);await wait('stall');await snap('store');
  // Each progress sample belongs to its own demo character, only in this temporary context.
  await page.evaluate(()=>{
    const I=window.Isle,archive=new I.Archive(localStorage);
    const start=archive.active,p=archive.read(),r=p.rpg;
    p.coins=1670;r.lv=17;r.ore=68;r.seed=49171;
    for(let i=0;i<13;i++) p.records[i]={stars:3,bells:3,time:100};
    for(let i=0;i<15;i++) I.RPG.gearDrop(p,2,0);
    for(const item of r.gear.slice(0,4)) {
      item.area=0;item.rank=2;item.affix=3;
      I.RPG.equip(r,item.id,0);
    }
    I.RPG.equip(r,1,0);
    for(let id=0;id<10;id++) I.RPG.capture(p,id,id%5);
    r.pet=6;r.paths[0]=1;r.skills[0]=[4,4,3,1,2,1,1,0];
    archive.write(p);
    for(const h of [2,1]) {
      const extra=window.recordingProfile(I,{hero:h,rank:h===2?3:1,level:h===2?34:9});
      for(let i=0;i<(h===2?26:6);i++) extra.records[i].stars=3;
      archive.add(extra.name,h,extra);
    }
    archive.use(start);
  });
  await page.reload();await art();
  await click('village');await wait('town');
  await click('warp');await click('building','smithy');await wait('town');
  await click('folio',0);await click('inspect',1);await snap('gear');
  await click('fitting',1);await snap('fitting');
  await click('applyOutfit',1);await escape();
  await click('home');await click('roster');await snap('roster');await escape();
  await click('village');await wait('town');
  await click('folio',2);await snap('pets');
  await click('folio',3);await snap('skills');await escape();
  await click('map');await click('chapter',2);await snap('map');
  await page.reload();
  return stills;
}

async function record(page) {
  await page.goto(url);
  await page.evaluate('window.recordingProfile='+recordingProfile.toString());
  const stills=await captureMenus(page);
  await page.evaluate(['(() => {',decide.toString(),collect.toString(),sail.toString(),deliver.toString(),
    'window.collectInput=sail;window.postInput=deliver;','})()'].join('\n'));
  await page.evaluate('window.recordingProfile='+recordingProfile.toString());
  await page.evaluate(setup,{scenes,frames});
  await page.evaluate(stills=>window.loadStills(stills),stills);
  const ffmpeg=spawn('ffmpeg',['-y','-loglevel','error','-f','mjpeg','-framerate','60',
    '-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','fast',
    '-crf','19','-g','120','frames.mp4'],{cwd:out,windowsHide:true,stdio:['pipe','ignore','inherit']});
  const exit=once(ffmpeg,'close');
  try {
    for (let n=1;n<=frames;n++) {
      const {jpeg,done}=await page.evaluate(()=>window.capture());
      if(!ffmpeg.stdin.write(Buffer.from(jpeg,'base64'))) await once(ffmpeg.stdin,'drain');
      if(n%180===0 || done) console.log('Rendered',n,'frames');
      if(done) break;
    }
  } finally { ffmpeg.stdin.end(); }
  const [code] = await exit;
  if(code!==0) throw Error('Video encoder failed, exit '+code);
  const {data,peak,rms}=await page.evaluate(()=>window.finish());
  if(!(rms>.0001 && peak>0 && peak<=1)) throw Error('Audio out of range');
  console.log('Audio peak and RMS',peak,rms);
  fs.writeFileSync(path.join(out,'audio.f32'),Buffer.from(data,'base64'));
  const mux=spawn('ffmpeg',['-y','-loglevel','error','-i','frames.mp4','-f','f32le','-ar','48000','-ac','1',
    '-i','audio.f32','-c:v','copy','-c:a','aac','-b:a','160k','-af','loudnorm=I=-16:LRA=11:TP=-1.5','-ar','48000',
    '-shortest','-movflags','+faststart','../../风铃岛-实机演示.mp4'],{cwd:out,windowsHide:true,stdio:'inherit'});
  const [status]=await once(mux,'close');
  if(status!==0) throw Error('Mux failed, exit '+status);
}
(async()=>{
  if(process.argv.includes('--check')) return checkScenes();
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true});
  try { await record(await browser.newPage({viewport:{width:1280,height:720}})); }
  finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
