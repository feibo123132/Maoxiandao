(() => {
  'use strict';
  const I=globalThis.Isle;
  const {FOLKS,DISTRICTS}=I.Quests;
  const WIDTH=1946, FLOOR=623;
  const locations=[
    [1012,331,690,1508],[394,1347,1692,871],[510,1388,859,1649],
    [648,1450,1026,342],[1025,1475,380,718]
  ];
  const schedules=[
    ['擦拭铜铃','校对历书','给孩子讲故事','为钟楼上弦'],
    ['洗净药瓶','研磨草药','晾晒薄荷','检查炉火'],
    ['数小爪印','给兔子梳毛','练习抛网','哼摇篮曲'],
    ['备好鱼饵','晒渔网','量潮位','听晚潮'],
    ['画星图','查阅旧卷','擦望远镜','观测流星'],
    ['分拣信件','给信封盖章','核对收件人','写回信'],
    ['添木炭','打磨剑刃','锻造护甲','清点矿晶'],
    ['浇花','编花环','收花种','采夜露'],
    ['展开海图','核对货单','观察潮向','等待归船'],
    ['练习咒语','调整星仪','抄写魔书','占星'],
    ['糊风筝','试风向','放风筝','数星星'],
    ['揉面团','撒面粉','装面包篮','准备夜宵'],
    ['拔萝卜','找小兔子','编童谣','抱着兔子打盹'],
    ['学打水结','试小帆船','修补船帆','对照航线'],
    ['整理书架','誊写旧书','收归还的书','夜读'],
    ['调琴弦','练小调','唱民谣','弹夜曲'],
    ['搬果箱','叫卖苹果','挑果子','数零钱'],
    ['松土','修枝','扎稻草人','给种子盖土'],
    ['挑鱼','切香草','炖鱼汤','等客人'],
    ['站岗','练习格挡','擦亮盔甲','守夜']
  ];
  const chats=[
    ['今天有谁要出海？','邮包里有你的信。','风筝再高一点！','这段曲子送给你。'],
    ['新药熬好啦！','当、当、当！','面包，趁热吃。','甜苹果，尝一颗？'],
    ['谁把胡萝卜藏起来啦？','花儿也爱听故事。','小兔子跑哪去了？','小苗又长高了。'],
    ['咬钩了！','准备解缆！','船长，我来帮忙！','鱼汤出锅喽。'],
    ['那颗星又亮了。','魔力回路很稳定。','嘘，让我看完这页。','今晚风向有变。']
  ];
  const FISH=['银鳞鱼','太阳鲷','蓝纹鲈','樱花鳟','飞帆鱼','翡翠虾','金灯鳗','星河锦鲤'];
  class Town {
    constructor(profile,district=0) {
      this.town=true;
      this.profile=profile;
      this.status='town';
      this.lastKeys=[];
      this.tick=profile.rpg.townTime;
      this.x=850;
      this.y=FLOOR;
      this.vy=0; this.vx=0; this.dir=1; this.stride=0;
      this.jumps=2;
      this.travel(district);
    }
    get phase() { return Math.floor(this.tick/10800)%4; }
    get time() {
      const mins=(Math.floor(this.tick/30)+420)%1440;
      return String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
    }
    travel(index,x) {
      if (!DISTRICTS[index]) return;
      this.district=index;
      this.x=x ?? (locations[index][0]+(locations[index][0]<800 ? 145 : -145));
      this.camera=I.clamp(this.x-640,0,WIDTH-1280);
      this.vx=this.vy=0; this.y=FLOOR; this.jumps=2;
      this.dir=this.x<locations[index][0]?1:-1;
      this.action=null;
      this.destination=null;
      this.profile.rpg.visits[index]=true;
      this.npcs=locations[index].map((base,j)=>({
        id:index+j*5,x:base,y:588+(j%2)*11,dir:j%2 ? 1 : -1,slot:j
      }));
      this.portals=[{x:105,y:595,warp:true},{x:WIDTH-97,y:595,warp:true}];
      this.petX=this.x-85; this.petY=510;
      this.arrival=this.tick;
      this.readSigns();
    }
    readSigns() {
      const tasks=I.Quests.tasks(this.profile);
      for(const npc of this.npcs) {
        const offered=tasks.filter(t=>t.owner===npc.id);
        const q=this.profile.rpg.quest;
        npc.badge=offered.some(t=>t.status==='ready')?'?':
          q.hearts[npc.id]>=4 && !q.mail[npc.id]?'✉':
          offered.some(t=>t.status==='offer')?'!':offered.some(t=>t.status==='active')?'…':'';
      }
    }
    near() {
      return [...this.npcs,...this.portals].filter(n=>Math.abs(n.x-this.x)<161)
        .sort((a,b)=>Math.abs(a.x-this.x)-Math.abs(b.x-this.x))[0];
    }
    click(x,y) {
      const world=x+this.camera;
      const target=[...this.npcs,...this.portals].find(n=>Math.abs(world-n.x)<79 && y>n.y-192 && y<n.y+33);
      if(target) {
        if(Math.abs(this.x-target.x)<162) this.action=target;
        else this.destination={target};
      } else this.destination={x:I.clamp(world,33,WIDTH-33)};
    }
    step(keys) {
      this.tick++;
      this.profile.rpg.townTime=this.tick%43200;
      const k=keys[0] || {},old=this.lastKeys[0] || {};
      this.lastKeys=[{...k}];
      let dx=Number(!!k.right)-Number(!!k.left);
      if(dx) this.destination=null;
      if(this.destination) {
        const n=this.destination.target;
        const delta=(n?.x ?? this.destination.x)-this.x;
        if(Math.abs(delta)<(n?113:8)) {
          this.destination=null;
          if(n) this.action=n;
        } else dx=Math.sign(delta);
      }
      if(k.interact && !old.interact) { this.action=this.near(); this.destination=null; }
      if(k.jump && !old.jump && this.jumps) { this.vy=this.jumps===2?-12:-10; this.jumps--; }
      if(k.dash && !old.dash) this.sprint=11;
      if(this.sprint) this.sprint--;
      if(dx) this.dir=dx;
      this.vx=I.approach(this.vx,this.sprint?this.dir*13:dx*5.9,1.5);
      this.stride+=Math.abs(this.vx)*.033;
      this.x+=this.vx;
      this.y+=this.vy+=.56;
      if (this.y>=FLOOR) { this.y=FLOOR; this.vy=0; this.jumps=2; }
      if(this.x<19 || this.x>WIDTH-19) {
        const left=this.x<19;
        this.travel((this.district+(left?4:1))%5,left?WIDTH-72:72);
        this.changed=true;
      }
      this.camera+=(I.clamp(this.x-640,0,WIDTH-1280)-this.camera)*.115;
      this.petX+=(this.x-this.dir*82-this.petX)*.069;
      this.petY+=(this.y-100+Math.sin(this.tick*.063)*8-this.petY)*.07;
      for (const npc of this.npcs) {
        if(Math.abs(npc.x-this.x)<161) npc.dir=Math.sign(this.x-npc.x) || npc.dir;
      }
    }
  }

  function paintTown(render,g) {
    const {c}=render, t=g.tick, district=g.district, cam=Math.round(g.camera);
    const {sprite,images}=I.art;
    const {ink,round,shadow,glow,sparkle,ring,disk}=I.draw;
    const pet=g.profile.rpg.pet;
    c.save();
    c.translate(-cam,0);
    c.drawImage(images[DISTRICTS[district][1]],0,0,WIDTH,720);
    c.fillStyle=['#ffc25208','#f3e68305','#fa723029','#18245661'][g.phase];
    if(district!==4) c.fillRect(0,0,WIDTH,720);
    if(render.settings.motion) {
      for(let i=0;i<36;i++) {
        const x=(i*381+t*(.38+i%4*.23))%(WIDTH+60)-30;
        const y=(t*(district===2 ? .69 : .18)+i*113+Math.sin(t*.03+i*.5)*19)%585;
        c.save(); c.translate(x,y);
        c.globalAlpha=.53+Math.sin(i+t*.044)*.36;
        if (district===2 || district===0 && i%2) {
          c.rotate(t*.041+i*3);
          c.beginPath(); c.ellipse(0,0,5.6,2.8,0,0,Math.PI*2);
          c.fillStyle=district===2?'#ffb5da':'#def777'; c.fill();
        } else {
          glow(c,0,0,14,'#ffe88999');
          sparkle(c,0,0,3+i%5,'#fffbd1');
        }
        c.restore();
      }
    }
    const hover=g.near();
    for(const gate of g.portals) {
      const x=gate.x,y=gate.y;
      shadow(c,x,y,53);
      glow(c,x,y-56,114,'#4efdf7aa');
      sprite(c,'props',15,x,y,0,153);
      c.save(); c.translate(x,y-65); c.scale(.64,1);
      ring(c,0,0,43+Math.sin(t*.068)*5,'#d7fffcce',3);
      for(let j=0;j<6;j++) sparkle(c,Math.sin(t*.035+j*1.05)*48,Math.cos(t*.035+j*1.05)*48,6,'white');
      c.restore();
      ink(c,'传送点',x,y-168,17,hover===gate?'#fff58d':'white');
    }
    // Anchor each resident's feet to their post, even during the idle animation.
    for (const n of g.npcs) {
      const {x,y,dir,id,slot}=n, near=n===hover;
      const height=[10,12,13].includes(id)?93:119;
      const breath=render.settings.motion?Math.sin(t*.042+id)*.009:0;
      const top=y-height-23;
      shadow(c,x,y,39);
      c.save(); c.translate(x,y); c.scale(dir,1+breath);
      sprite(c,'folks',id,0,0,0,height);
      c.restore();
      if(x-cam<-90 || x-cam>1370) continue;
      const label=FOLKS[id][0]+' · '+FOLKS[id][1], len=label.replace(' · ','').length*16+39;
      round(c,x-len/2,top-12,len,26,13,near?'#154c56f5':'#27253ede',near?'#fffbb5':'#fbdd919c',1.4);
      ink(c,label,x,top+1,15,near?'#fff099':'#fffbea','#3c261d',1);
      if (n.badge) {
        const h=top-41+Math.sin(t*.073+id)*3;
        disk(c,x,h,15,n.badge==='?'?'#39eeba':'#ffd147'); ring(c,x,h,15,'#753609',2);
        ink(c,n.badge,x,h,22,'#633519','#fff4af',2);
      }
      if (Math.floor(t/237)%4===slot && t%237<165 && !near && x-cam>121 && x-cam<1150) {
        const str=chats[district][slot],size=str.length*16+24;
        round(c,x-size/2,top-104,size,36,16,'#fffceaf4','#6d381c',2);
        ink(c,str,x,top-86,16,'#673918','#fff',0);
      }
    }
    c.save(); c.translate(Math.round(g.petX),Math.round(g.petY)); c.scale(g.dir,1);
    const grown=I.RPG.evolved(g.profile.rpg.pets[pet]);
    sprite(c,...I.RPG.petArt(pet,grown,[0,1,2,1][Math.floor(t/7)%4]),0,0,0,grown?68:59,.5,.5);
    c.restore();
    shadow(c,g.x,FLOOR,39);
    c.save(); c.translate(Math.round(g.x),Math.round(g.y)); c.scale(g.dir,1);
    const pose=g.sprint?12:g.y<FLOOR?(g.vy<0?6:7):Math.abs(g.vx)>.6?Math.floor(g.stride)%4:4;
    render.drawPose(c,g.profile.hero,pose); c.restore();
    if(g.destination) {
      const to=g.destination.target?.x ?? g.destination.x;
      c.save(); c.translate(to,FLOOR); c.scale(1,.36);
      ring(c,0,0,14+Math.sin(t*.19)*4,'white',4); c.restore();
    }
    c.restore();
    c.save();
    if(g.y<FLOOR-78) c.globalAlpha=.38;
    const title=DISTRICTS[district][0];
    round(c,515,19,250,54,26,'#172843df','#ffe1a3');
    ink(c,title,601,46,23,'#fff7d4','#1d233a',3);
    ink(c,g.time,707,46,18,'#ffdb78','#292133',2);
    c.restore();
  }
  Object.assign(I,{Town,paintTown,schedules,FISH});
})();
