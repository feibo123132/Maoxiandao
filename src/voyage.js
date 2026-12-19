(() => {
  'use strict';
  const I=globalThis.Isle;
  const {Adventure,RPG,Quests,STAGES,clamp}=I;
  const {random,QUALITY}=RPG;
  const RIFT_GIFTS=[
    ['吸星','打倒敌人回复 9 生命',6],['焰刃','本轮之后伤害 +25%',10],
    ['月辉','立即充满合击，充能 +35%',5],['铁壁','受到的伤害降低 20%',12],
    ['瞬光','闪避冷却减少 30%',9],['雪泉','专属技冷却减少 25%，回复全部魔力',11]
  ];
  const RIFT_RULES=[
    ['风暴','脚下会出现落雷'],['铁甲','敌人生命提高 25%'],['回潮','水位持续涨落'],
    ['易伤','敌人攻击提高 22%'],['浮空','重力减轻，跳得更高']
  ];
  const ghosts=['king','moth','dragon','shell','bear','golem','owl','panda','void'];
  const cards=['sprout','pig','bee','knight','shroom','crab','cub','newt','drone','tanuki','wisp'];

  class Voyage extends Adventure {
    constructor({profile,hero=profile.hero,stage=0,difficulty=profile.prefs.difficulty,rift=0}) {
      const r=profile.rpg;
      super({hero,stage,difficulty,upgrades:profile.upgrades,seed:Math.floor(random(r)*1e8)});
      this.profile=profile;
      this.r=r;
      this.goods=[];
      this.xpEarned=0;
      this.levels=0;
      this.sightings=[];
      this.visions=[];
      this.challenge=[];
      this.relay=0;
      this.relayLimit=0;
      this.relayFail=false;
      this.boosts=[];
      this.wild=[];
      this.heat=0;
      this.water=0;
      this.air=420;
      this.dirty=true;
      this.rift=rift;
      this.sync(true);
      if (rift) this.initRift();
      else this.setLandmarks();
    }

    sync(full=false) {
      const p=this.players[0];
      const s=this.stats=RPG.stats(this.r,p.hero);
      for(const id of this.boosts) {
        if(id===0) s.drain+=9;
        if(id===1) s.damage+=25;
        if(id===2) s.spirit+=35;
        if(id===3) s.armor=Math.min(65,s.armor+20);
        if(id===4) s.dash=Math.min(72,s.dash+30);
        if(id===5) s.cool=Math.min(65,s.cool+25);
      }
      p.path=s.path;
      const hp=p.def.hp+this.upgrades.life*15+s.hp;
      const mp=(p.hero===2 ? 128 : 90)+s.mp;
      // Changing gear or resetting skills must not refill depleted resources.
      p.hp=full ? hp : clamp(Math.floor(p.hp*hp/p.maxHp),p.hp>0?1:0,hp);
      p.mp=full ? mp : clamp(Math.floor(p.mp*mp/p.maxMp),0,mp);
      p.maxHp=hp; p.maxMp=mp;
      p.power=1+this.upgrades.power*.08+s.damage/100;
      this.pet.id=s.pet.id;
      this.pet.damage=10+3*s.pet.rank+RPG.petLevel(s.pet);
      this.maxAir=Math.round(420*(1+s.air/100));
      if (full) this.air=this.maxAir;
    }

    setLandmarks() {
      const {area,ground,mode,markers}=this.level;
      const ledges=this.platforms.filter(p=>!p.base);
      const picks=ledges.filter(p=>!this.items.some(item=>['bell','chest'].includes(item.kind) &&
        item.x>=p.x && item.x<=p.x+p.w && Math.abs(item.y-p.y)<110));
      const hidden=picks[Math.floor(picks.length*.62)] || ledges[0];
      this.page={x:hidden.x+hidden.w*.5,y:hidden.y-57,taken:this.r.lore[this.stage]};
      // Every island has wild companions. The first one is visible before the first jump.
      for (const [i,f] of [0,.41,.71].entries()) {
        const segment=ground[Math.floor((ground.length-1)*f)];
        const x=i ? segment[0]+segment[2]*.31 : 496;
        const wild=RPG.encounter(this.r,area,i);
        this.wild.push({...wild,x,y:this.floor(x).y-28,miss:0,taken:false});
      }
      if(!markers) return;
      if(mode==='rescue' || mode==='siege' || mode==='relay') {
        const which=mode==='relay' || this.stage===22 ? [.17,.45,.81] : [.22,.72];
        for (const f of which) {
          const [x,y]=markers[Math.floor(f*markers.length)];
          this.challenge.push({x,y,started:false,done:false,group:[]});
        }
      }
      if(mode==='gust' || mode==='heat' || mode==='clock') {
        this.visions=markers.filter((m,i)=>mode==='heat' ? i%2===0 || i===markers.length-1 : i%2===1);
      }
      if(mode==='clock') {
        this.lifts=this.platforms.filter(plat=>!plat.base && plat.w>=250);
        for (const plat of this.lifts) plat.initialY=plat.y;
      }
    }

    initRift() {
      this.arena=this.reachedCamp=true;
      this.camera=this.arenaX;
      this.round=0;
      this.platforms=[this.platforms.filter(p=>p.base).at(-1)];
      this.enemies=[]; this.items=[]; this.traps=[]; this.springs=[];
      this.players[0]=this.player(this.players[0].hero,0,this.arenaX+211);
      this.sync(true);
      this.pet.x=this.arenaX+140; this.pet.y=this.endY-130;
      this.nextWave();
    }

    nextWave() {
      this.round++;
      const p=this.players[0], r=this.r;
      this.arenaTime=this.tick;
      this.open=false; this.boss=null;
      this.shots=[]; this.zones=[];
      const rule=this.ruleIndex=Math.floor(random(r)*RIFT_RULES.length);
      this.level={...STAGES[this.stage],mode:['storm','armor','tide','fury','float'][rule],
        name:'裂隙 '+this.rift+' 层',camp:-500,line:RIFT_RULES[rule].join(' · ')};
      this.water=0; this.air=this.maxAir;
      p.x=p.safeX=this.arenaX+195; p.y=p.safeY=this.endY;
      p.ground=this.floor(p.x); p.vx=p.vy=p.knock=p.skill=p.dash=p.ult=p.attack=p.actionTime=0;
      p.inv=60;
      this.heal(p,18);
      const count=this.round===3?1:this.round+3;
      for(let i=0;i<count;i++) {
        const kind=count===1?ghosts[(this.rift-1)%ghosts.length]:cards[Math.floor(random(r)*cards.length)];
        const e=this.spawn(kind,this.arenaX+(count===1?913:495+i*154),this.endY,true);
        const mult=(count===1 ? (2150+this.rift*220)/e.def.hp : 1.15+this.rift*.12)*(rule===1?1.25:1);
        e.hp=e.maxHp=Math.ceil(e.hp*mult);
        e.power=Math.ceil(e.power*(1+this.rift*.045)*(rule===3?1.22:1));
        if (count===1) this.boss=e;
      }
      this.lastKeys=[];
      this.status='play';
      this.emit('bonus',p.x,p.y-140,{text:this.level.line});
    }

    beforeGate() {
      if (!this.rift || this.round===3) return true;
      const pool=RIFT_GIFTS.map((_,i)=>i).filter(i=>!this.boosts.includes(i));
      this.options=[0,1,2].map(()=>pool.splice(Math.floor(random(this.r)*pool.length),1)[0]);
      this.status='crossroad';
      return false;
    }
    takeGift(i) {
      if(this.status!=='crossroad' || !this.options.includes(i)) return false;
      this.boosts.push(i); this.sync();
      const p=this.players[0];
      if (i===2) p.energy=100;
      if (i===5) p.mp=p.maxMp;
      this.nextWave();
      return true;
    }

    announce(text,color='#ffe982') {
      this.emit('prize',this.players[0].x,this.players[0].y-132,{text,color});
    }
    award(points) {
      const total=Math.ceil(points*(1+this.stats.xp/100));
      const levels=RPG.experience(this.r,total);
      this.xpEarned+=total;
      this.dirty=true;
      if (levels) {
        this.levels+=levels;
        this.sync();
        this.emit('level',this.players[0].x,this.players[0].y-65,{text:'等级提升  Lv.'+this.r.lv+' · 技能点 +'+levels});
      }
    }

    drop(x,y,source) {
      const {item,recycled}=RPG.gearDrop(this.profile,this.level.area,this.players[0].hero,source,this.difficulty);
      this.goods.push(item);
      this.emit('drop',x,y-53,{item});
      const info=recycled?'背包满 · 已转为矿晶':RPG.gearName(item);
      this.announce(QUALITY[item.rank].name+'  '+info,QUALITY[item.rank].color);
      this.dirty=true;
      return item;
    }

    rewardKill(e,p) {
      if(e.crystal) return;
      this.r.kills[e.kind]++;
      this.track('kill');
      if(this.stats.drain) this.heal(p,this.stats.drain);
      this.award(e.def.boss ? 46+this.stage*3 : 5+Math.floor(this.stage*.6));
      if (e.def.boss || !this.r.serial || random(this.r)<.12) this.drop(e.x,e.y,e.def.boss?'boss':'foe');
      if(e.def.boss) this.r.ore+=3+this.level.area;
      const pet=this.stats.pet;
      pet.bond=Math.min(324,pet.bond+1);
    }
    rewardItem(o) {
      if (o.kind==='bell') { this.track('bell'); this.award(10); }
      if (o.kind==='chest') {
        this.track('chest');
        this.r.ore+=2;
        if(random(this.r)<.55) this.drop(o.x,o.y,'chest');
        else {
          const i=Math.floor(random(this.r)*4);
          this.r.items[i]=Math.min(999,this.r.items[i]+1);
          this.announce(RPG.ITEMS[i][0]+' +1');
        }
      }
    }
    track(type) {
      for (const name of Quests.track(this.profile,type)) this.announce('委托达成 · '+name);
      this.dirty=true;
    }
    settle(first) {
      this.track('clear');
      this.award((first?83:36)+this.stage*4);
      if(first && !this.rift && this.stage>0 && this.stage%3===2) this.r.ore+=4;
      if(this.rift) {
        this.r.rift=Math.max(this.r.rift,this.rift);
        this.r.ore+=8;
        this.drop(this.gate,this.endY,this.rift%3===0?'legend':'boss');
      }
    }
    result() {
      const base=super.result();
      return {...base,reward:Math.ceil((base.reward+(this.rift ? 95 : 0))*(1+this.stats.money/100))};
    }
    use(i) {
      const p=this.players[0];
      if (p.potionCD || !this.r.items[i] || !p.hp || i<0 || i>2) return false;
      if (i===0 && p.hp>=p.maxHp || i===1 && p.mp>=p.maxMp || i===2 && p.fury) return false;
      if (i===0) this.heal(p,Math.round(p.maxHp*(.4+this.stats.potion/100)));
      if (i===1) p.mp=Math.min(p.maxMp,p.mp+55);
      if (i===2) p.fury=1200;
      p.potionCD=120;
      this.r.items[i]--;
      this.dirty=true;
      this.emit('heart',p.x,p.y-62);
      this.announce(['生命恢复','魔力恢复','伤害 +30%'][i]);
      return true;
    }

    nearWild() {
      const p=this.players[0];
      return this.wild.find(w=>!w.taken && !this.arena && Math.hypot(w.x-p.x,w.y-p.y+36)<136);
    }
    beginCatch() {
      const pet=this.nearWild();
      if (!pet || this.status!=='play') return false;
      if (!this.r.items[3]) { this.announce('星砂网用完了 · 蜂蜜集市有售'); return false; }
      this.target=pet; this.status='capture';
      return true;
    }
    catchWidth() {
      return Math.min(.5,.22-.026*this.target.rank+this.target.miss*.1);
    }
    throwNet(position) {
      const pet=this.target;
      if(this.status!=='capture' || !pet || !this.r.items[3] || !Number.isFinite(position)) return false;
      const success=Math.abs(position-.5)<=this.catchWidth();
      this.r.items[3]--; this.dirty=true;
      if (success) {
        const owned=this.r.pets[pet.id];
        RPG.capture(this.profile,pet.id,pet.rank);
        pet.taken=true;
        this.announce((owned?'羁绊加深 · ':'新伙伴 · ')+RPG.PETS[pet.id][0],QUALITY[pet.rank].color);
        this.emit('glow',pet.x,pet.y);
      } else { pet.miss++; this.announce('差一点！下次捕捉范围更大。'); }
      this.status='play'; this.target=null;
      return success;
    }

    progressLocks(p) {
      const mode=this.level.mode;
      for (const marker of this.challenge) {
        const {x,y,group}=marker;
        if (marker.done) continue;
        if (mode==='relay') {
          if (Math.abs(p.x-x)<59 && Math.abs(p.y-48-(y-94))<99) {
            marker.done=true;
            this.relay++;
            this.relayLimit=this.tick+750;
            this.emit('glow',x,y-94);
            if(this.relay===3 && !this.relayFail) {
              this.drop(x,y,'boss'); this.announce('接力成功 · 奖励装备');
            } else this.announce('点亮时环  '+this.relay+' / 3');
          } else if (p.x>x+110 || this.relayLimit && this.tick>this.relayLimit) {
            if (!this.relayFail) this.announce('接力中断 · 仍可继续冒险');
            this.relayFail=true;
          }
          break;
        }
        if (!marker.started && p.x>x-490) {
          marker.started=true;
          if(mode==='rescue') {
            const crystal=this.spawn('sprout',x);
            crystal.def={...crystal.def,w:90,h:106};
            crystal.crystal=true;
            crystal.hp=crystal.maxHp=60+this.stage*4;
            group.push(crystal);
            this.announce('击碎水晶，解救伙伴');
          } else {
            for (const [i,kind] of (this.stage===13?['newt','knight','pig']:['tanuki','drone','cub']).entries()) {
              const base=this.floor(x);
              group.push(this.spawn(kind,clamp(x+140*i-119,base.x+47,base.x+base.w-47)));
            }
            this.announce('守住据点 · 击败标记的敌人');
          }
          for(const e of group) e.marked=true;
        }
        if(marker.started && !group.some(e=>e.hp)) {
          marker.done=true;
          this.emit('heart',x,y-65);
          this.heal(p,18); this.award(18);
          this.announce((mode==='rescue'?'已解救':'已守住')+'  '+this.challenge.filter(m=>m.done).length+' / '+this.challenge.length);
        } else if(marker.started) {
          p.x=Math.min(x+174,p.x);
          p.safeX=Math.min(p.safeX,x+154);
          break;
        }
      }
    }

    explore() {
      const p=this.players[0];
      if(!this.arena) {
        this.progressLocks(p);
        const o=this.page;
        if(o && !o.taken && Math.hypot(o.x-p.x,o.y-p.y+48)<75) {
          this.track('lore');
          this.r.lore[this.stage]=o.taken=true;
          this.award(32);
          this.emit('glow',p.x,p.y-60);
          this.announce('岛屿手记 · '+this.level.name);
        }
      }
      super.explore();
    }

    environment(p) {
      const {mode}=this.level, t=this.tick;
      if (mode==='tide') {
        this.water=487-145*Math.sin(t*.011);
        this.air=p.y-90>this.water?Math.max(0,this.air-1):Math.min(this.maxAir,this.air+8);
        if (!this.air && !(t%60)) this.hurtPlayer(p,9,0);
      }
      if (mode==='storm' && !(t%163)) this.zone('bolt',p.x,this.endY,68,60,17);
      if (this.arena) return;
      if (mode==='heat') {
        const cool=this.visions.some(([x])=>Math.abs(x-p.x)<125);
        this.heat=clamp(this.heat+(cool ? -24 : 1),0,600);
        if(this.heat>=600 && !(t%75)) this.hurtPlayer(p,9,0);
      }
      if (mode==='gust' && !p.ground && this.visions.some(([x])=>Math.abs(x-p.x)<82)) {
        p.jumps=Math.max(1,p.jumps);
        if(!p.plunge && p.vy>0) p.vy*=.86;
      }
      if(mode==='clock') {
        for(const plat of this.lifts) {
          const newY=plat.initialY+49*Math.sin(t*.028+plat.x);
          if(p.ground===plat) p.y+=newY-plat.y;
          for(const e of this.enemies) if(e.ground===plat) e.anchorY+=newY-plat.y;
          plat.y=newY;
        }
        for(const [x,y] of this.visions) {
          const h=this.pendulum(x,y);
          if(Math.hypot(p.x-h.x,p.y-46-h.y)<63) this.hurtPlayer(p,14,Math.sign(p.x-h.x));
        }
      }
    }
    pendulum(x,y) {
      const angle=Math.sin(this.tick*.033+x)*.97;
      return {x:x+Math.sin(angle)*396,y:y-465+Math.cos(angle)*396};
    }
    step(keys=[]) {
      if(this.status!=='play') return;
      const input=keys[0] || {}, old=this.lastKeys[0] || {}, p=this.players[0];
      if(input.interact && !old.interact && this.beginCatch()) return;
      for (const [i,k] of ['red','blue','gold'].entries()) {
        if(input[k] && !old[k]) this.use(i);
      }
      if(this.stats.regen && !(this.tick%480)) this.heal(p,this.stats.regen);
      if(this.stats.mana && !(this.tick%360)) p.mp=Math.min(p.maxMp,p.mp+this.stats.mana);
      if (this.tick%600===0 && Quests.refresh(this.profile)) this.dirty=true;
      const from=this.events.length;
      this.environment(p);
      super.step(keys);
      for(const event of this.events.slice(from)) {
        if(event.type==='ultimate') this.track('ult');
        if(event.type==='tech' || event.type==='perfect') this.track(event.type);
      }
      if(this.rift && this.open && this.status==='play' && this.round<3) this.beforeGate();
    }
    retry() {
      if (this.rift || this.status!=='defeat') return;
      super.retry();
      this.sync(true);
      this.heat=0;
      const wall=this.challenge.find(m=>m.started && !m.done);
      if (wall && this.players[0].x>wall.x+174) {
        const p=this.players[0];
        p.x=p.safeX=wall.x-96;
        p.y=p.safeY=this.floor(p.x).y;
        p.ground=this.floor(p.x);
      }
    }
  }
  Object.assign(I,{Voyage,RIFT_GIFTS,RIFT_RULES});
})();
