(() => {
  'use strict';
  const I=globalThis.Isle;
  const {FOLKS,DISTRICTS}=I.Quests;
  const WIDTH=2160, STREET=538, MIN_Y=556, MAX_Y=872;
  const posts=[
    [[0,1040,632],[10,577,707],[15,1430,608]],
    [[11,1902,619],[16,1034,608]],
    [[12,285,650],[17,1194,608]],
    [[3,692,624],[8,1468,606],[13,1030,720]],
    [[9,1257,620],[19,774,692]]
  ];
  // The street entrance, shopkeeper and usable counters are anchored in their painted scenery.
  const ROOMS=[
    ['postoffice','风铃邮局',0,370,5,708,428,[['邮路',112,'post'],['居民名册',1122,'residents']]],
    ['mart','蜂蜜超市',1,448,1,630,428,[['药剂',236,'store',0],['食物',953,'store',1],['捕捉',1168,'store',2]]],
    ['smithy','铜锤铁匠铺',1,1541,6,467,430,[['锻造',286,'forge'],['强化',1107,'shop']]],
    ['nursery','兔耳小屋',2,564,2,450,453,[['伙伴图鉴',1107,'pets']]],
    ['greenhouse','花眠温室',2,1760,7,519,418,[['调制',746,'brew']]],
    ['tavern','海风食堂',3,1845,18,524,431,[['料理',147,'cook'],['食物',938,'store',1]]],
    ['library','月光书馆',4,455,14,817,416,[['岛屿收藏',326,'collection'],['冒险手册',1068,'book']]],
    ['observatory','月轮观星台',4,1866,4,810,445,[['星海裂隙',1017,'rift']]]
  ].map(([key,name,district,x,owner,at,y,counters])=>({key,name,district,x,owner,at,y,counters}));
  const nests=[[130,412],[972,397],[297,398],[1190,436]];
  const homeOf=id=>ROOMS.find(h=>h.owner===id)?.name || DISTRICTS[id%5][0];
  const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.24);
  const range=n=>n.exit?66:n.room?118:n.service?107:153;
  const origin=[911,617,765,819,1027];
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
  const FISH=['银鳞鱼','太阳鲷','蓝纹鲈','樱花鳟','飞帆鱼','翡翠虾','金灯鳗','星河锦鲤'];
  class Town {
    constructor(profile,district=0) {
      this.town=true;
      this.profile=profile;
      this.status='town';
      this.lastKeys=[];
      this.tick=profile.rpg.townTime;
      this.stride=0;
      this.travel(district);
    }
    get phase() { return Math.floor(this.tick/10800)%4; }
    get time() {
      const mins=(Math.floor(this.tick/30)+420)%1440;
      return String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
    }
    bounds() {
      return this.room ? {min:this.room.y,max:624,width:1280} : {min:MIN_Y,max:MAX_Y,width:WIDTH};
    }
    center(x,y,dir=1) {
      this.x=x;this.y=y;this.dir=dir;
      this.camera=this.room?0:I.clamp(this.x-640,0,WIDTH-1280);
      this.cameraY=this.room?0:115+(this.y-MIN_Y)*.4;
      this.destination=this.action=this.pointed=null;
      this.sprint=this.vx=this.vy=0;
      this.petX=this.x-dir*83;this.petY=this.y-103;
      this.arrival=this.tick;
      this.changed=true;
      this.readSigns();
    }
    travel(index,x,y=672) {
      if(!Number.isInteger(index) || !DISTRICTS[index]) return false;
      this.room=null;
      this.district=index;
      this.profile.rpg.visits[index]=true;
      this.npcs=posts[index].map(([id,x,y])=>({id,x,y,dir:x<1080?1:-1}));
      this.portals=[{x:98,y:670,warp:true},{x:WIDTH-98,y:670,warp:true}];
      this.doors=ROOMS.filter(h=>h.district===index).map(room=>({x:room.x,y:MIN_Y,room}));
      this.stations=[];
      this.center(x ?? origin[index],I.clamp(y,MIN_Y,MAX_Y),index===1 || index===2 || index===3 ? -1 : 1);
      return true;
    }
    enter(key) {
      const room=ROOMS.find(h=>h.key===key && h.district===this.district);
      if(!room || this.room) return false;
      this.room=room;
      this.npcs=[{id:room.owner,x:room.at,y:room.y+18,dir:room.at>=640?-1:1}];
      this.doors=[{x:640,y:618,exit:true}];
      if(key==='nursery') this.doors.push({x:640,y:room.y,exit:true,back:true});
      this.portals=[];
      this.stations=room.counters.map(([name,x,service,stock=0])=>({name,x,y:room.y,service,stock}));
      this.center(room.at<640?715:557,541,room.at>=640?1:-1);
      return true;
    }
    leave() {
      if(!this.room) return false;
      return this.travel(this.room.district,this.room.x,MIN_Y+76);
    }
    visit(id) {
      if(!Number.isInteger(id) || !FOLKS[id]) return false;
      const home=ROOMS.find(h=>h.owner===id);
      if(this.district!==id%5 || this.room) this.travel(id%5);
      if(home) this.enter(home.key);
      const n=this.npcs.find(n=>n.id===id);
      const dir=n.x>(this.room?640:WIDTH/2)?1:-1;
      this.center(n.x-dir*106,n.y+39,dir);
      return true;
    }
    readSigns() {
      this.resting=[];
      if(this.room?.key==='nursery') {
        const r=this.profile.rpg;
        const reserve=r.pets.filter(p=>p && p.id!==r.pet).sort((a,b)=>b.bond-a.bond || a.id-b.id);
        const start=reserve.length>nests.length ? Math.floor(this.arrival/900)%reserve.length : 0;
        for(let i=0;i<Math.min(nests.length,reserve.length);i++) {
          const [x,bed]=nests[i];
          this.resting.push({x,y:this.room.y,bed,pet:reserve[(start+i)%reserve.length].id});
        }
      }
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
      let best,closest=Infinity;
      for(const n of [...this.npcs,...this.portals,...this.doors,...this.stations,...this.resting]) {
        const d=distance(this,n);
        if(d<range(n) && d<closest) {best=n;closest=d;}
      }
      return best;
    }
    targetAt(x,y) {
      const px=x+this.camera,py=y+this.cameraY;
      const buddy=this.resting.find(n=>Math.abs(px-n.x)<=44 && py>n.bed-73 && py<=n.bed+10);
      if(buddy) return buddy;
      const targets=[...this.npcs,...this.portals,...this.doors,...this.stations];
      return targets.find(n=>{
        const w=n.room?92:n.service?79:65;
        const height=n.room || n.service || n.back?205:n.exit?42:n.warp?165:145;
        return Math.abs(px-n.x)<w && py>=n.y-height && py<=n.y+24;
      });
    }
    click(x,y) {
      const target=this.targetAt(x,y);
      const b=this.bounds();
      this.destination=this.action=null;
      if(target) {
        if(distance(this,target)<range(target)) this.action=target;
        else this.destination={x:target.x,y:target.y,target};
      } else {
        const edge=this.room?53:32;
        this.destination={x:I.clamp(x+this.camera,edge,b.width-edge),y:I.clamp(y+this.cameraY,b.min,b.max)};
      }
    }
    step(keys) {
      this.tick++;
      this.profile.rpg.townTime=this.tick%43200;
      const k=keys[0] || {},old=this.lastKeys[0] || {};
      this.lastKeys=[{...k}];
      let dx=Number(!!k.right)-Number(!!k.left),dy=Number(!!k.down)-Number(!!k.up);
      if(dx || dy) this.destination=null;
      if(this.destination) {
        const d=this.destination;
        if(distance(this,d)<(d.target?range(d.target)*.81:7)) {
          this.destination=null;
          if(d.target) this.action=d.target;
        } else {
          dx=d.x-this.x;dy=(d.y-this.y)*1.4;
        }
      }
      if(k.interact && !old.interact) {
        this.action=this.near();this.destination=null;
      }
      if(k.dash && !old.dash) this.sprint=13;
      if(this.sprint) this.sprint--;
      if(dx) this.dir=Math.sign(dx);
      const speed=(this.sprint?11.4:5.73)/Math.max(1,Math.hypot(dx,dy));
      const b=this.bounds();
      this.vx=I.approach(this.vx,dx*speed,1.95);
      this.vy=I.approach(this.vy,dy*speed*.74,1.63);
      this.x+=this.vx;
      this.y=I.clamp(this.y+this.vy,b.min,b.max);
      if(this.y===b.min || this.y===b.max) this.vy=0;
      if(this.room) {
        this.x=I.clamp(this.x,53,b.width-53);
        if(this.x===53 || this.x===b.width-53) this.vx=0;
      } else if(this.x<19 || this.x>WIDTH-19) {
        const left=this.x<19;
        this.travel((this.district+(left?4:1))%5,left?WIDTH-72:72,this.y);
        this.dir=left?-1:1;
      }
      this.stride+=Math.hypot(this.vx,this.vy)*.033;
      if(!this.room) {
        this.camera+=(I.clamp(this.x-640,0,WIDTH-1280)-this.camera)*.115;
        this.cameraY+=(115+(this.y-MIN_Y)*.4-this.cameraY)*.168;
      }
      this.petX+=(I.clamp(this.x-this.dir*82,34,b.width-34)-this.petX)*.069;
      this.petY+=(this.y-100+Math.sin(this.tick*.063)*8-this.petY)*.07;
      for (const npc of this.npcs) if(distance(this,npc)<185) npc.dir=Math.sign(this.x-npc.x) || npc.dir;
    }
  }

  function paintTown(render,g) {
    const {c}=render,t=render.settings.motion?g.tick:0,cam=Math.round(g.camera);
    const {sprite,images}=I.art;
    const {ink,round,shadow,glow,sparkle,ring,disk}=I.draw;
    const district=g.district,pet=g.profile.rpg.pet,hover=g.near();
    c.save();
    c.translate(-cam,-Math.round(g.cameraY));
    if(g.room) {
      c.drawImage(images[g.room.key],0,0,1280,720);
    } else {
      // Keep building proportions independent of the walkable depth. The join follows each kerb.
      const img=images[DISTRICTS[district][1]],kerb=[603,603,578,603,585][district];
      c.drawImage(img,0,0,img.width,kerb,0,0,WIDTH,STREET);
      const lane=images[district===4?'moonlane':district===3?'boardwalk':'cobbles'];
      c.drawImage(lane,0,26,lane.width,590,0,STREET,WIDTH,440);
      const shade=c.createLinearGradient(0,STREET,0,STREET+66);
      shade.addColorStop(0,district===4?'#180d3faa':'#7f472c78');
      shade.addColorStop(.24,district===4?'#2e225376':'#763e243a');
      shade.addColorStop(1,'transparent');
      c.fillStyle=shade;c.fillRect(cam,STREET,1280,66);
      c.fillStyle=['#ffc25208','#f3e68305','#fa723029','#18245661'][g.phase];
      if(district!==4) c.fillRect(cam,0,1280,980);
    }
    if(render.settings.motion) {
      const petals=!g.room && (district===0 || district===2);
      for(let i=0;i<(g.room?18:39);i++) {
        const x=(i*381+t*(.17+i%4*.15))%((g.room?1280:WIDTH)+60)-30;
        const y=(t*(petals?.64:.15)+i*113+Math.sin(t*.03+i*.5)*19)%(g.room?492:770);
        c.save();c.translate(x,y);
        c.globalAlpha=.42+Math.sin(i+t*.044)*.31;
        if(petals && i%3!==2) {
          c.rotate(t*.041+i*3);
          c.beginPath();c.ellipse(0,0,5.6,2.8,0,0,Math.PI*2);
          c.fillStyle=district===2?'#ffb5da':'#def777';c.fill();
        } else {
          glow(c,0,0,14,'#ffe88999');
          sparkle(c,0,0,2+i%4,'#fffbd1');
        }
        c.restore();
      }
    }
    function halo(x,y,size,color='#ffec93') {
      c.save();c.translate(x,y);c.scale(1,.33);
      ring(c,0,0,size+Math.sin(t*.09)*4,color,4);
      ring(c,0,0,size-7,'#fffff4ac',2);
      c.restore();
    }
    for(const n of g.resting) {
      const buddy=g.profile.rpg.pets[n.pet],grown=I.RPG.evolved(buddy);
      const hot=g.pointed===n || g.destination?.target===n || hover===n;
      const y=n.bed-(hot?6:0)-Math.sin(t*.052+n.pet)*1.6;
      c.save();c.translate(n.x,y);c.scale(n.x<640?1:-1,1);
      shadow(c,0,0,26);
      if(hot) halo(0,0,32,'#fff4bc');
      sprite(c,...I.RPG.petArt(n.pet,grown),0,0,0,grown?65:53);
      c.restore();
    }
    for(const n of [...g.doors,...g.stations]) {
      const hot=hover===n || g.pointed===n || g.destination?.target===n;
      const label=n.exit?'出门':n.room?.name || n.name;
      const x=n.x, y=n.y, w=label.length*16+38,top=y-(n.room?170:n.back?146:n.exit?16:126);
      if(n.exit && !n.back) halo(x,y,62,'#fff2bf');
      else if(hot) halo(x,y,45);
      c.save();c.translate(x,top);
      round(c,-w/2,-14,w,29,14,hot?'#0a7066f7':'#54352bf3',hot?'#fff5b9':'#ffcc82',2);
      ink(c,label,8,1,16,hot?'#fffaba':'#fff5da','#522811',1);
      c.translate(-w/2+16,Math.sin(t*.07)*1.9);
      c.beginPath();
      c.moveTo(-5,n.exit?-3:3);c.lineTo(0,n.exit?2:-2);c.lineTo(5,n.exit?-3:3);
      c.strokeStyle='#ffdc68';c.lineWidth=3;c.lineCap='round';c.stroke();c.restore();
    }
    for(const gate of g.portals) {
      const {x,y}=gate;
      shadow(c,x,y,53);glow(c,x,y-56,114,'#4efdf7aa');
      sprite(c,'props',15,x,y,0,153);
      c.save();c.translate(x,y-65);c.scale(.64,1);
      ring(c,0,0,43+Math.sin(t*.068)*5,'#d7fffcce',3);
      for(let j=0;j<6;j++) sparkle(c,Math.sin(t*.035+j*1.05)*48,Math.cos(t*.035+j*1.05)*48,6,'white');
      c.restore();
      if(hover===gate || g.pointed===gate) halo(x,y,56,'#abffea');
    }
    if(g.destination) halo(g.destination.x,g.destination.y,21,'#e3ffff');
    const zoom=y=>g.room ? 1.04+(y-g.room.y)*.001 : .92+(y-MIN_Y)*.00088;
    // Depth sorting changes occlusion only. A shopkeeper never leaves their post.
    for(const actor of [...g.npcs,g].sort((a,b)=>a.y-b.y)) {
      const {x,y,dir,id}=actor,scale=zoom(y);
      if(x-cam<-100 || x-cam>1380) continue;
      shadow(c,x,y,37*scale);
      if(actor===hover || actor===g.pointed) halo(x,y,39*scale);
      c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir*scale,scale);
      if(actor===g) {
        const pose=g.sprint?12:Math.hypot(g.vx,g.vy)>.6?Math.floor(g.stride)%4:4;
        render.drawPose(c,g.profile.hero,pose);
      } else {
        const height=[10,12,13].includes(id)?93:119;
        const breath=render.settings.motion?Math.sin(t*.042+id)*.009:0;
        sprite(c,'folks',id,0,0,0,height*(1+breath));
        if(actor.badge && actor.badge!=='…') {
          c.scale(dir,1);
          const h=-height-22+Math.sin(t*.073+id)*3;
          disk(c,0,h,13,actor.badge==='?'?'#39eeba':'#ffd147');
          ring(c,0,h,13,'#753609',2);
          ink(c,actor.badge,0,h,19,'#633519','#fff4af',2);
        }
      }
      c.restore();
    }
    c.save();c.translate(Math.round(g.petX),Math.round(g.petY));c.scale(g.dir,1);
    const grown=I.RPG.evolved(g.profile.rpg.pets[pet]);
    sprite(c,...I.RPG.petArt(pet,grown,[0,1,2,1][Math.floor(t/7)%4]),0,0,0,grown?68:59,.5,.5);
    c.restore();
    c.restore();
  }
  Object.assign(I,{Town,paintTown,schedules,FISH,ROOMS,homeOf});
})();
