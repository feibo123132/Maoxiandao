(() => {
  'use strict';
  const I=globalThis.Isle;
  // Every route begins at the left-hand postbox. Each address is a landing, in delivery order.
  // Entries give platform center, height, width and its motion or surface.
  const ROUTES=[
    ['晴风初递',10,9,'踩上亮起的信封，沿着风车往上走。',[
      [384,510,206],[637,376,204],[918,513,214],[1146,367,185],[883,217,196],[506,193,215]]],
    ['萤火晚班',12,12,'萤光下的木桥会上下移动，留心它的落点。',[
      [356,470,178],[630,593,186],[897,441,180,'lift'],[1152,577,186],[1078,300,196],[747,202,162],[440,301,208],[123,210,178]]],
    ['钟塔专线',6,12,'红色平台会塌陷，离开一会儿就会恢复。',[
      [397,572,154,'crack'],[697,435,181],[1043,561,165,'crack'],[1148,298,141],[830,226,182,'slide'],[508,252,166,'crack'],[172,347,210]]],
    ['浮沫小径',8,14,'潮水会托住身体。在水下起跳可以跃得更远。',[
      [423,457,170],[722,594,161],[1074,494,183,'lift'],[1062,209,184],[760,317,171],[480,213,183],[196,319,156],[442,634,163]]],
    ['冰湖来信',11,15,'冰面会打滑，反向移动能尽快停住。',[
      [400,518,148],[696,604,160],[1011,531,176],[1158,274,129],[856,202,170],[563,308,185],[244,222,154],[113,388,178],[470,421,139]]],
    ['熔火急件',19,15,'断桥站不久，预先想好下一跳的方向。',[
      [384,455,149,'crack'],[707,567,151,'crack'],[985,414,170,'slide'],[1166,517,136],[1134,256,162],[795,213,155,'crack'],[524,297,150],[205,226,159,'crack'],[398,622,173]]],
    ['零点送达',9,15,'发条桥的节奏各不相同，跟上它们的步调。',[
      [413,544,136,'slide'],[695,392,154,'lift'],[979,553,169,'lift'],[1172,347,150,'lift'],[879,217,159],[580,207,148,'slide'],[326,320,143,'lift'],[98,210,145],[196,465,151]]],
    ['竹海风筝',15,16,'青色平台会把人弹起，空中仍然可以再跳一次。',[
      [393,590,158,'bounce'],[710,305,167],[941,472,152,'crack'],[1155,596,161,'bounce'],[1127,221,153],[788,568,128,'bounce'],[476,219,152],[142,296,185],[353,399,152],[597,585,163]]],
    ['星海特快',4,18,'星光让脚步变轻。向下穿过浮台，少走一点弯路。',[
      [353,407,158],[643,572,168,'slide'],[883,367,155,'lift'],[1134,579,155,'crack'],[1111,198,159],[717,205,149,'slide'],[412,192,136],[124,348,159],[390,598,145,'crack'],[697,416,138]]]
  ];
  const firstStage=I.REGIONS.map(region=>region.first);
  const unlocked=(p,i)=>!!ROUTES[i] && I.canEnter(p,firstStage[i]);
  const medal=(i,ticks)=>!ticks?0:ticks<=ROUTES[i][2]*60?3:ticks<=ROUTES[i][2]*100?2:1;

  class Courier extends I.Adventure {
    constructor({profile,route}) {
      super({stage:firstStage[route],hero:profile.hero});
      this.courier=true;
      this.profile=profile;this.route=route;
      this.pet.id=profile.rpg.pet;
      this.pet.grown=I.RPG.evolved(profile.rpg.pets[this.pet.id]);
      const [name,recipient,target,line,points]=ROUTES[route];
      this.recipient=recipient;this.target=target;
      this.level={name,line,area:route,camp:-1500,mode:route===4?'ice':route===8?'float':''};
      this.width=1280;this.arenaX=1;this.gate=-1500;
      this.enemies=[];this.springs=[];this.items=[];this.traps=[];
      this.places=[[105,629,214],...points].map(([x,y,w,motion],i)=>({
        x:x-w/2,y,w,base:!i,home:x-w/2,alt:y,motion,breakAt:0,hidden:false
      }));
      this.platforms=this.places.slice();
      this.players=[this.player(profile.hero,0,105)];
      this.pet.x=61;this.pet.y=515;
      this.count=0;this.falls=0;this.started=false;
      this.best=profile.rpg.post[route];
      this.trace='';
      this.water=0;
    }

    get clock() { return this.tick+this.falls*120; }
    get destination() { return this.places[this.count+1]; }
    get complete() { return this.count===this.places.length-1; }
    get gold() { return this.target*60; }

    advance(p) {
      this.water=this.route===3 ? 498+88*Math.sin(this.tick*.021) : 0;
      for(const [i,point] of this.places.entries()) {
        const {x,y,home,alt,motion,breakAt}=point;
        const wave=Math.sin(this.tick*(.025+.004*(i%3))+i);
        if(motion==='lift') point.y=alt+wave*55;
        if(motion==='slide') point.x=home+wave*68;
        if(motion==='crack' && breakAt) {
          point.hidden=this.tick>=breakAt;
          if(this.tick>=breakAt+135) {point.hidden=false;point.breakAt=0;}
        }
        if(p.ground===point) {
          p.x+=point.x-x;p.y+=point.y-y;
          if(point.hidden) p.ground=null;
        }
      }
      this.platforms=this.places.filter(o=>!o.hidden);
    }
    recover(p) {
      const home=this.places[this.count];
      this.falls++;
      home.hidden=false; home.breakAt=0;
      p.x=p.safeX=home.x+home.w/2; p.y=p.safeY=home.y;
      p.vx=p.vy=p.dash=p.dashCD=p.jumpBuffer=0;
      p.ground=home; p.jumps=2;
      this.emit('revive',p.x,p.y-51);
      this.emit('text',p.x,p.y-120,{text:'落空 +2 秒',color:'#ffcf82'});
    }

    step(keys=[]) {
      if(this.status!=='play') return;
      const {left,right,down,jump,dash}=keys[0] || {};
      if(!this.started && !left && !right && !jump && !dash) return;
      this.started=true;this.tick++;
      const p=this.players[0], k={left,right,down,jump,dash};
      this.advance(p);
      this.control(p,k,this.lastKeys[0] || {});
      this.lastKeys=[k];
      if(p.y>742) this.recover(p);
      const place=p.ground;
      if(place && place===this.destination && p.x>place.x && p.x<place.x+place.w) {
        this.count++;
        this.pet.happy=46;
        this.emit('glow',p.x,p.y-41);
        this.emit('coin',p.x,p.y-82);
        if(this.complete) {
          this.finishTime=this.clock;
          this.status='clear';
        }
      }
      if(place?.motion==='crack' && !place.breakAt) place.breakAt=this.tick+51;
      if(place?.motion==='bounce' && !this.complete) {
        p.ground=null; p.vy=-20; p.jumps=1; p.bounce=39;
        this.emit('spring',p.x,p.y);
      }
      this.movePet();
      // Six samples per second keep all nine personal ghosts inside the portable save.
      if(this.tick%10===1 && this.trace.length<6000) {
        const sample=(Math.round(p.x)*1024+Math.round(p.y))*2+Number(p.dir===1);
        this.trace+=sample.toString(36).padStart(5,'0');
      }
    }

    ghost() {
      const data=this.best.path, time=Math.max(0,this.tick-1)/10;
      const n=Math.floor(time), f=time-n;
      if(!this.started || !data || n*5+10>data.length) return null;
      const a=parseInt(data.slice(n*5,n*5+5),36), b=parseInt(data.slice(n*5+5,n*5+10),36);
      const x=a>>11,y=a>>1&1023,dx=(b>>11)-x,dy=(b>>1&1023)-y;
      if(Math.abs(dx)>200 || Math.abs(dy)>200) return null;
      return {x:x+f*dx,y:y+f*dy,dir:a%2?1:-1,dirY:dy,stride:time*1.1,hero:this.best.hero};
    }
    result() {
      return {ticks:this.clock,medal:medal(this.route,this.clock),falls:this.falls};
    }
    settle() {
      const old=medal(this.route,this.best.time), rank=this.result().medal;
      const r=this.profile.rpg;
      this.newBest=!this.best.time || this.clock<this.best.time;
      this.prizes=[];
      if(this.newBest) {
        r.post[this.route]={time:this.clock,path:this.trace,hero:this.players[0].hero};
        const give=label=>this.prizes.push(label);
        if(!old) {
          this.profile.coins+=75;r.ore+=3;
          I.RPG.experience(r,60);
          give('75 金币、3 矿晶、60 经验');
        }
        if(old<2 && rank>=2) {
          const nets=Math.min(999-r.items[3],2);
          r.items[3]+=nets;give('星砂网 × '+nets);
        }
        if(old<3 && rank===3) {
          const {item,recycled}=I.RPG.gearDrop(this.profile,this.route,this.profile.hero,this.route%3===2?'legend':'post');
          give(recycled?'背包满，已转为矿晶':I.RPG.QUALITY[item.rank].name+' · '+I.RPG.gearName(item));
        }
      }
    }
  }

  function paintCourier(render,g) {
    const {c}=render,{glow,ink,round,disk,ring,sparkle}=I.draw;
    const {sprite}=I.art;
    const t=g.tick;
    for(const [i,pl] of g.places.entries()) {
      const {x,y,w,motion}=pl, cx=x+w/2;
      if(!i) {sprite(c,'props',10,33,y+3,0,127);continue;}
      const next=pl===g.destination, last=i===g.places.length-1;
      if(pl.hidden) {
        c.save(); c.strokeStyle='#ffe0d1bb'; c.lineWidth=4; c.setLineDash([9,8]);
        c.strokeRect(x,y,w,25);c.restore();
        continue;
      }
      const color=motion==='crack'?'#ff6149':motion==='bounce'?'#46f7b1':motion?'#61e1ff':'#ffe372';
      if(motion) {
        const f=pl.breakAt?(pl.breakAt-t)/51:1;
        round(c,x+2,y-7,Math.max(6,(w-4)*f),9,4,color,'#393238',1.5);
        if(motion==='bounce') {
          for(let j=-1;j<=1;j++) ink(c,'↑',cx+j*27,y+15,21,'#a4ffd8');
        }
      }
      if(last) {
        sprite(c,'folks',g.recipient,cx,y+2,0,101);
        if(next) {
          glow(c,cx,y-115,48,'#ffeb5266');
          ink(c,'送达',cx,y-119,19,'#fff889');
        }
      } else if(next) {
        const h=y-67+4*Math.sin(t*.075);
        glow(c,cx,h,77,'#ffdd56dd');
        for(let j=0;j<6;j++) sparkle(c,cx+45*Math.cos(t*.018+j*1.05),h+39*Math.sin(t*.018+j*1.05),7,'#fffce4');
        c.save();c.translate(cx,h);c.rotate(-.11);
        round(c,-31,-19,62,40,5,'#fff5ce','#81451f',3);
        c.beginPath();c.moveTo(-30,-16);c.lineTo(0,4);c.lineTo(30,-16);c.lineWidth=2.5;c.strokeStyle='#bf793a';c.stroke();
        disk(c,0,6,9,'#f94e3a');ring(c,0,6,8,'#9b231d');
        c.restore();
      }
      const cy=y+22;
      disk(c,cx,cy,15,next?'#eb8b19':i<=g.count?'#12805f':'#1c3354de');
      ring(c,cx,cy,15,next?'#fff6af':'#ffe39f');
      ink(c,i<=g.count?'✓':String(i),cx,cy,17,'white','#25213a',1.5);
    }
    const ghost=render.settings.motion && g.ghost();
    if(ghost) {
      c.save();c.globalAlpha=.36;
      const frame=Math.abs(ghost.dirY)>5 ? (ghost.dirY<0?6:7) : Math.floor(ghost.stride)%4;
      c.translate(ghost.x,ghost.y);c.scale(ghost.dir,1);
      render.drawPose(c,ghost.hero,frame);
      c.restore();
    }
  }

  function courierHud(render,g) {
    const {c}=render,{ink,round,bar,icon}=I.draw;
    const panel='#192744ec',gold='#ffe691';
    c.save();
    round(c,28,23,293,55,24,panel,gold);
    ink(c,'邮路 '+(g.route+1)+'　'+g.level.name,169,50,23,'white');
    round(c,459,17,362,65,24,panel,gold);
    const m=medal(g.route,Math.max(1,g.clock));
    ink(c,I.stopwatch(g.clock),556,45,27,gold);
    ink(c,['','铜章','银章','金章'][m]+'  ·  '+g.count+' / '+(g.places.length-1),714,45,20,'white');
    bar(c,492,64,296,9,g.count/(g.places.length-1),['#82ffcd','#0bc689']);
    round(c,927,23,258,55,24,panel,gold);
    icon(c,9,957,51,31);
    ink(c,g.best.time?'最佳 '+I.stopwatch(g.best.time):'金章 '+g.target+' 秒',1070,51,19,'white');
    const p=g.players[0];
    if(!g.started || g.tick<125 && p.y>300) {
      const line=g.started?g.level.line:'依次落在发光的站点，最后送给'+I.Quests.FOLKS[g.recipient][0]+'。移动开始计时。';
      round(c,318,99,644,40,20,panel,'#fff9');
      ink(c,line,640,120,18,gold);
    }
    if(p.dashCD) bar(c,p.x-23,p.y+7,46,7,1-p.dashCD/52,['#8feaff','#2089c8']);
    c.restore();
  }
  I.Courier=Courier;
  I.Post={ROUTES,firstStage,unlocked,medal,paintCourier,courierHud};
})();
