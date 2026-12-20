(() => {
  'use strict';
  const Isle = globalThis.Isle;
  const {Adventure,STAGES,MONSTERS} = Isle;
  const sequence = ['king','moth','dragon'];

  const stages=sequence.map(boss=>STAGES.findIndex(s=>s.boss===boss));
  class Trial extends Adventure {
    constructor({hero=0,difficulty=1,profile}={}) {
      // Fixed loadout keeps records comparable across different upgrade levels.
      super({hero:profile?.hero ?? hero,stage:stages[0],difficulty});
      this.profile=profile;
      this.trial = true;
      this.round = 0;
      this.interlude = 0;
      this.clock = 0;
      this.arena = this.reachedCamp = true;
      this.camera = this.arenaX;
      this.platforms = [this.platforms.filter(p=>p.base).at(-1)];
      this.items = [];
      this.springs = [];
      this.traps = [];
      this.startRound();
    }

    startRound() {
      const kind = sequence[this.round];
      this.level = {...STAGES[stages[this.round]], name:'首领连战', camp:-500, line:'第一战  ·  '+MONSTERS[kind].hint};
      const old = this.players[0];
      const p = this.player(old.hero,0,this.arenaX+194);
      p.hp = Math.min(p.maxHp,old.hp+25);
      p.energy = old.energy;
      this.players[0] = p;
      this.pet.x = p.x-85;
      this.pet.y = p.y-122;
      this.enemies = [];
      this.boss = this.spawn(kind,this.arenaX+913,this.endY,true);
      this.boss.maxHp = this.boss.hp = Math.ceil(this.boss.maxHp*1.4);
      this.boss.cd = 30;
      this.arenaTime = this.tick;
      this.combo = this.comboTime = 0;
      if (this.round>0) this.emit('arena',this.camera+640,180,{boss:kind});
    }

    step(keys) {
      if (this.status!=='play') return;
      if (this.interlude) {
        this.tick++;
        if (--this.interlude===0) {
          this.round++;
          this.startRound();
        }
        return;
      }
      this.clock++;
      super.step(keys);
      if (!this.open || this.status==='defeat') return;
      this.open = false;
      this.events = this.events.filter(e=>e.type!=='portal');
      if (this.round===sequence.length-1) {
        this.finishTime = this.clock;
        this.status = 'clear';
        return;
      }
      this.emit('round',this.camera+640,this.endY-110,{round:this.round});
      this.interlude = 70;
    }

    result() {
      return {...super.result(),reward:[80,160,240][this.difficulty],ticks:this.clock};
    }

    retry() {
      if (this.status!=='defeat') return;
      Object.assign(this,new Trial({hero:this.players[0].hero,difficulty:this.difficulty}));
    }
  }

  function stopwatch(ticks) {
    const cs = Math.round(ticks*100/60);
    const pad = n => String(n).padStart(2,'0');
    return pad(Math.floor(cs/6000))+':'+pad(Math.floor(cs/100)%60)+'.'+pad(cs%100);
  }
  Object.assign(Isle,{Trial,stopwatch});
})();
