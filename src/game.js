(() => {
  'use strict';
  const Isle = globalThis.Isle;
  const {HEROES, MONSTERS, STAGES, DIFFICULTIES, CHARMS} = Isle;
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  const approach = (n,dest,rate) => n+clamp(dest-n,-rate,rate);

  // Physics uses feet as the origin and runs at exactly 60 updates per second.
  class Adventure {
    constructor({stage = 0, hero = 0, difficulty = 1, upgrades = {}, seed = 123} = {}) {
      this.stage = stage;
      this.level = STAGES[stage];
      this.difficulty = difficulty;
      this.rule = DIFFICULTIES[difficulty];
      this.upgrades = {power:0, life:0, spirit:0, ...upgrades};
      this.seed = seed + stage;
      this.tick = 0;
      this.status = 'play';
      this.events = [];
      this.camera = 0;
      this.damageTaken = 0;
      this.downs = 0;
      this.kills = 0;
      this.bells = 0;
      this.coins = 0;
      this.combo = 0;
      this.bestCombo = 0;
      this.comboTime = 0;
      this.enemies = [];
      this.shots = [];
      this.zones = [];
      this.items = [];
      this.charm = null;
      this.reachedCamp = false;
      this.arena = false;
      this.open = false;
      this.endWait = 0;
      this.finishTime = 0;
      this.lastKeys = [];
      this.platforms = [...this.level.ground, ...this.level.shelves].map(([x,y,w],i) =>
        ({x,y,w,base:i < this.level.ground.length}));
      const last = this.level.ground.at(-1);
      this.width = last[0] + last[2];
      this.endY = last[1];
      this.gate = this.width - 147;
      this.arenaX = this.width - 1280;
      this.players = [this.player(hero, 0, 165)];
      this.pet = {x:96, y:this.players[0].y - 135, dir:1, cd:50, happy:0};
      this.springs = this.level.springs.map(x => ({x, y:this.floor(x).y, cd:0}));
      this.traps = (this.level.hazards || []).map((x,i) => ({x,y:this.floor(x).y,cd:125+i*37%130}));
      for (const spec of this.level.enemies) this.spawn(...spec);
      this.placeItems();
    }

    random() {
      this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
      return this.seed/4294967296;
    }

    emit(type, x, y, data = {}) {
      if (this.events.length < 250) this.events.push({type,x,y,...data});
    }

    // Use the nearest piece of ground for fliers hovering over a gap.
    floor(x) {
      let closest, distance = Infinity;
      for (const p of this.platforms) {
        if (!p.base) continue;
        const d = Math.max(0, p.x - x, x - p.x - p.w);
        if (d < distance) { closest = p; distance = d; }
      }
      return closest;
    }

    player(hero, index, x) {
      const def = HEROES[hero];
      const ground = this.floor(x);
      const hp = def.hp + this.upgrades.life * 15;
      const mp = hero===2 ? 128 : 90;
      return {
        hero, def, index, x, y:ground.y, vx:0, vy:0, dir:1, hp, maxHp:hp,
        ground, safeX:x, safeY:ground.y, coyote:6, jumps:2, jumpBuffer:0, bounce:0,
        action:'', actionTime:0, attack:0, attackRemainder:0, chain:0, chainTime:0, dash:0, dashCD:0,
        skill:0, skillCD:0, ult:0, energy:0, hit:0, inv:0, ticks:0, knock:0,
        mp,maxMp:mp,techCD:0,potionCD:0,fury:0,path:0,echo:false,
        plunge:false, ward:false, power:1 + this.upgrades.power*.08, stride:0
      };
    }

    spawn(kind, x, y, sentry = false) {
      const def = MONSTERS[kind];
      const platform = y ? this.platforms.find(p => p.y === y && x >= p.x && x <= p.x+p.w) : this.floor(x);
      const scale = def.boss
        ? (this.bossScale || 1) * this.rule.bossHealth
        : (1 + this.stage*(Isle.REGIONS ? .062 : .075)) * this.rule.mobHealth;
      const hp = Math.round(def.hp * scale);
      const anchorY = platform.y - (def.flying ? (def.boss ? 65 :
        ['bee','drone','snowlet','crane'].includes(def.family || kind) ? 114 : 60) : 0);
      if (!def.flying) x=clamp(x,platform.x+30,platform.x+platform.w-30);
      const e = {
        kind, def, x, y:anchorY, home:x, anchorY, ground:platform, dir:-1, hp, maxHp:hp,
        power:Math.round(def.damage * this.rule.damage*(def.boss && !this.bossScale ? 1 : 1+this.level.area*.066+(this.level.part || 0)*.015)),
        state:'idle', timer:0, sentry, mode:0,
        cd:24+Math.floor(this.random()*40), vx:0, vy:0, hit:0, cold:0, burn:0, stagger:0,
        originX:x, originY:anchorY, targetX:0, targetY:0, used:false, touched:new Set(), phase:0, walking:false, stride:0
      };
      this.enemies.push(e);
      return e;
    }

    placeItems() {
      const add = (kind, x, y) => this.items.push({kind,x,y,taken:false});
      for (const [x,y] of this.level.bells) add('bell',x,y);
      for (const [x,y] of this.level.chests) add('chest',x,y);
      const coin = (x,y) => {
        if (!this.items.some(o => Math.abs(o.x-x)<50 && Math.abs(o.y-y)<58)) add('coin', x, y);
      };
      for (const p of this.platforms) {
        if (!p.base) {
          for (let x = p.x+55; x < p.x+p.w-30; x+=60) coin(x,p.y-55);
        } else {
          for (let x = Math.max(365,p.x+100); x < Math.min(this.arenaX+20,p.x+p.w-44); x += 470) {
            for (let i=0; i<4 && x+i*54 < p.x+p.w-55; i++) coin(x+i*54,p.y-53);
          }
        }
      }
      this.level.ground.slice(1).forEach(([start,y],i) => {
        const [x,prev,w] = this.level.ground[i];
        for (let j=0; j<=4; j++) {
          const t = j/4;
          coin(x+w-32+(start-x-w+64)*t, prev+(y-prev)*t-68-83*Math.sin(t*Math.PI));
        }
      });
    }

    get alive() { return this.players.filter(p => p.hp > 0); }

    nearest(x,y, list = this.alive) {
      let best = null, min = Infinity;
      for (const c of list) {
        const d = Math.hypot(c.x-x,c.y-y);
        if (c.hp > 0 && d < min) { best = c; min = d; }
      }
      return best;
    }

    takeCharm(id) {
      if (this.status !== 'charm' || !this.level.charms.includes(id)) return false;
      this.charm = id;
      this.status = 'play';
      this.emit('bonus',this.level.camp,this.floor(this.level.camp).y-162,{text:CHARMS[id].name});
      if (id === 'guard') for (const p of this.alive) this.heal(p,40);
      return true;
    }

    heal(p, amount) {
      const value = Math.min(amount,p.maxHp-p.hp);
      if (value <= 0 || !p.hp) return;
      p.hp += value;
      this.emit('text',p.x,p.y-105,{text:'+'+value,color:'#95ffae'});
    }

    charge(p, energy) {
      if (p.ult || p.energy >= 100) return;
      p.energy = Math.min(100, p.energy+energy*(1+.15*this.upgrades.spirit+(this.stats?.spirit || 0)/100));
      if (p.energy >= 100) this.emit('ready',p.x,p.y-114,{index:p.index});
    }

    step(keys = []) {
      if (this.status !== 'play') return;
      this.tick++;
      if (this.comboTime && --this.comboTime === 0) this.combo = 0;
      for (const s of this.springs) if (s.cd) s.cd--;
      for (const p of this.players) {
        if (p.hp > 0) this.control(p, keys[p.index] || {}, this.lastKeys[p.index] || {});
      }
      this.lastKeys = keys.map(k => ({...k}));
      this.trackCamera();
      if (!this.alive.length) { this.status = 'defeat'; return; }
      this.explore();
      if (this.status !== 'play') return;
      this.movePet();
      for (const e of this.enemies) {
        if (!e.hp || e.x > this.camera + 1530 || e.x < this.camera - 340) continue;
        Isle.think(this,e);
      }
      this.moveShots();
      this.dangers();
      this.enemies = this.enemies.filter(e => e.hp > 0);
      if (this.arena && !this.open && !this.enemies.some(e => e.sentry)) {
        this.open = true;
        this.endWait = 48;
        this.shots.length = 0;
        this.zones.length = 0;
        if(!this.giant) this.emit('portal',this.gate,this.endY-90,{boss:!!this.boss});
      }
      if (this.endWait > 0) this.endWait--;
      if (!this.alive.length) this.status = 'defeat';
      else if (this.open && !this.endWait && (this.giant || this.alive.some(p => p.x > this.gate-42 && Math.abs(p.y-this.endY)<137))) {
        this.finishTime = this.tick;
        this.status = 'clear';
      }
    }

    control(p, keys, prev) {
      for (const k of ['inv','hit','knock','dashCD','skillCD','techCD','potionCD','fury','attack','chainTime','actionTime','jumpBuffer','bounce']) {
        if (p[k] > 0) p[k]--;
      }
      if (this.tick%30===0) p.mp=Math.min(p.maxMp,p.mp+1);
      if ((keys.skill && !prev.skill && !p.skillCD && p.mp<24) || (keys.tech && !prev.tech && !p.techCD && p.mp<18)) {
        this.emit('text',p.x,p.y-117,{text:'魔力不足',color:'#a6eaff'});
      }
      if (!p.chainTime) p.chain = 0;
      if (!p.actionTime) p.action = '';
      const dx = Number(!!keys.right) - Number(!!keys.left);
      if (keys.jump && !prev.jump) p.jumpBuffer = 8;
      if (p.ground) { p.coyote = 7; p.jumps = 2; }
      else if (p.coyote) p.coyote--;
      else p.jumps = Math.min(1,p.jumps);

      if (!p.knock && !p.ult && !p.dash && !p.plunge) {
        if (dx) p.dir = dx;
        if (keys.ult && !prev.ult && p.energy >= 100) {
          p.ult = 56;
          p.energy = p.skill = p.attack = p.actionTime = 0;
          p.inv = 78;
          this.emit('ultimate',p.x,p.y-68,{hero:p.hero,index:p.index});
          this.pet.happy = 65;
          this.heal(p,18);
        } else if (keys.dash && !prev.dash && !p.dashCD) {
          p.dash = 10; p.dashCD = Math.round((this.charm === 'swift' ? 25 : 52)*(1-(this.stats?.dash || 0)/100));
          if (p.hero===1 && p.path===2) p.echo=true;
          p.inv = Math.max(p.inv,18); p.attack = p.skill = p.actionTime = p.bounce = 0;
          p.vy = 0; p.dashed = new Set();
          this.emit('dash',p.x,p.y-44,{dir:p.dir});
        } else if (keys.skill && !prev.skill && !p.skillCD && p.mp>=24) {
          p.mp-=24;
          p.skill = 32;
          p.skillCD = Math.round((this.charm === 'frost' ? 168 : 240)*(1-(this.stats?.cool || 0)/100));
          if (p.hero===1) p.volley = {x:p.x, dir:p.dir};
          p.attack = p.actionTime = 0; p.inv = Math.max(p.inv,26);
          this.emit('skill',p.x,p.y-60,{hero:p.hero,dir:p.dir});
        } else if (keys.tech && !prev.tech && !p.skill && !p.techCD && p.mp>=18) {
          this.technique(p);
        } else if (!p.skill && keys.down && keys.attack && !p.ground && p.y < this.floor(p.x).y-26) {
          p.plunge = true; p.vy = 19; p.bounce = 0;
        } else if (!p.skill && !p.attack && keys.attack) {
          this.startAttack(p,dx);
        }
        if (p.jumpBuffer && p.jumps && !p.dash && !p.ult && !p.plunge) {
          if (keys.down && p.ground && !p.ground.base) {
            p.y += 7; p.vy = 4; p.jumps = 1;
          } else {
            const air = p.jumps === 1;
            p.vy = air ? -12.8 : -13.6;
            p.jumps--;
            this.emit(air?'double':'jump',p.x,p.y);
          }
          p.jumpBuffer = p.coyote = p.bounce = 0;
          p.ground = null;
        }
      }
      if (p.dash) {
        p.dash--;
        p.vx = 16*p.dir;
        if (p.dash%2 === 0) this.emit('trail',p.x,p.y,{hero:p.hero,dir:p.dir});
        if (this.charm === 'swift') {
          for (const e of this.enemies) {
            if (e.hp && !p.dashed.has(e) && Math.abs(p.x-e.x)<e.def.w/2+40 && Math.abs(p.y-48-e.y+e.def.h/2)<e.def.h/2+35) {
              p.dashed.add(e);
              this.hurtEnemy(e,p,34);
            }
          }
        }
      } else if (p.ult) {
        p.vx *= .6;
        p.vy = 0;
        if ([43,33,23,13].includes(p.ult)) {
          for (const e of this.enemies) {
            if (!e.hp || Math.abs(e.x-p.x)>675 || e.x<this.camera-50 || e.x>this.camera+1330) continue;
            this.hurtEnemy(e,p,52,'ult');
            this.emit('starfall',e.x,e.y-e.def.h*.35);
          }
        }
        p.ult--;
      } else if (!p.knock) {
        const speed = (p.hero ? 5.95 : 5.65) * (p.attack && p.ground ? .72 : 1);
        const ice = this.level.mode==='ice' && p.ground;
        p.vx = approach(p.vx, dx*speed, ice ? (dx ? .55 : .083) : dx ? 1.45 : p.ground ? 1.9 : .82);
      }
      if (p.skill) this.cast(p);
      if (p.action === 'attack' && p.actionTime === p.strike) this.strike(p);
      p.stride += Math.abs(p.vx)*.034;
      const oldY = p.y;
      const left = this.arena ? this.arenaX+26 : 26;
      p.x = clamp(p.x+p.vx,left,this.width-25);
      if (!p.dash && !p.ult && !p.plunge) {
        if (!keys.jump && !p.bounce && p.vy < -8.4) p.vy += .72;
        const afloat=this.water && p.y>this.water;
        p.vy = Math.min(afloat ? 6 : 17,p.vy+(afloat ? .34 : this.level.mode==='float' ? .39 : .55));
      }
      p.y += p.vy;
      if (p.y < 98) { p.y = 98; p.vy = Math.max(0,p.vy); }
      let floor = null;
      if (p.vy >= 0) {
        for (const plat of this.platforms) {
          if (p.x > plat.x-12 && p.x < plat.x+plat.w+12 && oldY <= plat.y+.5 && p.y >= plat.y &&
              (!floor || plat.y < floor.y)) floor = plat;
        }
      }
      if (floor) {
        if (!p.ground && p.vy > 7) this.emit('land',p.x,floor.y);
        p.y = floor.y; p.vy = 0; p.bounce = 0;
        if (p.x > floor.x+34 && p.x < floor.x+floor.w-34) {
          p.safeX = p.x; p.safeY = p.y;
        }
        if (p.plunge) {
          p.plunge = false;
          p.inv = Math.max(p.inv,15);
          this.emit('slam',p.x,p.y,{hero:p.hero});
          this.blast(p,p.x,p.y-46,161,113,53);
        }
      }
      p.ground = floor;
      for (const s of this.springs) {
        if (!p.dash && p.vy >= 0 && Math.abs(s.x-p.x) < 41 && p.y >= s.y-38 && oldY <= s.y+.5) {
          p.y = s.y-37; p.vy = -18; p.ground = null; p.bounce = 35;
          p.jumps = 1; p.plunge = false; s.cd = 18;
          this.emit('spring',p.x,p.y);
        }
      }
      if (p.y > 790) {
        p.x = p.safeX; p.y = p.safeY-4; p.vy = p.vx = p.bounce = p.dash = p.inv = 0;
        p.plunge = false;
        this.hurtPlayer(p,Math.ceil(14*this.rule.damage),0,true);
        p.inv = 90;
      }
    }

    startAttack(p,dx) {
      if ((p.hero===0 || p.hero===3) && !dx) {
        const e = this.nearest(p.x,p.y,this.enemies);
        if (e && Math.abs(e.x-p.x)<148) p.dir = Math.sign(e.x-p.x) || p.dir;
      }
      p.chain = p.chain % 3 + 1;
      p.chainTime = 40;
      p.action = 'attack';
      const speed=1+(this.stats?.attackSpeed || 0)/100;
      const duration=[p.chain === 3 ? 21 : 15,17,22,p.chain===3 ? 26 : 14][p.hero];
      const windup=[3,6,7,p.chain===3 ? 7 : 4][p.hero];
      // Carry the fractional tick so even small attack-speed bonuses affect repeated attacks.
      const ticks=duration/speed+p.attackRemainder;
      p.attack = p.actionTime = p.duration = Math.round(ticks);
      p.attackRemainder=ticks-p.duration;
      p.strike = p.duration-Math.max(1,Math.round(windup/speed));
    }

    shot(p,type,speed,vy,damage,time,size,pierce=false) {
      const shot={type,owner:p,x:p.x+p.dir*22,y:p.y-54,vx:speed*p.dir,vy,
        damage,time,size,pierce,victims:new Set()};
      this.shots.push(shot);
      return shot;
    }

    technique(p) {
      p.mp-=18; p.techCD=140;
      p.attack=p.actionTime=p.duration=15;
      p.action='tech'; p.inv=Math.max(8,p.inv);
      if (p.hero===0) this.shot(p,'blade',13,0,69,32,41,true);
      if (p.hero===1) this.shot(p,'lance',22,0,84,22,24,true);
      if (p.hero===2) {
        const x=p.x+p.dir*224, y=this.floor(x).y;
        this.emit('starfall',x,y);
        this.blast(p,x,y-135,135,175,94,'meteor');
        if (p.path===2) for (const off of [-128,128]) {
          const s=this.shot(p,'meteor',0,19,36,32,29,true);
          s.x=x+off; s.y=y-536;
        }
      }
      if (p.hero===3) {
        p.ground=null; p.vy=-11; p.bounce=14;
        this.blast(p,p.x+p.dir*67,p.y-110,128,146,97,'uppercut');
        this.emit('fist',p.x+p.dir*64,p.y-119,{dir:p.dir,up:true});
        if (p.path===2) { p.jumps=Math.max(p.jumps,1); this.heal(p,12); }
      }
      this.emit('tech',p.x,p.y-72,{hero:p.hero});
    }

    strike(p) {
      const heavy = p.chain === 3;
      if (p.hero===1) {
        this.shot(p,'arrow',heavy ? 19 : 16,0,heavy ? 39 : 25,heavy ? 20 : 24,heavy ? 18 : 10,heavy);
        if (p.path===1 && heavy) {
          for (const vy of [-6,6]) this.shot(p,'arrow',16,vy,23,22,11);
        } else if (p.echo) {
          for (const off of [-19,19]) this.shot(p,'arrow',15,0,16,24,10).y+=off;
          p.echo=false;
        }
        this.emit('bow',p.x,p.y-58,{heavy});
      } else if (p.hero===2) {
        this.shot(p,heavy?'nova':'ice',11,0,heavy ? 48 : 34,30,heavy ? 28 : 19);
        this.emit('bow',p.x,p.y-58,{heavy});
      } else if (p.hero===3) {
        this.emit('fist',p.x+p.dir*74,p.y-58,{dir:p.dir,up:heavy});
        this.blast(p,p.x+p.dir*40,p.y-54,heavy ? 73 : 53,69,heavy ? 36 : 22,'punch');
      } else {
        const radius = heavy ? 172 : 139;
        this.emit('slash',p.x,p.y-55,{dir:p.dir,chain:p.chain,radius});
        this.blast(p,p.x+p.dir*(radius/2-9),p.y-61,radius/2+13,74,heavy ? 49 : 29,'melee');
        if (heavy && p.path===1) this.shot(p,'wind',12,0,32,23,28,true);
      }
    }

    cast(p) {
      if (p.hero===1 && p.skill%5 === 1) {
        const index = (31-p.skill)/5;
        const {x,dir} = p.volley;
        const landing = x+dir*(50+index*60);
        this.shots.push({
          type:'star',owner:p,x:landing-dir*119,y:this.floor(landing).y-494,vx:dir*7,vy:26,
          damage:25,pierce:true,size:25,time:20,victims:new Set()
        });
        this.emit('bow',p.x,p.y-50,{heavy:true});
      } else if (p.hero===2 && p.skill%10===0) {
        this.emit('frozen',p.x,p.y-62);
        this.blast(p,p.x,p.y-73,278,185,43,'frost');
      } else if (p.hero===3 && p.skill%5===0) {
        this.emit('fist',p.x+p.dir*106,p.y-36-p.skill*2,{dir:p.dir});
        this.blast(p,p.x+p.dir*68,p.y-68,108,95,24,'flurry');
      } else if (!p.hero && p.skill%8 === 0) {
        this.emit('spin',p.x,p.y-52,{dir:p.skill%16 === 0 ? -1 : 1});
        this.blast(p,p.x,p.y-60,212,134,37,'spin');
      }
      p.skill--;
      if (!p.skill && p.hero===0 && p.path===2) p.guard=true;
    }

    blast(p,x,y,rx,ry,amount,kind = 'blast') {
      for (const e of this.enemies) {
        if (e.hp && Math.abs(e.x-x)<rx+e.def.w*.45 && Math.abs(e.y-e.def.h*.5-y)<ry+e.def.h*.45) {
          this.hurtEnemy(e,p,amount,kind);
        }
      }
    }

    hurtEnemy(e,p,amount,kind = 'normal') {
      if (!e.hp) return;
      const direct = !['fire','lightning','pet'].includes(kind);
      const basic=['melee','arrow','ice','nova','punch','wind'].includes(kind);
      const skill=['spin','star','frost','flurry'].includes(kind);
      const tech=['blade','lance','meteor','uppercut'].includes(kind);
      const s=this.stats;
      if(e.opening) amount*=1.4;
      if(e.kind==='shell' && e.state==='warn' && e.move==='surf' && (p.x-e.x)*e.dir>0) amount*=.38;
      if(e.move==='parry' && e.state==='warn' && direct) {
        if((p.x-e.x)*e.dir>=0) {
          amount*=.2;
          if(!e.counter) this.emit('bonus',e.x,e.y-e.def.h,{text:'架势 · 即将反击'});
          e.counter=true;
        } else {
          e.counter=false;
          e.state='rest'; e.timer=e.duration=76; e.originY=e.y; e.cd=25;
          e.opening=true;
          this.emit('bonus',e.x,e.y-e.def.h,{text:'绕背破招 · 伤害 +40%'});
          amount*=1.4;
        }
      }
      const extra=s ? s.crit+(basic ? s.basicCrit : 0) : 0;
      const crit = direct && this.random() < (this.charm==='luck' ? .35 : .09)+extra/100;
      if (basic) p.mp=Math.min(p.maxMp,p.mp+(p.hero===3 ? 4 : 3));
      if (s) {
        const bonus=basic ? s.basic+7*s.skill[0] : skill ? s.skillDmg+9*s.skill[1] : tech ? s.art+10*s.skill[2] : 0;
        amount*=1+(bonus+(e.def.boss ? s.boss : 0))/100;
      }
      if(p.hero===2 && p.path===1 && e.cold) amount*=1.25;
      if (kind==='frost') e.cold=p.path===1 ? 225 : 117;
      const damage = Math.ceil(amount*p.power*(p.fury ? 1.3 : 1)*(crit ? 1.65+(s?.critDmg || 0)/100 : 1));
      e.hp = Math.max(0,e.hp-damage);
      if (kind !== 'fire') {
        e.hit = 6;
        this.emit('impact',e.x,e.y-e.def.h*.5,{crit,boss:e.def.boss});
      }
      this.emit('text',e.x+(this.random()-.5)*27,e.y-e.def.h*.78,{
        text:String(damage), crit, color:crit ? '#ffe437' : kind === 'fire' ? '#ffa63d' : '#fffde9'
      });
      if (direct) {
        this.combo++;
        this.comboTime = 110;
        this.bestCombo = Math.max(this.bestCombo,this.combo);
        if (!e.def.boss && (kind === 'spin' || kind === 'melee' && p.chain === 3)) {
          e.stagger = 9;
          if (!e.def.flying) e.x = clamp(e.x+p.dir*23,e.ground.x+22,e.ground.x+e.ground.w-22);
        }
        if (kind !== 'ult') this.charge(p,kind === 'spin' || p.skill ? 3.8 : 7);
        if (this.charm==='ember' && basic || kind==='punch' && p.path===1 && p.chain===3) {
          e.burn=kind==='punch' && p.path===1 ? 180 : 126; e.burner=p;
        }
        if (this.charm === 'frost') e.cold = Math.max(e.cold,80);
        if (this.charm === 'luck' && crit) this.heal(p,3);
        if (this.charm === 'thunder' && ++p.ticks%5 === 0) {
          this.emit('starfall',e.x,e.y);
          this.blast(p,e.x,e.y-60,145,150,39,'lightning');
          if (e.counted) return;
        }
      }
      if (!e.hp) {
        e.counted = true;
        if(e.crystal) { this.emit('glow',e.x,e.y-51); return; }
        this.rewardKill?.(e,p);
        this.kills++;
        this.coins += e.def.boss ? 25+this.level.area*5 : e.def.mature ? 7 : 4;
        this.charge(p,6);
        this.emit('defeat',e.x,e.y-e.def.h*.48,{boss:!!e.def.boss,kind:e.kind});
        if (this.kills%4 === 0 && !e.def.boss) {
          const floor = this.floor(e.x);
          this.items.push({kind:'heart',x:clamp(e.x,floor.x+32,floor.x+floor.w-32),y:floor.y-50,taken:false});
        }
      }
    }

    hurtPlayer(p,amount,dir,fall = false) {
      if (p.hp <= 0) return;
      if (p.inv) {
        if (p.dash && p.parryTick !== this.tick+p.dash) {
          p.parryTick = this.tick+p.dash;
          this.charge(p,22);
          p.skillCD = Math.max(0,p.skillCD-65);
          this.emit('perfect',p.x,p.y-90);
        }
        return;
      }
      if ((p.ward || p.guard || p.petGuard) && !fall) {
        if(p.guard) p.guard=false;
        else if(p.petGuard) p.petGuard=false;
        else p.ward = false;
        p.inv = 78;
        this.pet.happy = 60;
        this.emit('shield',p.x,p.y-55);
        return;
      }
      const damage = Math.ceil(amount*(this.charm === 'guard' ? .7 : 1)*(1-(this.stats?.armor || 0)/100));
      p.hp = Math.max(0,p.hp-damage);
      this.damageTaken += damage;
      p.inv = 67; p.hit = 14; p.knock = 10;
      p.vx = fall ? 0 : dir*5;
      p.vy = fall ? 0 : -5;
      p.dash = p.bounce = p.skill = p.actionTime = p.attack = 0;
      p.plunge = false;
      this.emit('hurt',p.x,p.y-75,{damage});
      this.emit('text',p.x,p.y-125,{text:'−'+damage,color:'#ff755d',crit:true});
      if (!p.hp) {
        this.downs++;
        this.emit('down',p.x,p.y);
      }
    }

    movePet() {
      const pet = this.pet;
      const lead = this.players[0];
      pet.dir = lead.dir;
      pet.x += (lead.x - pet.dir*71 - pet.x)*.085;
      pet.y += (Math.max(99,lead.y-119) + 9*Math.sin(this.tick*.07) - pet.y)*.096;
      if (pet.happy) pet.happy--;
      const target = this.nearest(pet.x,pet.y,this.enemies);
      if (pet.cd > 0) pet.cd--;
      if (target && !pet.cd && Math.hypot(target.x-pet.x,target.y-pet.y)<350) {
        pet.cd = 109;
        this.shots.push({type:'spark',x:pet.x,y:pet.y,owner:lead,target,time:67,damage:pet.damage || 13,size:12,victims:new Set()});
      }
    }

    moveShots() {
      for (const s of this.shots) {
        if(s.time===s.stopAt) s.frozen=34;
        if(s.frozen) {
          s.time--;
          if(--s.frozen===0 && s.rewind) { s.vx*=-1; s.vy*=-1; }
          continue;
        }
        if(s.time===s.split) {
          for(const vy of [-3,3]) this.shots.push({...s,split:0,vy,gravity:0,size:12,time:50});
          s.time=0;
          continue;
        }
        if(s.gravity) s.vy+=s.gravity;
        if(s.returnAt===s.time) s.vx*=-1;
        if(s.bounce && (s.x+s.vx<this.arenaX || s.x+s.vx>this.width)) { s.vx*=-1; s.bounce=false; }
        if (s.type === 'spark') {
          if (!s.target.hp) { s.time = 0; continue; }
          const dx = s.target.x-s.x, dy = s.target.y-s.target.def.h*.5-s.y;
          const f = 9/Math.max(1,Math.hypot(dx,dy));
          s.vx = dx*f; s.vy = dy*f;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.time--;
        if (s.owner) {
          for (const e of this.enemies) {
            if (s.victims.has(e) || !e.hp || Math.abs(e.x-s.x)>e.def.w*.48+s.size ||
                Math.abs(e.y-e.def.h*.5-s.y)>e.def.h*.45+s.size) continue;
            s.victims.add(e);
            this.hurtEnemy(e,s.owner,s.damage,s.type === 'spark' ? 'pet' : s.type);
            if (s.type==='nova') {
              this.blast(s.owner,s.x,s.y,92,90,19,'blast');
              this.emit('frozen',s.x,s.y,{small:true});
            }
            if (s.type==='star') this.emit('starHit',s.x,s.y);
            if (!s.pierce) { s.time = 0; break; }
          }
        } else {
          for (const p of this.alive) {
            if (Math.abs(p.x-s.x)<23+s.size && Math.abs(p.y-42-s.y)<37+s.size) {
              this.hurtPlayer(p,s.damage,Math.sign(s.vx));
              if (s.type !== 'wave') { s.time = 0; break; }
            }
          }
        }
      }
      this.shots = this.shots.filter(s => s.time>0 && s.y<790 && s.y>-200);
    }

    zone(kind,x,y,radius,wait,damage,delay=0) {
      this.zones.push({kind,x,y,radius,timer:wait,total:wait-delay,damage});
    }

    dangers() {
      if (!this.arena) for (const t of this.traps) {
        if (Math.abs(this.camera + 640 - t.x)>750 || --t.cd > 0) continue;
        t.cd = 158;
        const kind=({vent:'lava',heat:'lava',snow:'hail',eclipse:'rift'})[this.level.mode] || 'bolt';
        this.zone(kind,t.x,t.y,55,57,Math.round(15*this.rule.damage));
      }
      for (const z of this.zones) {
        if (--z.timer > 0) continue;
        this.emit(z.kind,z.x,z.y,{radius:z.radius});
        for (const p of this.alive) {
          if (Math.abs(p.x-z.x) <= z.radius && (['bolt','hail','rift'].includes(z.kind) ||
              Math.abs(p.y-z.y)<(z.kind==='lava' ? 97 : 70))) {
            this.hurtPlayer(p,z.damage,p.x > z.x ? 1 : -1);
          }
        }
      }
      this.zones = this.zones.filter(z=>z.timer>0);
    }

    trackCamera() {
      const {x} = this.players[0];
      const target = this.arena ? this.arenaX : clamp(x - 450,0,this.arenaX);
      this.camera = clamp(this.camera+(target-this.camera)*.11,0,this.arenaX);
    }

    explore() {
      for (const p of this.alive) {
        for (const o of this.items) {
          if (o.taken || Math.abs(o.x-p.x)>100) continue;
          const dy = p.y-48-o.y+(o.kind === 'chest' ? 30 : 0);
          if (Math.hypot(p.x-o.x,dy) > (o.kind === 'coin' ? 70 : 65)) continue;
          o.taken = true;
          this.rewardItem?.(o,p);
          if (o.kind === 'coin') this.coins++;
          if (o.kind === 'heart') this.heal(p,22);
          if (o.kind === 'chest') {
            this.coins += 20;
            for (const q of this.alive) { this.heal(q,25); this.charge(q,18); }
          }
          if (o.kind === 'bell') {
            this.bells++; this.coins += 10; this.pet.happy = 64;
            if (this.bells===3) {
              p.ward = true;
              this.emit('ward',p.x,p.y-55);
            }
            for (const q of this.alive) this.charge(q,28);
          }
          this.emit(o.kind,o.x,o.y,{count:this.bells});
        }
        if (!this.reachedCamp && p.x >= this.level.camp) {
          this.reachedCamp = true;
          for (const q of this.alive) { this.heal(q,24); q.inv = Math.max(65,q.inv); }
          this.status = 'charm';
          this.emit('camp',p.x,p.y);
          return;
        }
        if (!this.arena && p.x >= this.arenaX+128) {
          this.arena = true;
          this.arenaTime = this.tick;
          this.enemies.length = this.shots.length = this.zones.length = 0;
          if (this.level.boss) this.boss = this.spawn(this.level.boss,this.arenaX+897,this.endY,true);
          else for (const [kind,offset] of this.level.finish) this.spawn(kind,this.arenaX+offset,this.endY,true);
          p.safeX = p.x; p.safeY = this.endY;
          this.emit('arena',this.arenaX+640,200,{boss:this.level.boss});
        }
      }
    }

    retry() {
      if (this.status !== 'defeat') return;
      const x = this.arena ? this.arenaX+155 : this.reachedCamp ? this.level.camp : 175;
      this.players = this.players.map(p => {
        const fresh = this.player(p.hero,p.index,x+90*p.index);
        fresh.inv = 120; fresh.energy = Math.max(p.energy,30);
        return fresh;
      });
      this.shots.length = this.zones.length = this.events.length = 0;
      this.camera = clamp(x-380,0,this.arenaX);
      this.pet.x = x - 98; this.pet.y = this.players[0].y-120;
      if (this.boss && this.boss.hp > 0) {
        this.enemies = this.enemies.filter(e => e !== this.boss);
        this.boss = this.spawn(this.level.boss,this.arenaX+897,this.endY,true);
      }
      this.combo = this.comboTime = 0;
      this.status = 'play';
      this.emit('revive',x,this.players[0].y-125);
    }

    result() {
      const stars = 1 + Number(this.bells === 3) + Number(this.downs === 0);
      const reward = Math.floor((this.coins+20*stars)*(this.difficulty === 2 ? 1.5 : 1));
      return {stars,reward,seconds:Math.ceil(this.finishTime/60),bells:this.bells,kills:this.kills,
        combo:this.bestCombo,downs:this.downs};
    }
  }
  Object.assign(Isle,{Adventure,clamp,approach});
})();
