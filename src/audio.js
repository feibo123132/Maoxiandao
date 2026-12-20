(() => {
  'use strict';
  const embeddedSoundtrack = null;
  const villageTracks = ['village-morning', 'village-afternoon', 'village-night'];
  const fadeSeconds = .42;

  function musicForScene(mode, game) {
    if (['ending','clear','defeat'].includes(mode)) return null;
    if (!game || mode==='title') return 'battle-08';
    if (game.town) {
      const hour = Number(game.time.slice(0,2));
      return villageTracks[hour < 7 || hour >= 19 ? 2 : hour < 12 ? 0 : 1];
    }
    const area = game.level?.area;
    if (game.courier || !Number.isInteger(area) || area < 0 || area > 8) return null;
    return 'battle-'+String(area+1).padStart(2,'0');
  }

  const freq = n => 440 * 2 ** ((n-69)/12);
  // Diatonic degrees, one symbol per eighth note. Dots are rests.
  const songs = [
    {bpm:106,root:62,bass:[0,4,5,2,3,0,1,4],melody:[
      '4.21.24.','3..1..0.','2.4.657.','4...2.1.', '0.3.5.4.','2.1.0...', '1.23.543','1...4...'
    ]},
    {bpm:118,root:65,bass:[0,3,4,0,5,2,3,4],melody:[
      '2.4.7.6.', '5..4.21.', '1.34.643', '2..0.12.', '4.5.7.9.', '8.7.4.2.', '3.21.032', '1...4.3.'
    ]},
    {bpm:90,root:63,bass:[5,3,0,4,5,1,3,2],melody:[
      '7...4.2.', '3.0...1.', '2.4..7.6', '4.......', '5..4..2.', '1...3.5.', '7..5..3.', '4.....2.'
    ]},
    {bpm:124,root:60,bass:[0,3,5,4,3,2,1,4],melody:[
      '4..7..6.', '5.3.2.3.', '4..5.7.9', '8..6....', '7.5..3..', '4.2.4.7.', '5.3.2.1.', '4...6...'
    ]},
    {bpm:148,root:62,bass:[5,5,3,4,5,2,3,4],melody:[
      '5.5.7.25','4.2.1.2.', '3.5.7.5.', '6...421.', '5..5.7.9', '8.4.2.4.', '3.35.7.8','6...4...'
    ]},
    {bpm:72,root:62,bass:[0,4,5,3,0,2,3,4,5,2,3,0,1,5,3,4],melody:[
      '2...4.5.','4..2.1..','0...2...','...1.2..','4...7.6.','4...2.1.','0.....2.','1.......',
      '5...7.9.','8.7.4...','5.4.2...','...0.1..','3...2.1.','0...4...','..2.1...','0.......'
    ]},
    {bpm:65,root:65,bass:[5,3,0,4,2,5,1,4,3,2,5,0,3,1,4,0],melody:[
      '4...5...','2.1.0...','..2.4.7.','6.......','4...8...','7...5.4.','3...2...','1.......',
      '7...9.7.','4..2....','5.7.4...','2.......','..5.4.2.','1...3...','..4.1...','0.......'
    ]},
    {bpm:128,root:64,bass:[0,4,3,5,0,1,3,4],melody:[
      '0.24.5.7','6..4..21','3.30.2.5','4.27..54','2.41.7.9','8...6.54','3..531..','4...21..'
    ]},
    {bpm:134,root:61,bass:[5,4,3,2,5,0,1,4],melody:[
      '5.24.55.','4.14.46.','3.03.57.','6.432.1.','2.4.5.7.','9.72.45.','3.2.10.3','4..2.1..'
    ]}
  ];
  const notes = [0,2,4,5,7,9,11];
  const scales = n => notes[n%7]+12*Math.floor(n/7);
  const jingles = {
    level:[67,72,76,79,84], drop:[76,81,88], tech:[63,75,82], catch:[69,76,81,85,88],
    click:[76,83], coin:[88,93], bell:[76,83,88,92], ready:[71,78,83], chest:[67,71,74,79],
    clear:[67,71,74,79,78,81,86], defeat:[69,65,60,57], camp:[74,78,81,85],
    perfect:[77,84,89], heart:[81,88], shield:[88,81,86], portal:[79,81,83,86], ultimate:[62,69,74,78,81,86,90],
    arena:[47,45,42], bonus:[78,81,86], revive:[69,73,76,81], rage:[48,45,43,40], round:[72,76,79,84]
  };

  class Sound {
    constructor(settings,{recordings=true}={}) {
      this.s = settings;
      this.track = 0;
      this.mode = 'title';
      this.ac = null;
      this.blocked = false;
      this.lastFx = {};
      this.recordings = recordings;
      this.recording = null;
      this.outgoing = null;
    }

    open() {
      if (this.blocked) return;
      if (this.ac) { this.wake(); return; }
      try {
        const ctx = this.ac = new AudioContext();
        this.music = ctx.createGain();
        this.fx = ctx.createGain();
        const limiter = ctx.createDynamicsCompressor();
        this.music.connect(limiter);
        this.fx.connect(limiter);
        limiter.connect(ctx.destination);
        this.noise = ctx.createBuffer(1,Math.floor(ctx.sampleRate*.48),ctx.sampleRate);
        const samples = this.noise.getChannelData(0);
        for (let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
        this.nextBeat = ctx.currentTime+.09;
        this.beat = 0;
        this.volume();
        this.startRecording();
        this.timer = window.setInterval(()=>this.schedule(),60);
      } catch {
        this.blocked = true;
        this.ac = null;
      }
    }

    suspend() {
      this.recording?.audio.pause();
      if (this.outgoing) this.releaseOutgoing();
      if (this.ac?.state==='running') this.ac.suspend().catch(()=>{});
    }

    wake() {
      if (this.ac?.state==='suspended' && !document.hidden) this.ac.resume().catch(()=>{});
      this.startRecording(true);
    }

    get musicLevel() {
      const quiet = this.mode==='pause' || this.mode==='charm' || this.mode==='settings';
      return this.s.muted ? 0 : this.s.music/100*(quiet ? .38 : 1);
    }

    volume() {
      if (!this.ac) return;
      const t = this.ac.currentTime;
      const musicVolume = this.musicLevel;
      if (this.recording) {
        if (!musicVolume) this.recording.audio.pause();
        else this.startRecording();
      }
      this.mixRecordings(musicVolume*.72);
      const external = this.recording && !this.recording.audio.paused && this.recording.audio.readyState>=2;
      this.music.gain.setTargetAtTime(external || this.outgoing ? 0 : musicVolume*.65,t,.06);
      this.fx.gain.setTargetAtTime(this.s.muted ? 0 : this.s.effects*.008,t,.018);
    }

    releaseTrack(audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }

    releaseOutgoing() {
      this.releaseTrack(this.outgoing.audio);
      this.outgoing = null;
    }

    mixRecordings(volume) {
      const time = this.ac.currentTime;
      if (this.recording) {
        const fade = Math.min(1,Math.max(0,(time-this.recording.fadeInAt)/fadeSeconds));
        this.recording.audio.volume = volume*fade;
      }
      if (this.outgoing) {
        const left = 1-(time-this.outgoing.fadeOutAt)/fadeSeconds;
        if (left<=0 || !volume) this.releaseOutgoing();
        else this.outgoing.audio.volume = Math.min(volume*left,this.outgoing.initialVolume);
      }
    }

    startRecording(retry=false) {
      const track = this.recording;
      if (!track || track.failed || track.pending || !track.audio.paused ||
          (track.denied && !retry) ||
          this.s.muted || !this.s.music || !this.ac || document.hidden) return;
      track.pending = true;
      track.denied = false;
      track.audio.play().catch(error=>{
        track.denied = error.name==='NotAllowedError';
      }).finally(()=>{ track.pending = false; });
    }

    selectRecording(name) {
      if (name===(this.recording?.name ?? null)) return;
      if (this.outgoing) this.releaseOutgoing();
      const previous = this.recording?.audio;
      if (previous && this.ac && !previous.paused && previous.readyState>=2) {
        this.outgoing = {audio:previous, fadeOutAt:this.ac.currentTime, initialVolume:previous.volume};
      } else if (previous) {
        this.releaseTrack(previous);
      }
      this.recording = null;
      if (!name) return;

      const audio = new Audio();
      const track = {name,audio,fadeInAt:Infinity,pending:false,failed:false};
      this.recording = track;
      audio.preload = 'none';
      audio.loop = true;
      audio.volume = 0;
      audio.addEventListener('playing',()=>{
        if (this.recording!==track) return;
        track.fadeInAt = this.ac.currentTime;
        this.volume();
      });
      audio.addEventListener('error',()=>{
        track.failed = true;
        if (this.recording===track) this.volume();
      });
      audio.src = embeddedSoundtrack?.[name] || 'assets/music/'+name+'.mp3';
    }

    scene(mode,g) {
      this.mode = mode;
      let n = 0;
      if (g && !['title','ending','clear','defeat'].includes(mode)) {
        if(g.town) n=g.district>2 ? 6 : 5;
        else n=g.arena&&!g.open ? 4 : [1,2,3,7,2,8,7,1,8][g.level.area];
      }
      if (n!==this.track) {
        this.track=n;
        this.beat=0;
        if (this.ac) this.nextBeat=this.ac.currentTime+.16;
      }
      if (this.recordings) this.selectRecording(musicForScene(mode,g));
      this.volume();
      if (mode==='clear'||mode==='defeat') {
        this.play(mode);
        if (this.ac) this.nextBeat=this.ac.currentTime+1.48;
      }
    }

    tone(hz,duration,gain,shape='sine',at=0,end=hz,music=false,attack=.006) {
      const ctx=this.ac;
      const t=ctx.currentTime+at;
      const osc=ctx.createOscillator(), envelope=ctx.createGain();
      osc.type=shape;
      osc.frequency.setValueAtTime(hz,t);
      if (end!==hz) osc.frequency.exponentialRampToValueAtTime(end,t+duration);
      envelope.gain.setValueAtTime(.0001,t);
      envelope.gain.exponentialRampToValueAtTime(gain,t+attack);
      envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(envelope).connect(music?this.music:this.fx);
      osc.start(t); osc.stop(t+duration+.02);
    }

    hiss(hz,duration,gain,at=0,music=false) {
      const ctx=this.ac,t=ctx.currentTime+at;
      const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), env=ctx.createGain();
      src.buffer=this.noise;
      filter.type='bandpass';
      filter.frequency.setValueAtTime(hz,t);
      filter.frequency.exponentialRampToValueAtTime(hz*.34,t+duration);
      env.gain.setValueAtTime(.0001,t);
      env.gain.exponentialRampToValueAtTime(gain,t+.012);
      env.gain.exponentialRampToValueAtTime(.0001,t+duration);
      src.connect(filter).connect(env).connect(music?this.music:this.fx);
      src.start(t); src.stop(t+duration);
    }

    schedule() {
      const ac=this.ac;
      if (!ac || ac.state!=='running') return;
      if (this.recording || this.outgoing) {
        const hasOutgoing = !!this.outgoing;
        this.mixRecordings(this.musicLevel*.72);
        if (hasOutgoing && !this.outgoing) this.volume();
        const audio = this.recording?.audio;
        if (this.outgoing || audio && !audio.paused && audio.readyState>=2) {
          this.nextBeat=ac.currentTime+.08;
          return;
        }
      }
      const song=songs[this.track], dt=30/song.bpm;
      if (this.nextBeat<ac.currentTime-.1) this.nextBeat=ac.currentTime+.02;
      while (this.nextBeat<ac.currentTime+.24) {
        const index=this.beat++%(song.melody.length*8), bar=index>>3, i=index%8;
        const delay=Math.max(0,this.nextBeat-ac.currentTime);
        this.nextBeat+=dt;
        if (this.s.muted || !this.s.music) continue;
        const chord=song.bass[bar];
        const symbol=song.melody[bar][i];
        const note=(degree,octave,len,vol,type='sine',off=0) => {
          const hz=freq(song.root+scales(degree)+octave*12);
          this.tone(hz,len,vol,type,delay+off,hz,true,.013);
        };
        if (this.track===5 || this.track===6) {
          if(i===0) {
            for(const d of [0,2,4,8]) {
              const hz=freq(song.root+scales(chord+d)-24);
              this.tone(hz,dt*11,d===0 ? .098 : .056,'sine',delay,hz,true,dt*1.4);
            }
          }
          if(i%2===0) note(chord+[0,4,7,9][i/2],-1,dt*4,.052);
          if (symbol!=='.') {
            const n=Number(symbol);
            note(n,0,dt*5.7,.121);
            note(n,1,dt*3,.035,'sine',.011);
            note(n,0,dt*3.2,.024,'sine',dt*1.5);
            if(i===0 && bar%3===0) note(n,2,dt*3,.012);
          }
          continue;
        }
        if (symbol!=='.') {
          const n=Number(symbol);
          note(n,0,dt*3.25,.144,this.track===4?'triangle':'sine');
          note(n,1,dt*1.55,.032,'sine',.005);
          note(n,0,dt*1.9,.034,'sine',dt*.76);
        }
        if (i===0||i===4) note(chord+(i?4:0),-2,dt*4,.16,'triangle');
        const arpeggio = [0,4,2,4,7,4,2,4][i];
        if (this.track!==2||i%2) note(chord+arpeggio,-1,dt*2.3,.068,'triangle');
        if (this.track!==2) {
          if (i%4===0) this.tone(130,.15,.132,'sine',delay,47,true);
          if (i%4===2) this.hiss(2600,.13,.073,delay,true);
          if (i%2) this.hiss(7800,.067,.047,delay,true);
        }
      }
    }

    play(type) {
      if (!this.ac || this.s.muted || !this.s.effects) return;
      const t=this.ac.currentTime;
      if (this.lastFx[type] && t-this.lastFx[type]<.05) return;
      this.lastFx[type]=t;
      if (jingles[type]) {
        const short = type==='click'||type==='coin';
        const gap = short ? .044 : type==='clear' ? .125 : .088;
        jingles[type].forEach((n,i)=>{
          this.tone(freq(n),short ? .13 : .51,short ? .086 : .147,'sine',i*gap);
          if (!short) this.tone(freq(n+12),.24,.057,'sine',i*gap);
        });
        return;
      }
      switch(type) {
        case 'jump': this.tone(243,.21,.115,'sine',0,697); break;
        case 'double': case 'spring':
          this.tone(370,.26,.14,'sine',0,1120); this.tone(659,.28,.06,'sine',.07,1330); break;
        case 'dash': case 'rush': case 'slash':
          this.hiss(2900,.21,.29); this.tone(350,.14,.059,'triangle',0,75); break;
        case 'spin': case 'skill':
          this.hiss(2300,.33,.27); this.tone(177,.35,.118,'triangle',0,817); break;
        case 'bow': case 'shoot':
          this.tone(1050,.108,.086,'triangle',0,387); this.hiss(4300,.14,.176); break;
        case 'impact':
          this.tone(197,.167,.25,'triangle',0,53); this.hiss(1470,.117,.43); break;
        case 'hurt':
          this.tone(213,.26,.164,'sawtooth',0,64); this.hiss(1310,.195,.315); break;
        case 'bolt': case 'quake': case 'slam': case 'starfall':
          this.tone(120,.41,.27,'sine',0,36); this.hiss(2300,.38,.47); break;
      }
    }

    events(events) {
      for (const e of events) if (e.type !== 'defeat') this.play(e.type);
    }
  }
  globalThis.Isle.Sound=Sound;
})();
