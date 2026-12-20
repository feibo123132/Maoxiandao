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
  const ghosts=I.REGIONS.map(region=>region.boss);

  class Voyage extends Adventure {
    constructor({profile,hero=profile.hero,stage=0,difficulty=profile.prefs.difficulty,rift=0,giant=null}) {
      if(giant) {
        if(rift || !Object.hasOwn(I.GIANTS,giant) || !I.canGiant(profile)) throw new RangeError('隐藏副本尚未开放');
        stage=STAGES.length-1;
      }
      const r=profile.rpg;
      super({hero:r.job ?? hero,stage,difficulty,upgrades:profile.upgrades,seed:Math.floor(random(r)*1e8)});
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
      this.petCD=240;
      this.bread=0;
      this.heat=0;
      this.water=0;
      this.air=420;
      this.dirty=true;
      this.rift=rift;
      this.giant=giant;
      // Story bosses face improving gear and talents. Trials have a fixed loadout and rifts scale by layer.
      if(!rift && !giant) this.bossScale=I.REGIONS[this.level.area].bossScale;
      this.sync(true);
      if (rift || giant) this.initArena();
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
      this.pet.grown=RPG.evolved(s.pet);
      this.pet.damage=RPG.petDamage(s.pet);
      this.maxAir=Math.round(420*(1+s.air/100));
      this.air=full ? this.maxAir : Math.min(this.air,this.maxAir);
    }

    setLandmarks() {
      const {area,ground,mode,markers}=this.level;
      const ledges=this.platforms.filter(p=>!p.base);
      const picks=ledges.filter(p=>!this.items.some(item=>['bell','chest'].includes(item.kind) &&
        item.x>=p.x && item.x<=p.x+p.w && Math.abs(item.y-p.y)<110));
      const hidden=picks[Math.floor(picks.length*.62)] || ledges[0];
      this.page={x:hidden.x+hidden.w*.5,y:hidden.y-57,taken:this.r.lore[this.stage]};
      const wild=RPG.encounter(this.r,area,this.level.part);
      if(wild) {
        const f=[0,.39,.77][Math.floor(random(this.r)*3)];
        const [start,,width]=ground[Math.floor((ground.length-1)*f)];
        let x=f ? start+width*(.26+random(this.r)*.44) : 460+random(this.r)*72;
        if(this.springs.some(s=>Math.abs(s.x-x)<80)) x+=104;
        const floor=this.floor(x);
        x=clamp(x,floor.x+25,Math.min(floor.x+floor.w-25,this.arenaX-40));
        this.wild.push({...wild,x,y:floor.y-28,dir:1,
          left:Math.max(floor.x+25,x-100),right:Math.min(floor.x+floor.w-25,this.arenaX-40,x+100),
          miss:0,taken:false,fed:false});
      }
      if(!markers) return;
      if(mode==='beacon') {
        for(const f of [.11,.48,.82]) {
          const [left,,width]=ground[Math.floor(f*markers.length)];
          const shelf=ledges.find(l=>l.x>=left && l.x<left+width);
          this.challenge.push({x:shelf.x+shelf.w/2,y:shelf.y-50,done:false});
        }
      }
      if(mode==='rescue' || mode==='siege' || mode==='relay') {
        const which=mode==='relay' || mode==='rescue' && area===8 ? [.17,.45,.81] : [.22,.72];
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

    initArena() {
      this.arena=this.reachedCamp=true;
      this.camera=this.arenaX;
      this.round=0;
      this.platforms=[this.platforms.filter(p=>p.base).at(-1)];
      this.enemies=[]; this.items=[]; this.traps=[]; this.springs=[];
      this.players[0]=this.player(this.players[0].hero,0,this.arenaX+211);
      this.sync(true);
      this.pet.x=this.arenaX+140; this.pet.y=this.endY-130;
      if(this.giant) {
        const def=I.GIANTS[this.giant];
        this.level={...this.level,boss:this.giant,name:def.dungeon,mode:'giant',camp:-500,
          landscape:def.landscape,line:I.MONSTERS[this.giant].hint};
        this.arenaTime=this.tick;
        this.boss=this.spawn(this.giant,this.arenaX+920,this.endY,true);
        this.emit('arena',this.arenaX+640,200,{boss:this.giant});
      } else this.nextWave();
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
        const local=I.REGIONS[this.level.area].species;
        const family=local[Math.floor(random(r)*local.length)];
        const kind=count===1?ghosts[(this.rift-1)%ghosts.length]:
          this.round===2 && i%2===0 ? I.MONSTERS[family].adult : family;
        const e=this.spawn(kind,this.arenaX+(count===1?913:495+i*154),this.endY,true);
        const mult=(count===1 ? (1850+this.rift*970)/e.def.hp : 1.15+this.rift*.12)*(rule===1?1.25:1);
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
      const {item,recycled}=RPG.gearDrop(this.profile,this.level.area,this.players[0].hero,source);
      this.dirty=true;
      if(!item) return null;
      this.goods.push(item);
      this.emit('drop',x,y-53,{item});
      const info=recycled?'背包满 · 已转为矿晶':RPG.gearName(item);
      this.announce(QUALITY[item.rank].name+'  '+info,QUALITY[item.rank].color);
      return item;
    }

    rewardKill(e,p) {
      if(e.crystal) return;
      this.r.kills[e.kind]++;
      this.track('kill');
      if(this.stats.drain) this.heal(p,this.stats.drain);
      this.award(e.def.boss ? 46+this.stage*3 : (e.def.mature?9:5)+Math.floor(this.stage*.6));
      if (e.def.boss) this.drop(e.x,e.y,e.def.giant?'giant':'boss');
      else if(random(this.r)<(e.def.mature ? .09 : .06)) this.drop(e.x,e.y,'foe');
      if(e.def.boss) this.r.ore+=3+this.level.area;
      this.trainPet(e.def.boss ? 6 : e.def.mature ? 2 : 1);
    }
    trainPet(points) {
      const buddy=this.stats.pet, old=RPG.evolved(buddy);
      if(!RPG.bond(buddy,points)) return;
      this.sync();
      this.emit('glow',this.pet.x,this.pet.y);
      if(!old && this.pet.grown) {
        this.petCD=30;
        this.evolution=RPG.petName(buddy);
        this.emit('evolve',this.pet.x,this.pet.y,{text:this.evolution+' · 领悟'+RPG.EVOLUTIONS[buddy.id][1]});
      } else {
        this.emit('bonus',this.pet.x,this.pet.y,{text:RPG.petName(buddy)+' Lv.'+RPG.petLevel(buddy)});
      }
    }
    companionSkill(p) {
      if(this.petCD) this.petCD--;
      if(!this.pet.grown || this.petCD || !p.hp) return;
      const target=this.nearest(p.x,p.y,this.enemies.filter(e=>!e.crystal));
      if(!target || Math.hypot(target.x-p.x,target.y-p.y)>455) return;
      const {x,y,id}=this.pet;
      const mana=n=>{p.mp=Math.min(p.maxMp,p.mp+n);};
      const burst=(damage,radius)=>this.blast(p,p.x,p.y-70,radius,206,damage,'pet');
      const volley=(count,damage)=>{
        for(let i=0;i<count;i++) this.shots.push({type:'spark',x,y:y-i*31,owner:p,target,
          time:88,damage,size:16,victims:new Set()});
      };
      const nearby=this.enemies.filter(e=>e.hp && !e.crystal && Math.hypot(e.x-p.x,e.y-p.y)<325);
      switch(id) {
        case 0: if(p.hp===p.maxHp) return; this.heal(p,Math.ceil(p.maxHp*.12));break;
        case 1: volley(3,24);break;
        case 2:
          this.shots=this.shots.filter(s=>s.owner || Math.hypot(s.x-p.x,s.y-p.y+52)>285);
          this.charge(p,8);break;
        case 3: if(p.petGuard) return; p.petGuard=true;break;
        case 4: if(p.mp===p.maxMp) return; mana(28);break;
        case 5: volley(1,88);break;
        case 6: this.air=this.maxAir;burst(54,383);break;
        case 7: if(!p.potionCD && p.hp===p.maxHp) return; this.heal(p,14);p.potionCD=0;break;
        case 8:
          if(!nearby.length) return;
          for(const e of nearby) if(!e.def.boss) e.stagger=Math.max(e.stagger,78);
          burst(40,325); this.emit('frozen',p.x,p.y-52); break;
        case 9:
          if(p.hp===p.maxHp && p.mp===p.maxMp) return;
          this.heal(p,Math.ceil(p.maxHp*.08));mana(18);break;
        case 10:
          if(!nearby.length) return;
          for(const e of nearby) { e.burner=p; e.burn=300; }
          break;
        case 11: if(!p.skillCD) return; p.skillCD=Math.max(0,p.skillCD-180);break;
        case 12:
          p.dashCD=0;
          for(const e of nearby) if(!e.def.boss) {
            e.stagger=Math.max(e.stagger,28);
            e.x=clamp(e.x+(e.x>=p.x?76:-76),e.ground.x+30,e.ground.x+e.ground.w-30);
          }
          burst(40,360);break;
        case 13: if(!nearby.length) return; burst(51,325);this.heal(p,8);break;
        case 14: if(!p.techCD) return;p.techCD=0;mana(18);break;
        case 15: volley(1,target.def.boss?136:68);this.emit('starfall',target.x,target.y);break;
        case 16: if(p.ult || p.energy>=100 && p.hp===p.maxHp) return;this.charge(p,18);this.heal(p,6);break;
        case 17: if(p.fury) return;p.fury=240;break;
        case 18: volley(2,24);p.skillCD=Math.max(0,p.skillCD-60);p.techCD=Math.max(0,p.techCD-60);break;
      }
      this.petCD=600;
      this.pet.happy=47;
      this.emit('petSkill',x,y,{text:RPG.EVOLUTIONS[id][1],id});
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
      this.trainPet(6);
      const firstXP=[76,161,289,400,576,718,867,1030,1050][this.level.area];
      this.award(first && !this.rift ? firstXP+this.level.part*9 : 36+this.stage*5);
      if(first && !this.rift && this.level.boss) this.r.ore+=4;
      if(this.rift) {
        this.r.rift=Math.max(this.r.rift,this.rift);
        this.r.ore+=8;
        if(this.rift%3===0) this.drop(this.gate,this.endY,'legend');
      }
    }
    result() {
      if(this.payout) return this.payout;
      const base=super.result();
      const result={...base,reward:Math.ceil((base.reward+(this.rift ? 95 : 0))*(1+this.stats.money/100))};
      if(this.status==='clear') this.payout=result;
      return result;
    }
    use(i) {
      const p=this.players[0];
      if (this.status!=='play' || p.potionCD || !this.r.items[i] || !p.hp || ![0,1,2,5,6].includes(i)) return false;
      if ((i===0 || i===5) && p.hp>=p.maxHp || i===1 && p.mp>=p.maxMp || i===2 && p.fury ||
          i===5 && this.bread || i===6 && p.hp>=p.maxHp && p.mp>=p.maxMp) return false;
      if (i===0) this.heal(p,Math.round(p.maxHp*(.4+this.stats.potion/100)));
      if (i===1) p.mp=Math.min(p.maxMp,p.mp+55);
      if (i===2) p.fury=1200;
      if (i===5) this.bread=360;
      if (i===6) { this.heal(p,Math.ceil(p.maxHp*.3)); p.mp=Math.min(p.maxMp,p.mp+30); }
      p.potionCD=120;
      this.r.items[i]--;
      this.dirty=true;
      this.emit('heart',p.x,p.y-62);
      this.announce(['生命恢复','魔力恢复','伤害 +30%',null,null,'麦香包 · 持续恢复','鱼汤 · 生命和魔力恢复'][i]);
      return true;
    }

    nearWild() {
      const p=this.players[0];
      return this.wild.find(w=>!w.taken && !this.arena && Math.hypot(w.x-p.x,w.y-p.y+36)<136);
    }
    beginCatch() {
      const pet=this.nearWild();
      if (!pet || this.status!=='play') return false;
      if (!this.r.items[3] && !this.r.items[7]) { this.announce('捕捉网用完了 · 蜂蜜集市有售'); return false; }
      this.net=this.r.items[3] ? 3 : 7;
      this.target=pet; this.status='capture';
      return true;
    }
    bait() {
      if(this.status!=='capture' || !this.target || this.target.fed || !this.r.items[4]) return false;
      this.r.items[4]--; this.target.fed=true; this.dirty=true;
      return true;
    }
    catchChance() {
      const w=this.target;
      return Math.min(96,78-w.rank*12+w.miss*7+(w.fed?17:0)+(this.net===7?22:0));
    }
    catchWidth() {
      return Math.min(.42,.22-.023*this.target.rank+this.target.miss*.044+(this.net===7?.057:0));
    }
    throwNet(position) {
      const pet=this.target;
      if(this.status!=='capture' || !pet || ![3,7].includes(this.net) || !this.r.items[this.net] ||
          !Number.isFinite(position) || position<0 || position>1) return false;
      const hit=Math.abs(position-.5)<=this.catchWidth();
      const success=hit && random(this.r)*100<this.catchChance();
      this.r.items[this.net]--; this.dirty=true;
      if (success) {
        const owned=this.r.pets[pet.id];
        const buddy=RPG.capture(this.profile,pet.id,pet.rank);
        if(this.r.pet===pet.id) this.sync();
        pet.taken=true;
        const grew=owned && !RPG.evolved(owned) && RPG.evolved(buddy);
        this.announce((grew?'伙伴进化 · ':owned?'羁绊加深 · ':'新伙伴 · ')+RPG.petName(buddy),QUALITY[pet.rank].color);
        this.emit('glow',pet.x,pet.y);
      } else {
        pet.miss++;
        if(pet.miss===3) { pet.taken=true;this.announce('伙伴溜走了 · 下次再见'); }
        else this.announce((hit?'它挣脱了':'没套中')+' · 还可尝试 '+(3-pet.miss)+' 次，绿区扩大');
      }
      this.status='play'; this.target=null;
      return success;
    }

    progressLocks(p) {
      const mode=this.level.mode;
      for (const marker of this.challenge) {
        const {x,y,group}=marker;
        if (marker.done) continue;
        if (mode==='beacon') {
          if(Math.hypot(p.x-x,p.y-48-y)<72) {
            marker.done=true;
            p.mp=Math.min(p.maxMp,p.mp+18);
            this.charge(p,15);
            this.award(15+this.level.area*5);
            this.emit('glow',x,y);
            if(this.challenge.every(m=>m.done)) this.drop(x,y,'challenge');
            else this.announce('风羽 · 魔力 +18');
          }
          continue;
        }
        if (mode==='relay') {
          if (Math.abs(p.x-x)<59 && Math.abs(p.y-48-(y-94))<99) {
            marker.done=true;
            this.relay++;
            this.relayLimit=this.tick+750;
            this.emit('glow',x,y-94);
            if(this.relay===3 && !this.relayFail) {
              this.drop(x,y,'challenge'); this.announce('接力成功 · 奖励装备');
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
            const [a,b]=I.REGIONS[this.level.area].species;
            for (const [i,kind] of [a,b,I.MONSTERS[a].adult].entries()) {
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
        for(const w of this.wild) {
          if(w.taken) continue;
          w.x=clamp(w.x+w.dir*(.95+w.rank*.10),w.left,w.right);
          if(w.x>=w.right) w.dir=-1;
          else if(w.x<=w.left) w.dir=1;
          if(!this.r.seen[w.id] && Math.abs(w.x-p.x)<417) {
            this.r.seen[w.id]=true;
            this.dirty=true;
          }
        }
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
      if (mode==='storm' && !(t%163)) this.zone('bolt',p.x,this.floor(p.x).y,68,60,Math.round(17*this.rule.damage));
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
      if(this.bread && --this.bread%60===0) this.heal(p,5);
      this.companionSkill(p);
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
      this.bread=0;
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
