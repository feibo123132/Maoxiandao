(() => {
  'use strict';
  const Isle = globalThis.Isle;
  const {art:{images, sprite}, MONSTERS, AREAS, CHARMS, clamp} = Isle;
  const TAU = Math.PI*2;
  const FONT = '"Microsoft YaHei UI","PingFang SC",system-ui,sans-serif';
  const dark = '#312137';
  const panel = 'rgba(24,39,64,.87)';
  const gold = '#ffda72';
  // Matching edges of the grass, crystal and masonry motifs in the terrain atlas.
  const cuts = [[[154,1130],[377,870]],[[294,1225],[309,901]],[[274,1221],[279,757]]];
  const fill = (c, color) => { c.fillStyle = color; c.fill(); };

  function round(c,x,y,w,h,r,color,stroke,line = 2) {
    c.beginPath(); c.roundRect(x,y,w,h,r); fill(c,color);
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = line; c.stroke(); }
  }
  function disk(c,x,y,r,color) {
    c.beginPath(); c.arc(x,y,Math.max(0,r),0,TAU); fill(c,color);
  }
  function ring(c,x,y,r,color,line=2) {
    c.beginPath(); c.arc(x,y,r,0,TAU);
    c.strokeStyle = color; c.lineWidth = line; c.stroke();
  }
  function ink(c,str,x,y,size,color='#fff',outline=dark,width=4,align='center') {
    c.lineWidth = width;
    c.font = '900 '+size+'px '+FONT;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    if (width) { c.strokeStyle=outline; c.strokeText(str,x,y); }
    c.fillStyle = color;
    c.fillText(str,x,y);
  }
  function sparkle(c,x,y,r,color) {
    c.beginPath();
    for (let n=0;n<8;n++) {
      const a = Math.PI*n/4;
      const radius = n%2 ? r*.26 : r;
      c.lineTo(x+Math.cos(a)*radius, y+Math.sin(a)*radius);
    }
    c.closePath(); fill(c,color);
  }
  function glow(c,x,y,r,color) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color[0]==='#'?color.slice(0,7)+'00':color.replace(/,[^,]+\)$/,',0)'));
    disk(c,x,y,r,g);
  }
  function gradient(c,y,h,top,bottom) {
    const g = c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,top); g.addColorStop(1,bottom);
    return g;
  }
  function shadow(c,x,y,r) {
    c.beginPath(); c.ellipse(x,y+2,r,r*.18,0,0,TAU); fill(c,'#2b163d59');
  }
  function bar(c,x,y,w,h,f,colors) {
    round(c,x,y,w,h,h*.5,'#201a31','#41253b',2);
    if (f<=0) return;
    const len = Math.max(h*.4,(w-4)*Math.min(1,f));
    round(c,x+2,y+2,len,h-4,h*.5,gradient(c,y,h,...colors));
    round(c,x+3,y+3,len-2,Math.max(1,h*.21),h*.25,'#ffffff61');
  }
  function icon(c,id,x,y,size) { sprite(c,'icons',id,x,y,size,size,.5,.5); }
  function renderStage(c,name,stage) {
    ink(c,Isle.chapterCode(stage)+'   '+name,640,42,22,'#fff8dc','#253251',4);
  }

  class Renderer {
    constructor(canvas,settings) {
      this.canvas = canvas;
      this.c = canvas.getContext('2d',{alpha:false});
      this.settings = settings;
      this.effects = [];
      this.dust = [];
      this.shake = 0;
      this.message = null;
      this.resize();
    }

    resize() {
      const scale = clamp(window.innerWidth/1280*(devicePixelRatio || 1),1,1.8);
      this.canvas.width = Math.round(1280*scale);
      this.canvas.height = Math.round(720*scale);
      this.c.setTransform(this.canvas.width/1280,0,0,this.canvas.height/720,0,0);
      this.c.imageSmoothingEnabled = true;
      this.c.imageSmoothingQuality = 'medium';
    }

    begin(game) {
      this.game = game;
      this.effects.length = this.dust.length = 0;
      this.message = null;
      this.shake = 0;
      if(!game.town) this.toast(game.level.line,267);
      this.paint();
    }

    toast(text,duration=125,tone=gold) {
      this.message = {text,duration,tone,start:this.game.tick};
    }

    paint() {
      const g = this.game, c = this.c, t = g.tick;
      if(g.town) return Isle.paintTown(this,g);
      const shake = this.settings.motion ? this.shake : 0;
      const scroll = Math.round(g.camera);
      c.save();
      c.translate(Math.sin(t*3.6)*shake,Math.cos(t*2.5)*shake*.61);
      this.scenery(c,g,t);
      c.translate(-scroll,0);
      this.terrain(c,g,t,scroll);
      if(g.courier) Isle.Post.paintCourier(this,g);
      this.loot(c,g,t,scroll);
      if (g.r) Isle.paintLandmarks(c,g,t,scroll);
      this.telegraph(c,g,t);
      this.paintFx(c,t,true);
      for (const e of g.enemies) {
        if (e.x+170<scroll || e.x>scroll+1450) continue;
        this.enemy(c,e,t);
      }
      const pet = g.pet;
      c.save();
      c.translate(pet.x,pet.y);
      c.scale(pet.dir,1);
      const frame=pet.happy ? 3 : [0,1,2,1][Math.floor(t/6)%4];
      if(pet.grown) glow(c,0,0,49,pet.happy?'#ffde61':'#8cfff4');
      sprite(c,...Isle.RPG.petArt(pet.id??16,pet.grown,frame),0,0,0,(pet.happy?66:57)+(pet.grown?9:0),.5,.55);
      c.restore();
      this.hero(c,g.players[0],t);
      this.projectiles(c,g,t);
      this.paintFx(c,t,false);
      c.restore();
      if(g.water) Isle.paintWater(c,g,t);
      this.resonance(c,g);
      if(g.courier) return Isle.Post.courierHud(this,g);
      this.hud(c,g,t);
    }

    scenery(c,g,t) {
      const area = g.level.landscape ?? g.level.area;
      const bg = images[AREAS[area]];
      const pos = g.camera/g.arenaX;
      const pan = g.stage%2 === 1 ? .95-.87*pos : .04+.91*pos;
      c.drawImage(bg,-14-224*pan,-23,1536,768);
      if (g.stage%2) {
        c.fillStyle = ['#ffaa3717','#4c30991a','#be184019'][area%3];
        c.fillRect(-12,-12,1304,744);
      }
      if (g.arena) {
        c.fillStyle = '#26144326';
        c.fillRect(-12,-12,1304,744);
      }
      if (!this.settings.motion) return;
      c.save();
      for (let i=0;i<36;i++) {
        const rate = .17 + (i%6)/14;
        const x = ((i*287-g.camera*rate+t*rate*1.9)%1430+1430)%1430-64;
        const y = (i*83+75)%692+Math.sin(t*.024+i*.93)*22;
        const r = 2+i%7;
        c.globalAlpha = .24 + .44*Math.abs(Math.sin(t*.038+i));
        if (area === 1 || area===8) {
          glow(c,x,y,r*2,'#8bffdd');
          disk(c,x,y,r*.29,'#fff');
        } else if (i%3 === 0) sparkle(c,x,y,r,'#ffffde');
        else {
          c.beginPath(); c.ellipse(x,y,r,r*.35,i+t*.014,0,TAU);
          fill(c,['#91cd35','#fcbd52','#ffbd52','#dfffff','#fff','#ff7624','#f7cf8e','#e9ff89','#fdd1ff'][area]);
        }
      }
      c.restore();
    }

    terrain(c,g,t,scroll) {
      const area = g.level.landscape ?? g.level.area;
      const visible = (x, w = 200) => x+w>scroll && x-w<scroll+1280;
      const prop = (id,x,y,h) => {
        if (visible(x)) sprite(c,'props',id,x,y+6,0,h);
      };
      const set = [[0,1,2],[4,5,7],[8,11,9],[8,1,2],[8,5,9],[11,9,11],[8,11,9],[0,1,2],[8,11,9]][area];
      const startY = g.platforms[0].y;
      if(!g.courier) {
        prop(set[0],34,startY,283);
        prop(set[1],194,startY,68);
        prop(3,315,startY,97);
      }
      let i = 0;
      for (const p of g.platforms) {
        const {x,y,w,base} = p;
        if (x+w < scroll-150 || x > scroll+1430) { i++; continue; }
        if (base && !g.courier) {
          if (x && x+w < g.width) {
            prop(set[i%3],x+81,y,i%3===0 ? 179 : 87);
            if (w>520) prop(set[1],x+w-86,y,76);
          }
          if (w>750 && x+w < g.width && Math.abs(x+w*.65-g.level.camp)>105) {
            prop(set[2],x+w*.65,y,area===2 ? 176 : 91);
          }
          if (x+w===g.width) {
            prop(set[0],g.width-9,y,260);
            prop(set[1],g.arenaX+82,y,83);
            prop(set[2],g.arenaX+402,y,area===2 ? 180 : 86);
          }
        } else if (!g.courier && i%3 === 0) prop(set[1],x+48,y,42);
        else if (!g.courier && i%3 === 1) prop(set[2],x+w-38,y,area===2 ? 78 : 43);

        const surface=area<3?'terrain':'surfaces';
        const [l,top,r,b] = Isle.art.boxes[surface][area<3?area:area-3];
        const height = area<3 ? (base ? 202 : 77) : (base ? 161 : 55);
        const offset = [34,42,13,9,9,8,5,11,4][area]*height/(b-top);
        const topY = y-offset;
        const tex = (a,sw,ox,dw) => {
          c.drawImage(images[surface],a,top,sw,b-top,ox,topY,dw,height);
        };
        const groups = clamp(Math.round(w*(b-top)/height/502),1,3);
        if (area>=3) {
          const n=Math.max(1,Math.round(w/1020));
          for(let j=0;j<n;j++) tex(l,r-l,x+j*w/n-3,w/n+6);
        } else if (groups===3 || w>=height*5.6) tex(l,r-l,x-4,w+8);
        else {
          const [end,start] = cuts[area][groups-1];
          const scale = (w+8)/(end-l+r-start);
          const left = (end-l)*scale;
          tex(l,end-l,x-4,left+.45);
          tex(start,r-start,x-4+left-.45,w+8-left+.45);
        }
        i++;
      }
      for (const s of g.springs) {
        prop(14,s.x,s.y,67-(s.cd ? Math.sin(s.cd/18*Math.PI)*16 : 0));
      }
      const camp = g.level.camp;
      prop(10,camp,g.floor(camp).y,152);
      if (!g.reachedCamp && visible(camp)) {
        glow(c,camp,g.floor(camp).y-158,37,'#ffcb39bb');
        icon(c,7,camp,g.floor(camp).y-160+Math.sin(t*.08)*8,37);
      }
      if (!g.trial && !g.giant && visible(g.gate)) {
        c.save();
        if (!g.open) c.globalAlpha = .57;
        prop(15,g.gate,g.endY,184);
        c.restore();
        if (g.open) {
          glow(c,g.gate,g.endY-79,104+Math.cos(t*.07)*18,'#f0ffffb8');
          ink(c,'进入风门',g.gate,g.endY-208+Math.sin(t*.07)*5,20,'#fff7b9',dark,5);
        } else {
          disk(c,g.gate,g.endY-80,31,'#22263aca');
          c.strokeStyle = gold; c.lineWidth = 5;
          c.beginPath(); c.arc(g.gate,g.endY-83,10,Math.PI,TAU); c.stroke();
          round(c,g.gate-14,g.endY-83,28,21,4,gold);
          disk(c,g.gate,g.endY-74,3,dark);
        }
      }
    }

    loot(c,g,t,scroll) {
      for (const item of g.items) {
        if (item.x < scroll-92 || item.x > scroll+1372) continue;
        const {x,kind,taken} = item;
        if (kind === 'chest') {
          sprite(c,'props',taken?13:12,x,item.y+1,73);
          if (!taken) sparkle(c,x+19,item.y-53,7+Math.sin(t*.12)*4,'#fff9cb');
          continue;
        }
        if (taken) continue;
        const y = item.y+5*Math.sin(t*.063+x*.014);
        if (kind === 'bell') {
          glow(c,x,y,56+Math.sin(t*.08)*9,'#fff976');
          for (let i=0;i<5;i++) {
            const a = i*1.257+t*.029;
            sparkle(c,x+Math.cos(a)*36,y+Math.sin(a)*33,5,'#fff');
          }
          c.save(); c.translate(x,y); c.rotate(.17*Math.sin(t*.072));
          icon(c,5,0,0,49); c.restore();
        } else if (kind === 'coin') {
          const width = 29*(.42+.58*Math.abs(Math.cos(t*.043+x*.012)));
          sprite(c,'icons',4,x,y,width,29,.5,.5);
          if ((t+Math.round(x))%97<12) sparkle(c,x-5,y-9,6,'#fff');
        } else {
          glow(c,x,y,33,'#ffaeae');
          icon(c,6,x,y,40);
        }
      }
    }

    telegraph(c,g,t) {
      if (g.boss) Isle.bossCue(c,g,t);
      for (const z of g.zones) {
        if(z.timer>z.total) continue;
        const r = z.radius, f = 1-z.timer/z.total;
        c.save(); c.translate(z.x,z.y);
        if(['hail','rift','lava'].includes(z.kind)) {
          Isle.dangerCue(c,z,t,f);c.restore();continue;
        }
        if (z.kind === 'bolt') {
          c.fillStyle = gradient(c,-500,500,'#ff294600','#f71a4d63');
          c.fillRect(-r,-500,r*2,500);
          c.setLineDash([8,8]);
          c.strokeStyle = '#ff4867'; c.lineWidth = 2;
          c.strokeRect(-r,-500,r*2,500); c.setLineDash([]);
          ink(c,'!',0,-170,38,'white','#da1d39',6);
        }
        c.scale(1,.23);
        disk(c,0,0,r,'#ff303462'); ring(c,0,0,r,'#ff3838',6); ring(c,0,0,r*f,'#fff6ad',6);
        c.restore();
      }
      for (const e of g.enemies) {
        if (e.state!=='warn') continue;
        if (e.move==='seed' || e.move==='sting' || e.move==='shock') {
          const wave = e.move==='shock';
          c.save();
          c.translate(wave ? e.x : e.x+e.dir*e.def.w*.34,wave ? e.ground.y-22 : e.y-e.def.h*.58);
          c.setLineDash([9,8]);
          for (const a of wave ? [e.dir>0 ? 0 : Math.PI] : e.angles) {
            const reach = wave ? 410 : 160;
            c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(a)*reach,Math.sin(a)*reach);
            c.lineWidth=6; c.strokeStyle='#b11e2ba6'; c.stroke();
            c.lineWidth=2; c.strokeStyle='#fff3a6'; c.stroke();
          }
          c.restore();
          continue;
        }
        if (!['dive','punch','rush'].includes(e.move)) continue;
        c.save();
        c.lineWidth = e.def.boss ? 34 : 17;
        c.lineCap = 'round'; c.strokeStyle = '#ff222948';
        c.beginPath(); c.moveTo(e.x,e.y-22); c.lineTo(e.targetX,e.targetY-25); c.stroke();
        c.setLineDash([16,10]); c.lineWidth=3; c.strokeStyle='#fff2a3'; c.stroke();
        c.restore();
      }
    }

    enemy(c,e,t) {
      const {w,h,boss,row,sheet} = e.def;
      if(e.crystal) {
        glow(c,e.x,e.y-50,86,'#08e1ff');
        sprite(c,'goods',11,e.x,e.y,103,106);
        bar(c,e.x-42,e.y-125,84,10,e.hp/e.maxHp,['#aff4ff','#3c83db']);
        return;
      }
      if(e.marked) {
        glow(c,e.x,e.y-h*.5,89,'#ff3864ae');
        ink(c,'◆',e.x,e.y-h-61,25,'#fc535c','#fff2da',4);
      }
      const warn = e.state === 'warn';
      const strike = e.state === 'act';
      const walk = boss && e.state==='idle' && e.walking;
      let frame = Math.floor(t/(e.def.flying?6:14))%2;
      if (boss) frame = walk ? Math.floor(e.stride/16)%4 : warn ? 1 : strike ? 2 : 0;
      else if (e.hit) frame = 3;
      else if (strike || (warn && e.kind!=='sprout')) frame = 2;
      else if (warn) frame = 1;
      else if (e.kind==='sprout' && t%56>6) frame = 0;
      const giant=e.def.giant;
      const atlas=walk && !giant ? sheet+'-walk' : sheet;
      if(giant && e.state==='rest' && e.opening) frame=3;
      if(giant && strike && e.move==='crater' && e.timer>6) frame=1;
      const index = giant ? row*8+(walk?4:0)+frame : row*(boss && !walk ? 3 : 4)+frame;
      const [l,a,r,b] = Isle.art.boxes[atlas][index];
      const scale = giant ? h/304 : Math.min(w/(r-l),h/(b-a));
      const ww = (r-l)*scale, hh = (b-a)*scale;
      const lift = e.stagger>0 ? Math.sin(Math.PI*e.stagger/10)*15 : 0;
      const y = e.y - (e.def.flying ? (h-hh)/2 : 0) - lift;
      if (!e.def.flying || boss) shadow(c,e.x,e.ground.y,w*.47);
      c.save();
      c.translate(Math.round(e.x),Math.round(y));
      c.scale(walk ? -Math.sign(e.vx) : -e.dir,1);
      if (e.phase) glow(c,0,-hh*.45,w*.8,'#ff430fa2');
      if (e.burn) glow(c,0,-25,w*.72,'#ff6108b0');
      if (warn) glow(c,0,-hh*.5,w*.82,'#ff3015bf');
      if (e.hit>3) c.filter = 'brightness(1.7)';
      if (e.cold && !e.hit) c.filter = 'hue-rotate(55deg) brightness(1.1)';
      if (warn) c.translate(-3+Math.sin(t*2)*2,0);
      sprite(c,atlas,index,0,0,ww,hh);
      c.restore();
      if (e.def.mature) {
        bar(c,e.x-43,y-hh-17,86,11,e.hp/e.maxHp,['#ffcd49','#e3481a']);
        ink(c,'◆',e.x-44,y-hh-12,15,'#ffce55','#713508',3);
      } else if (!boss && e.hp<e.maxHp) bar(c,e.x-31,y-hh-14,62,9,e.hp/e.maxHp,['#ff9170','#f23843']);
      if (warn) {
        const top = y-hh-(boss ? 27 : 32);
        disk(c,e.x,top,17,'#882021');
        disk(c,e.x,top,15,'#f73b2b');
        c.beginPath(); c.arc(e.x,top,16,-Math.PI/2,TAU*(1-e.timer/e.duration)-Math.PI/2);
        c.strokeStyle='#fff79a'; c.lineWidth=4; c.stroke();
        ink(c,'!',e.x,top-1,23,'white',dark,0);
      }
    }

    hero(c,p,t) {
      let frame = 4;
      if (!p.hp || p.hit>4) frame = 13;
      else if (p.ult) frame = 15;
      else if (p.dash) frame = 12;
      else if (p.plunge) frame = p.hero ? 7 : 11;
      else if (p.skill) frame = p.hero ? 14 : [8,9,10,14][Math.floor(t/2)%4];
      else if (p.action==='tech') frame=p.hero===3?10:14;
      else if (p.action==='attack') {
        const f = 1-p.actionTime/p.duration;
        if(p.hero>=2) frame=f<.2?8:f<.8?(p.chain===3?10:9):11;
        else if (p.hero) frame = f<.17 ? 9 : f<.39 ? 10 : f<.84 ? 11 : 8;
        else if (f<.2) frame = p.chain===2 ? 5 : 8;
        else if (p.chain===1) frame = f<.69 ? 9 : 11;
        else if (p.chain===2) frame = 10;
        else frame = f<.62 ? 14 : 11;
      } else if (!p.ground) frame = p.vy<0 ? 6 : 7;
      else if (Math.abs(p.vx)>.6) frame = Math.floor(p.stride)%4;
      else if (p.chainTime>1) frame = 5;
      const onGround = p.ground || this.game.floor(p.x);
      if (p.x >= onGround.x && p.x <= onGround.x+onGround.w) {
        shadow(c,p.x,onGround.y,Math.max(13,36-(onGround.y-p.y)*.06));
      }
      if (p.energy>=100) glow(c,p.x,p.y-50,86+Math.sin(t*.1)*8,'#fff99484');
      if (p.ward || p.guard || p.petGuard) {
        const r = 67+Math.sin(t*.075)*2;
        const sheen = c.createRadialGradient(p.x,p.y-54,32,p.x,p.y-54,r);
        sheen.addColorStop(0,'#8cf8ff00'); sheen.addColorStop(.83,'#82f8ff22'); sheen.addColorStop(1,'#97ffff9c');
        disk(c,p.x,p.y-54,r,sheen);
        ring(c,p.x,p.y-54,r,'#fff9bbbc',1.6);
        for (let i=0;i<3;i++) {
          const a=t*.036+i*TAU/3;
          sparkle(c,p.x+r*Math.cos(a),p.y-54+r*Math.sin(a),8,'#fffacc');
        }
      }
      if (p.ult) glow(c,p.x,p.y-62,210,'#ffff9e');
      if (p.dash) glow(c,p.x,p.y-59,96,'#a4faffb5');
      c.save();
      c.translate(Math.round(p.x),Math.round(p.y));
      c.scale(p.dir,1);
      if (p.inv && !p.dash && !p.ult && !p.skill && t%10<4) c.globalAlpha=.62;
      this.drawPose(c,p.hero,frame);
      c.restore();
    }

    drawPose(c,hero,frame) {
      const g=this.game,p=g.profile?.hero===hero ? g.profile : {hero};
      Isle.Wardrobe.draw(c,p,frame,this.settings.motion?g.tick:0);
    }

    projectiles(c,g,t) {
      for (const s of g.shots) {
        c.save();
        c.translate(s.x,s.y);
        c.rotate(Math.atan2(s.vy,s.vx));
        if (['blade','wind','ice','nova','meteor','leaf','snow','cog','lance','bubble','acorn'].includes(s.type)) {
          Isle.paintShot(c,s,t);
        } else if (s.type === 'star') {
          const trail = c.createLinearGradient(-221,0,0,0);
          trail.addColorStop(0,'#dd8fff00'); trail.addColorStop(.67,'#a83affab'); trail.addColorStop(1,'#fffefb');
          c.beginPath(); c.moveTo(-226,0); c.lineTo(0,-10); c.lineTo(0,10); c.closePath(); fill(c,trail);
          const core = c.createLinearGradient(-153,0,0,0);
          core.addColorStop(0,'#ffdbfd00'); core.addColorStop(1,'#fffdab');
          c.fillStyle=core; c.fillRect(-154,-2,155,4);
          glow(c,0,0,29,'#fbbeff');
          c.beginPath(); c.moveTo(17,0); c.lineTo(-15,-9); c.lineTo(-9,0); c.lineTo(-15,9); c.closePath();
          fill(c,'#fff6b1'); c.strokeStyle='#6d2bb5'; c.lineWidth=2; c.stroke();
          sparkle(c,-10,0,13,'white');
        } else if (s.type === 'arrow') {
          const grad = c.createLinearGradient(-90,0,6,0);
          grad.addColorStop(0,'#9540ff00'); grad.addColorStop(.84,'#d481ff'); grad.addColorStop(1,'#fff');
          c.fillStyle=grad;
          c.beginPath(); c.moveTo(-104,0); c.lineTo(-3,-s.size*.43); c.lineTo(3,s.size*.43); c.closePath(); c.fill();
          glow(c,-12,0,s.size*1.4,'#fff2bece');
          round(c,-40,-2,42,4,2,'#fff4ba','#643495',1.8);
          c.beginPath(); c.moveTo(-9,-7); c.lineTo(9,0); c.lineTo(-9,7); c.closePath();
          fill(c,'#fff49e'); c.stroke();
        } else if (s.type==='spark') {
          glow(c,0,0,24,'#ffd000');
          sparkle(c,0,0,13,'white');
        } else if (s.type==='seed' || s.type==='sting') {
          const seed=s.type==='seed';
          glow(c,0,0,31,seed ? '#acff28' : '#ff9814');
          c.beginPath(); c.moveTo(13,0); c.lineTo(-12,-9); c.lineTo(-7,0); c.lineTo(-12,9); c.closePath();
          fill(c,seed ? '#b4ff3f' : '#ffbf32'); c.strokeStyle='#672e24'; c.lineWidth=2.5; c.stroke();
          disk(c,0,0,3,'#fff');
        } else if (s.type==='wave') {
          c.rotate(t*.17);
          glow(c,0,0,53,'#ff7745');
          disk(c,0,0,26,'#ff4e2b'); ring(c,0,0,26,'#ffe75d',4);
          sparkle(c,0,0,24,'#fff394');
        } else {
          glow(c,0,0,43,'#ff1c8a');
          if (s.type==='fireball') { c.rotate(3.92); icon(c,10,0,0,48); }
          else {
            disk(c,0,0,s.size,'#9829d9');
            ring(c,0,0,s.size,'#fff197',3);
            disk(c,0,0,s.size*.54,'#fff');
          }
        }
        c.restore();
      }
    }

    update(events) {
      const g = this.game;
      this.shake = Math.max(0,this.shake-.87);
      this.effects = this.effects.filter(e => e.start+e.duration > g.tick);
      this.dust = this.dust.filter(d => {
        d.x += d.vx; d.y += d.vy; d.vy += d.gravity;
        d.rotate += .2;
        return --d.time>0;
      });
      for (const e of events) {
        const {type,x,y} = e;
        const fx = (duration,back=false) => this.effects.push({...e,start:g.tick,duration,back});
        const scatter = (count,colors,speed,mode='star') => {
          const num = this.settings.motion ? count : Math.ceil(count/3);
          for (let i=0;i<num && this.dust.length<225;i++) {
            const a = Math.random()*TAU, v = speed*(.35+Math.random()*.65);
            const time = Math.floor(13+Math.random()*15);
            this.dust.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.55,rotate:a,mode,
              r:Math.random()*5+3,time,total:time,gravity:mode==='smoke' ? -.018 : .21,color:colors[i%colors.length]});
          }
        };
        switch (type) {
          case 'jump': case 'land': case 'dash':
            scatter(6,['#fafff7','#ffefcd'],2.4,'smoke'); break;
          case 'double': case 'spring': fx(19,true); scatter(8,['#fff','#76e4ff'],4); break;
          case 'text': fx(48); break;
          case 'prize': this.toast(e.text,105,e.color); break;
          case 'glow': scatter(26,['#8cffee','#fff9ac','#fff'],5); break;
          case 'level': this.toast(e.text,140,'#94ffcf'); scatter(32,['#ccff75','#ffe752','#fff'],6); break;
          case 'drop': fx(57); scatter(12,[Isle.RPG.QUALITY[e.item.rank].color,'white'],4); break;
          case 'fist': fx(12); scatter(9,['#ffd84e','#ff5324'],5); break;
          case 'frozen': fx(23); scatter(17,['#49dfff','white','#0092fa'],6); break;
          case 'impact': fx(10); scatter(e.crit?15:8,['#fff','#ffe538','#ff9745'],7); break;
          case 'trail': fx(12,true); break;
          case 'slash': case 'spin': fx(13); break;
          case 'shoot': case 'rush': scatter(6,['#ff7f5f','#ffeffb'],4); break;
          case 'hurt': this.shake=7; scatter(10,['#ff6159','#ffdb75'],5); fx(12); break;
          case 'coin': scatter(4,['#fff','#ffd648'],2.6); break;
          case 'starHit': scatter(10,['#fce2ff','#ee73ff','#fff8a6'],6); break;
          case 'ward':
            this.toast('风铃集齐！伙伴会替你挡下一次攻击',150);
            scatter(25,['#c7ffff','#ffed85','#fff'],6); break;
          case 'shield':
            this.toast('抵挡了一次攻击！',95,'#99fff6');
            scatter(27,['#fffbab','#42edff','#fff'],8); fx(19); break;
          case 'heart': case 'revive': scatter(20,['#ffa29a','#fff','#70eb95'],5); break;
          case 'defeat':
            this.shake = e.boss ? 12 : 3;
            scatter(e.boss ? 72 : 16,['#ffffff','#fff3b0','#ffc444'],e.boss?13:6);
            fx(24); break;
          case 'hail': case 'rift': case 'lava':
            fx(19);scatter(8,e.type==='lava'?['#ff941f','#ffef33']:['#c1eaff','#fff'],5);break;
          case 'bolt': case 'starfall': case 'quake': case 'slam':
            this.shake = e.type==='starfall'?3:6;
            scatter(18,['#fff','#ffb846','#78ecff'],6); fx(18); break;
          case 'evolve':
            this.toast('伙伴进化 · '+e.text,180,'#fff29d');
            scatter(50,['#fff4a6','#fff','#8cffee'],7);break;
          case 'petSkill': fx(65);scatter(17,['#80f5ff','#ffefaa','#fff'],5);break;
          case 'chest': case 'bell': case 'bonus': case 'perfect': case 'ready':
            fx(61); scatter(20,['#fff','#ffec82','#ffa537'],6); break;
          case 'arena':
            this.toast(e.boss ? MONSTERS[e.boss].name+'  ·  '+MONSTERS[e.boss].hint : '击败守卫，打开风门',165);
            break;
          case 'ultimate': fx(58,true); scatter(45,['white','#fff685','#9affee'],9); break;
          case 'rage': this.toast('二阶段  ·  '+e.text,166,'#ffb2a1'); break;
          case 'round': this.toast('第 '+(e.round+1)+' 战胜利  ·  下一战恢复 25 生命',70); break;
          case 'portal':
            this.toast('风门开启！向右前进',180);
            scatter(40,['white','#96fffc','#ffe47e'],8); break;
        }
      }
    }

    paintFx(c,t,back) {
      if (!back) {
        c.save();
        for (const d of this.dust) {
          c.globalAlpha = Math.min(1,d.time*.1);
          const r = d.r*d.time/d.total;
          if (d.mode==='star') sparkle(c,d.x,d.y,r*1.55,d.color);
          else { c.globalAlpha *= .62; disk(c,d.x,d.y,r*1.6,d.color); }
        }
        c.restore();
      }
      for (const e of this.effects) {
        if (e.back!==back) continue;
        const f = (t-e.start)/e.duration;
        const fade = 1-f;
        c.save();
        c.translate(e.x,e.y);
        c.globalAlpha = Math.min(1,fade*2.2);
        switch (e.type) {
          case 'drop': {
            const {item}=e;
            const yy=-Math.sin(Math.min(1,f*1.5)*Math.PI)*58-36;
            glow(c,0,yy,63,Isle.RPG.QUALITY[item.rank].color);
            const [sheet,frame]=Isle.Wardrobe.tile(item);
            const [l,a,r,b]=Isle.art.boxes[sheet][frame];
            const scale=52/Math.max(r-l,b-a),dye=Isle.Wardrobe.dye(item);
            if(dye) c.filter='hue-rotate('+dye+'deg)';
            sprite(c,sheet,frame,0,yy,(r-l)*scale,(b-a)*scale,.5,.5);
            break;
          }
          case 'fist':
            c.scale(e.dir,1);
            if(e.up) c.rotate(-.97);
            glow(c,33*f,0,80*fade,'#ff6915');
            ring(c,44*f,0,12+f*50,'#ffce4c',9*fade); break;
          case 'frozen': {
            const radius=(e.small?88:254)*Math.sqrt(f);
            c.scale(1,.65);
            ring(c,0,0,radius,'#26dfff',13*fade);
            for(let i=0;i<11;i++) {
              c.rotate(TAU/11);
              sparkle(c,radius,0,fade*41,'#ceffff');
            }
            break;
          }
          case 'text': {
            const size = (e.crit ? 32 : 24)*(1+.28*Math.sin(Math.min(1,f*5)*Math.PI));
            ink(c,e.text,0,-16-64*f,size,e.color,dark,5); break;
          }
          case 'trail':
            c.globalAlpha = .35*fade;
            c.scale(e.dir,1); this.drawPose(c,e.hero,12);
            break;
          case 'double': case 'spring':
            c.scale(1,.27); ring(c,0,0,19+61*f,'#a8faff',9*fade); ring(c,0,0,12+42*f,'#fff',5*fade); break;
          case 'slash': case 'spin': {
            const flip = e.chain===2 ? -1 : 1;
            const spin = e.type==='spin';
            const radius = spin ? 195 : e.radius;
            c.scale(e.dir,flip*(spin ? .47 : .78));
            c.rotate(spin ? f*5 : (f-.5)*1.55);
            const main = e.chain === 3 || spin ? '#fd8f12' : '#29cbe9';
            const start = spin ? -2.7 : -1.08, end = spin ? 1.75 : 1.05;
            c.globalAlpha = fade*.85;
            const grad = c.createRadialGradient(0,0,4,0,0,radius);
            grad.addColorStop(0,'#ffffff00'); grad.addColorStop(.81,main+'53'); grad.addColorStop(1,main);
            c.beginPath(); c.arc(0,0,radius,start,end);
            c.quadraticCurveTo(radius*.75,-13,radius*Math.cos(start),radius*Math.sin(start)); c.fillStyle=grad; c.fill();
            c.lineCap = 'round';
            for (let i=0;i<3;i++) {
              c.strokeStyle = [main,'#fffffb','#fff7b3'][i];
              c.lineWidth = [21,10,3][i]*fade;
              c.beginPath(); c.arc(0,0,radius-i*i*6,start+i*.07,end); c.stroke();
            }
            break;
          }
          case 'impact':
            c.rotate(f*2); sparkle(c,0,0,47*fade,'#fff'); break;
          case 'shield': ring(c,0,0,52+78*f,'#a7fff4',10*fade); break;
          case 'hurt': ring(c,0,29,43+31*f,'#ff4821',8*fade); break;
          case 'defeat': {
            c.globalAlpha=.71*fade;
            const m = MONSTERS[e.kind];
            c.rotate(f*.52);
            const id = m.giant ? m.row*8+3 : m.row*(m.boss?3:4)+(m.boss?0:3);
            sprite(c,m.sheet,id,0,-Math.sin(Math.PI*f)*48,m.w,m.h,.5,.5);
            break;
          }
          case 'hail': case 'rift': case 'lava': Isle.dangerFx(c,e,f); break;
          case 'starfall': case 'bolt': {
            const friendly = e.type==='starfall';
            c.globalAlpha = fade;
            glow(c,0,0,108,friendly?'#4ffcff':'#ff3636');
            const points = [];
            for (let i=0;i<=14;i++) points.push([i ? Math.sin(t*.82+i*33.2)*28 : 0,-i*51]);
            c.beginPath(); for (const [x,y] of points) c.lineTo(x,y);
            c.strokeStyle=friendly?'#3fb1ff':'#ff4377'; c.lineWidth=20*fade; c.stroke();
            c.strokeStyle='#fff'; c.lineWidth=9*fade; c.stroke(); break;
          }
          case 'quake': case 'slam':
            c.scale(1,.35);
            ring(c,0,0,(e.radius||158)*Math.sqrt(f),e.type==='slam'?'#43d9ff':'#ff4b3f',27*fade);
            ring(c,0,0,(e.radius||158)*Math.sqrt(f),'#fff5bc',11*fade); break;
          case 'ultimate':
            c.globalAlpha *= .72;
            glow(c,0,0,480,'#ffde45'); c.rotate(f*Math.PI);
            for(let i=0;i<14;i++) {
              const a=i*TAU/14;
              sparkle(c,Math.cos(a)*(60+f*320),Math.sin(a)*(60+f*320),15,'#fff');
            }
            ring(c,0,0,65+f*300,'#fff6c5',7*fade); break;
          case 'petSkill':
            ring(c,0,0,62*Math.sqrt(f),'#fff5b9',6*fade);
            ink(c,e.text,0,-39-45*f,22,'#87fff3','#233254',5);break;
          default: {
            const labels = {bell:'风铃  '+e.count+' / 3',chest:'金币 +20',perfect:'完美闪避',ready:'合击就绪',bonus:e.text};
            ink(c,labels[e.type],0,-38-62*f,23,'#ffef7f','#66310c',5);
          }
        }
        c.restore();
      }
    }


    resonance(c,g) {
      const p = g.players[0];
      if (!p.ult) return;
      if (!this.settings.motion) {
        ink(c,'风铃共鸣',640,133,30,'#fff7aa','#893c09',6);
        return;
      }
      const f = 1-p.ult/56;
      const visibility = Math.min(1,f*6,(1-f)*4);
      const color = p.hero?'#6833a2':'#a33512';
      const highlight = p.hero?'#d9a6ff':'#ffbd3a';
      const side = p.x-g.camera>630 ? -1 : 1;
      const offset = (1-visibility)**2*790*side;
      const center = side===1?802:473;
      c.save();
      c.globalAlpha = visibility*.31;
      c.fillStyle='#130929'; c.fillRect(0,0,1280,720);
      c.globalAlpha=visibility;
      c.translate(center+offset,p.y<217 ? 392 : 197);
      c.rotate(-.055);
      c.save();
      c.beginPath(); c.moveTo(-405,-76); c.lineTo(406,-76);
      c.lineTo(334,76); c.lineTo(-477,76); c.closePath();
      const bg = c.createLinearGradient(-414,0,339,0);
      bg.addColorStop(0,color+'00'); bg.addColorStop(.3,highlight);
      bg.addColorStop(.48,color); bg.addColorStop(.77,'#292353'); bg.addColorStop(1,color+'00');
      fill(c,bg);
      c.clip();
      for(let i=0;i<27;i++) {
        const start = (f*1690+i*287)%960-621;
        c.fillStyle=['#ffda8055','#fffffe60','#7ef9ff42'][i%3];
        c.fillRect(start,(i*21)%150-75,83+i%6*25,1+i%3);
      }
      for (const line of [-76,74]) {
        c.fillStyle=highlight; c.fillRect(-305,line,589,4);
        c.fillStyle='#ffffff'; c.fillRect(-251,line+2,493,2);
      }
      const portrait = p.hero ? [843,88,607,458] : [104,91,544,411];
      if(p.hero>=2) sprite(c,'duo',p.hero-2,-207+f*24,190,310,310);
      else c.drawImage(images.heroes,...portrait,-331+f*24,-84,291,220);
      c.restore();
      sprite(c,...Isle.RPG.petArt(g.pet.id??16,g.pet.grown),251-f*23,3,157,0,.5,.5);
      ink(c,'风 铃 共 鸣',56,4,42,'#fff4a6','#321a50',9);
      for (let j=0;j<11;j++) sparkle(c,j*57-318,j%2?70:-71,4+Math.sin(9*f+j)*4,'#fff');
      c.restore();
    }

    hud(c,g,t) {
      const p = g.players[0];
      const ready = p.energy>=100;
      c.save();
      const overlap = (x,w) => p.y<198 && Math.abs(p.x-g.camera-x)<w ? .23 : 1;
      c.globalAlpha = overlap(169,207);
      round(c,41,23,276,70,19,panel,'#421e16',3);
      round(c,43,25,272,66,17,'transparent','#ffdb88',2);
      const label=g.profile?.name || p.def.name;
      ink(c,label,113,44,Math.min(20,103/Array.from(label).length),'#fff9db',dark,3,'left');
      if (p.skillCD) {
        round(c,325,96,68,29,14,dark,'#ffdf9a',1);
        icon(c,p.hero ? 11 : 10,341,110,22);
        ink(c,(Math.ceil(p.skillCD/6)/10).toFixed(1),370,110,16,'#bdefff',dark,3);
      }
      ink(c,Math.ceil(p.hp)+' / '+p.maxHp,299,44,16,'#fff',dark,2,'right');
      bar(c,104,57,198,15,p.hp/p.maxHp,['#ff8855','#e83047']);
      bar(c,104,74,198,11,p.energy/100,ready ? ['#fff888','#ff9a24'] : ['#75fff2','#04a2c2']);
      disk(c,67,57,45,'#542e23');
      disk(c,67,57,42,gradient(c,15,84,'#fff8be','#ffa530'));
      disk(c,67,57,37,['#63d6e6','#c4a3ff','#92e6de','#ffa276'][p.hero]);
      c.save(); c.beginPath(); c.arc(67,57,37,0,TAU); c.clip();
      let face=p.hero;
      if(this.settings.motion) {
        if(!p.hp || p.hit>0) face+=8;
        else if(p.ult || p.skill || p.action==='tech') face+=4;
        else if(t%237>=231) face+=12;
      }
      sprite(c,'expressions',face,66,g.r?53:57,66,0,.5,.5);
      c.restore();
      ring(c,67,57,38,'#884720',2);
      icon(c,5,100,82,21);
      if(g.r) Isle.paintStats(c,g,p);
      if (g.charm) {
        round(c,26,115,126,36,18,panel,'#ffdc91',2);
        icon(c,CHARMS[g.charm].icon,46,132,28);
        ink(c,CHARMS[g.charm].name,103,132,17,'#fff',dark,2);
      }
      c.globalAlpha = overlap(640,250);
      if (g.trial && g.interlude) {
        ink(c,'准备下一战',640,53,28,gold,dark,4);
      } else if (g.boss?.hp>0) {
        const e = g.boss;
        ink(c,e.def.name+'  ·  '+(e.phase?'二阶段':'一阶段'),640,36,22,'#fff9d4',dark,5);
        const signature=Isle.patterns[e.kind][3+e.phase][0];
        if((e.def.giant || e.move===signature) && (e.state==='warn'||e.state==='act')) {
          ink(c,e.def.moves?.[e.move] ?? e.def.signature,640,88,17,'#ffe894',dark,4);
        }
        bar(c,422,58,436,19,e.hp/e.maxHp,e.phase?['#ff77bd','#a31467']:['#ff8a6b','#c11a4c']);
        ink(c,Math.ceil(e.hp/e.maxHp*100)+'%',640,68,14,'#fff',dark,3);
      } else {
        round(c,524,19,232,57,24,panel,'#ffdf99',2);
        renderStage(c,g.level.name,g.stage);
        bar(c,552,58,176,8,p.x/g.width,['#fff887','#ff9b21']);
        disk(c,555+clamp(p.x/g.width,0,1)*171,62,4,'#fff6c2');
      }
      c.globalAlpha = overlap(1090,181);
      if(g.giant) {
        round(c,963,26,220,44,22,panel,'#ffdf99');
        ink(c,g.level.name+' · '+Isle.stopwatch(g.tick),1073,48,20,gold,dark,2);
      } else if (g.trial || g.rift) {
        round(c,951,26,238,44,22,panel,'#ffdf99');
        icon(c,1,972,47,34);
        ink(c,(g.rift?g.round:g.round+1)+'/3',1016,48,21,'#fff',dark,2);
        ink(c,g.rift?'第 '+g.rift+' 层':Isle.stopwatch(g.clock),1114,48,21,gold,dark,2);
      } else {
        round(c,1089,26,100,44,22,panel,'#ffdf99');
        icon(c,5,1108,47,37);
        ink(c,g.bells+'/3',1150,48,21,'#fff',dark,2);
        if (p.ward) icon(c,12,1182,66,30);
      }
      c.globalAlpha = 1;
      if (g.combo>=3) {
        const pop = 1+.18*Math.max(0,g.comboTime-100)/10;
        c.save(); c.translate(1185,115); c.rotate(-.07);
        ink(c,g.combo,0,0,36*pop,'#ffe34c','#5d210e',6);
        ink(c,'连击',49,4,19,'#fff','#5d210e',5);
        c.restore();
      }
      if (!p.ult && this.message) {
        const {start,duration,text,tone} = this.message;
        const remaining=duration-(t-start);
        if (remaining>0 && p.y>281) {
          c.save();
          c.globalAlpha = Math.min(1,remaining/20);
          const width = Math.max(223,[...text].length*18+64);
          round(c,640-width/2,99,width,40,20,'#192744d9','#ffffff9e',1.5);
          ink(c,text,641,119,17,tone,dark,1);
          c.restore();
        }
      }
      c.restore();
    }
  }
  Isle.Renderer = Renderer;
  Isle.draw={ink,round,bar,glow,ring,disk,shadow,sparkle,gradient,icon};
})();
