const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

const single = process.argv.includes('--single');
const file = single ? '风铃岛.html' : 'dist/index.html';

async function checkMusic(page) {
  const errors = [];
  page.on('pageerror', error=>errors.push(error.message));
  page.on('request', request=>{
    if (/^https?:/.test(request.url())) errors.push(request.url());
  });
  const click = action=>page.locator('[data-action="'+action+'"]:visible').last().click();
  const screen = mode=>page.waitForSelector('main[data-state="'+mode+'"]');
  async function playing(name) {
    await page.waitForFunction(expected=>{
      const track = window.musicTest?.sound.recording;
      return track?.name===expected && track.audio.duration>30 && track.audio.currentTime>.05 &&
        track.audio.volume>0 && !track.audio.paused;
    },name);
    const sourceOK = await page.evaluate(([embedded,expected])=>{
      const audio = window.musicTest.sound.recording.audio;
      return embedded ? audio.currentSrc.startsWith('data:audio/mpeg;base64,') :
        audio.currentSrc.endsWith('/assets/music/'+expected+'.mp3');
    },[single,name]);
    assert.ok(sourceOK,name+' uses the expected audio source');
  }
  await page.goto(pathToFileURL(path.resolve(__dirname,'..',file)).href);
  await page.evaluate(()=>{
    const {open,scene} = Isle.Sound.prototype;
    Isle.Sound.prototype.open = function() {
      window.musicTest ??= {sound:this,game:null};
      return open.call(this);
    };
    Isle.Sound.prototype.scene = function(mode, game) {
      window.musicTest = {sound:this,game};
      return scene.call(this,mode,game);
    };
  });
  await screen('title');
  await page.locator('#title').click({position:{x:30,y:30}});
  await screen('title');
  await playing('battle-08');
  await page.evaluate(()=>{window.titleAudio = window.musicTest.sound.recording.audio;});
  await click('roster');
  await screen('roster');
  assert.ok(await page.evaluate(()=>window.titleAudio===window.musicTest.sound.recording.audio));
  await page.keyboard.press('Escape');
  await screen('title');
  await click('village');
  await screen('create');
  assert.ok(await page.evaluate(()=>window.titleAudio===window.musicTest.sound.recording.audio));
  await page.locator('[data-action="hero"][data-value="0"]').click();
  await page.locator('#role-name').fill('试音旅人');
  await click('createRole');
  await screen('town');
  await playing('village-morning');
  await page.evaluate(()=>{window.musicTest.game.tick=(12*60-420)*30-1;});
  await playing('village-afternoon');
  await page.evaluate(()=>{window.musicTest.game.tick=(19*60-420)*30-1;});
  await playing('village-night');
  await click('map');
  await click('solo');
  await click('start');
  await screen('play');
  await playing('battle-01');
  const sameTrack = await page.evaluate(()=>{
    const {sound,game} = window.musicTest;
    const audio = sound.recording.audio;
    sound.scene('play',{level:game.level,arena:true});
    return sound.recording.audio===audio && audio.loop;
  });
  assert.ok(sameTrack,'the region track continues in the boss arena and loops');
  await page.evaluate(()=>{
    const audio = window.musicTest.sound.recording.audio;
    audio.currentTime = audio.duration-.2;
  });
  await page.waitForFunction(()=>{
    const audio = window.musicTest.sound.recording.audio;
    return audio.currentTime>.02 && audio.currentTime<1 && !audio.paused;
  });
  await page.keyboard.press('Escape');
  await screen('pause');
  await page.waitForFunction(()=>{
    const {sound} = window.musicTest;
    return Math.abs(sound.recording.audio.volume-sound.s.music*.0072*.38)<.005;
  });
  await click('settings');
  await screen('settings');
  await page.getByRole('slider',{name:'背景音乐'}).fill('25');
  await page.waitForFunction(()=>Math.abs(window.musicTest.sound.recording.audio.volume-.25*.72*.38)<.005);
  await click('mute');
  assert.ok(await page.evaluate(()=>window.musicTest.sound.recording.audio.paused));
  await click('mute');
  await playing('battle-01');

  // Load the other eight recordings using the actual player and region selector.
  for (let area=1;area<9;area++) {
    await page.evaluate(i=>window.musicTest.sound.scene('play',{level:{area:i}}),area);
    await playing('battle-'+String(area+1).padStart(2,'0'));
  }
  await page.evaluate(()=>window.musicTest.sound.suspend());
  assert.ok(await page.evaluate(()=>window.musicTest.sound.recording.audio.paused));
  await page.evaluate(()=>window.musicTest.sound.wake());
  await playing('battle-09');
  await page.evaluate(()=>window.musicTest.sound.scene('clear'));
  await page.waitForFunction(()=>!window.musicTest.sound.recording && !window.musicTest.sound.outgoing);
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser = await chromium.launch({channel:process.env.BROWSER || 'msedge',headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720}});
    page.setDefaultTimeout(12000);
    await checkMusic(page);
    console.log(file+' passed all twelve recordings, scene transitions, loop, volume and suspend.');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
