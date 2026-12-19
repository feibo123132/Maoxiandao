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
    {still:'title',ticks:119},
    {district:0,hero:0,ticks:210},
    {still:'mayor',district:0,ticks:133},
    {district:1,hero:2,pet:0,ticks:178},
    {still:'store',district:1,ticks:104},
    {still:'pets',district:2,ticks:104},
    {still:'skills',district:2,ticks:105},
    {still:'gear',district:2,ticks:104},
    {route:7,hero:1,pet:3,ticks:295},
    {stage:0,hero:0,ticks:241},
    {stage:6,hero:2,level:10,pet:6,ticks:280},
    {stage:15,hero:1,level:17,pet:11,ticks:272},
    {stage:14,hero:3,level:17,pet:9,battle:true,ticks:292},
    {stage:23,hero:0,level:26,pet:15,battle:true,ticks:379},
    {district:4,hero:1,pet:1,ticks:175},
    {still:'title',ticks:111}
  ];

function recordingProfile(I,scene) {
  const hero=scene.hero || 0;
  const profile=I.createProfile({hero,rpg:{seed:49171,lv:scene.level || 1}});
  if(scene.pet!==undefined) {
    I.RPG.capture(profile,scene.pet,2);
    profile.rpg.pet=scene.pet;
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

async function setup(scenes) {
  const {Renderer,Sound,Input,createProfile}=window.Isle;
  await Promise.all(Object.values(Isle.art.images).map(img=>img.decode()));
  const prefs=createProfile().prefs;
  new Input(prefs);
  const canvas=document.querySelector('#world');
  const renderer=new Renderer(canvas,prefs);
  const ctx=new OfflineAudioContext(1,48000*60,48000);
  const Audio=window.AudioContext;
  window.AudioContext = function(){ return ctx; };
  const audio=new Sound(prefs);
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
      g.step([{right:age>=24 && age<Math.min(125,scenes[clip].ticks-30),jump:age===53}]);
      return;
    }
    if(g.status==='charm') g.takeCharm(g.level.charms.at(-1));
    if(g.status==='play') g.step([g.courier?window.postInput(g):window.collectInput(g)]);
  }
  function begin(scene) {
    age=tail=stop=0;
    const profile=window.recordingProfile(Isle,scene);
    if(scene.still==='title') {g=null;audio.scene('title');return;}
    if(scene.district!==undefined) {
      g=new Isle.Town(profile,scene.district);
      if(!scene.still) g.travel(scene.district,380);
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
    if (frame>=3500) throw Error('Capture timed out');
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
  // Prepare a midgame character only in the recording browser's temporary storage.
  await page.evaluate(()=>{
    const I=window.Isle, p=I.createProfile({hero:2,coins:1670,rpg:{lv:14,seed:49171,ore:68,visits:[true]}});
    for(let i=0;i<12;i++) p.records[i]={stars:3,bells:3,time:100};
    for(let i=0;i<15;i++) I.RPG.gearDrop(p,4,2,i===12?'legend':'foe');
    for(let id=0;id<10;id++) I.RPG.capture(p,id,id%5);
    p.rpg.pet=6;p.rpg.paths[2]=1;
    p.rpg.skills[2]=[3,4,3,1,2,0,1,0];
    localStorage.setItem(I.SAVE_KEY,I.serializeProfile(p));
  });
  await page.reload();
  await page.evaluate(()=>Promise.all(Object.values(Isle.art.images).map(i=>i.decode())));
  await snap('title');
  await click('village');await page.keyboard.press('f');
  await page.waitForSelector('.dialogue');await snap('mayor');await page.keyboard.press('Escape');
  await click('folio',2);await snap('pets');
  await click('folio',3);await snap('skills');
  await click('folio',0);await snap('gear');
  await page.keyboard.press('Escape');
  await click('warp');await click('teleport',1);
  await page.keyboard.press('f');await click('service','store');await snap('store');
  await page.reload();
  return stills;
}

async function record(page) {
  await page.goto(url);
  const stills=await captureMenus(page);
  await page.evaluate(['(() => {',decide.toString(),collect.toString(),sail.toString(),deliver.toString(),
    'window.collectInput=sail;window.postInput=deliver;','})()'].join('\n'));
  await page.evaluate('window.recordingProfile='+recordingProfile.toString());
  await page.evaluate(setup,scenes);
  await page.evaluate(stills=>window.loadStills(stills),stills);
  const ffmpeg=spawn('ffmpeg',['-y','-loglevel','error','-f','mjpeg','-framerate','60',
    '-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','fast',
    '-crf','19','-g','120','frames.mp4'],{cwd:out,windowsHide:true,stdio:['pipe','ignore','inherit']});
  const exit=once(ffmpeg,'close');
  try {
    for (let n=1;n<=3500;n++) {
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
