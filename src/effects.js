(() => {
  'use strict';
  const I=globalThis.Isle;
  const {ink,round,bar,glow,ring,disk,shadow,sparkle,gradient,icon}=I.draw;
  const {sprite}=I.art;
  const pi=Math.PI;
  const dark='#1c2942';
  function paintShot(c,s,t) {
    const type=s.type,r=s.size;
    if(type==='bubble') {
      glow(c,0,0,r*1.6,'#97e9ff');
      disk(c,0,0,r,'#6a64d4b5');
      ring(c,0,0,r,'#572378',3);
      ring(c,0,0,r-2,'#ffbfff',2);
      disk(c,-r*.33,-r*.38,r*.24,'white');
    } else if(type==='acorn') {
      c.rotate(t*.1); c.fillStyle='#ea8c2a';
      c.beginPath(); c.ellipse(0,0,14,19,0,0,2*pi); c.fill();
      c.strokeStyle='#633618'; c.lineWidth=3; c.stroke();
      round(c,-17,-14,34,12,6,'#924415','#4d291e',3);
      round(c,-2,-22,5,9,2,'#ffc46e','#673211',2);
    } else if(type==='blade' || type==='wind') {
      glow(c,0,0,r*1.7,'#51d4ff');
      for (const [i,col] of ['#167cfd','#79fcff','#fff'].entries()) {
        c.beginPath(); c.arc(-r,0,r*1.36-i*3,-1.1,1.1);
        c.lineWidth=14-i*4; c.strokeStyle=col; c.stroke();
      }
    } else if (type==='lance') {
      c.scale(1,.42); glow(c,-58,0,104,'#ce84ff');
      c.beginPath(); c.moveTo(-133,0); c.lineTo(1,-9); c.lineTo(26,0); c.lineTo(1,9);
      c.fillStyle='#fff7c4'; c.fill(); sparkle(c,0,0,41,'white');
    } else if (type==='leaf') {
      c.rotate(t*.21);
      for (let j=0;j<3;j++) {
        c.rotate(2*pi/3);
        c.beginPath(); c.ellipse(11,0,15,6,.4,0,pi*2);
        c.fillStyle='#adf330'; c.fill();
        c.strokeStyle='#225c21'; c.lineWidth=2; c.stroke();
      }
    } else if (type==='cog') {
      if(s.frozen) {
        ring(c,0,0,24,'#71faff',3);
        c.globalAlpha=.64;
      }
      c.rotate(t*.1);
      for(let j=0;j<8;j++) { c.rotate(pi/4); round(c,-4,-19,8,12,2,'#ffc354','#994825'); }
      disk(c,0,0,14,'#fb9628'); ring(c,0,0,12,'#fff2ad',3); disk(c,0,0,6,'#77301d');
    } else {
      const friendly=!!s.owner;
      glow(c,0,0,r*2.8,friendly?'#2cddff':'#ff5084');
      c.rotate(t*.1);
      disk(c,0,0,r*.8,friendly?'#63daff':'#eaffff');
      ring(c,0,0,r*.8,friendly?'#188bfa':'#b22c5e',2.6);
      sparkle(c,0,0,r,'#ffffff');
    }
  }
  function bossCue(c,g,t) {
    const e=g.boss;
    if(!e?.hp) return;
    const active=e.state==='warn' || e.state==='act';
    const y=e.y-e.def.h*.5;
    c.save();
    if(e.opening) {
      glow(c,e.x,y,166,'#ffe645b5');
      for(let i=0;i<3;i++) {
        const a=i*2*pi/3+t*.09;
        sparkle(c,e.x+62*Math.cos(a),e.y-e.def.h-25+13*Math.sin(a),15,'#fff689');
      }
    }
    if(active && e.move==='pincer' && (e.state==='warn' || e.timer>40 || e.phase && e.timer>2)) {
      for(const d of [-1,1]) {
        const x=d===1 ? g.arenaX+26 : g.width-26, y=g.endY-(d===e.lowSide?32:185);
        glow(c,x,y,48,'#2bbdff');
        sparkle(c,x,y,21+Math.sin(t*.18)*5,'#fff');
        c.beginPath(); c.moveTo(x,y); c.lineTo(x+d*270,y);
        c.setLineDash([10,7]); c.strokeStyle='#b7faff'; c.lineWidth=4; c.stroke();
      }
    }
    if(active && e.move==='mirror') {
      glow(c,e.reflection,y,159,'#98adffae');
      c.save();c.globalAlpha=.58;c.translate(e.reflection,e.y);
      c.scale(e.dir,1); sprite(c,e.def.sheet,e.def.row*3+(e.state==='warn'?1:2),0,0,e.def.w,e.def.h);
      c.restore();
      ink(c,'月影',e.reflection,e.y-e.def.h-20,19,'#dcadff');
      if(e.state==='warn') for(const x of [e.x,e.reflection]) {
        c.beginPath(); c.moveTo(x,e.y-e.def.h*.58); c.lineTo(e.targetX,e.aimY);
        c.strokeStyle='#ffedefce'; c.setLineDash([8,8]); c.lineWidth=3; c.stroke();
      }
    }
    if(e.move==='snow' && e.snowTime>=t) {
      c.fillStyle=gradient(c,g.endY-395,395,'#22d4ae00','#17ffcabe');
      c.fillRect(e.gap-128,g.endY-395,256,395);
      ink(c,'避风口',e.gap,g.endY-207,23,'#b9fff5','#064f5b');
      for(let i=-1;i<=1;i++) ink(c,'⌄',e.gap+i*53,g.endY-148+5*Math.cos(t*.083),40,'#fff','#145855');
    }
    if(e.state==='warn' && ['parry','surf'].includes(e.move)) {
      const col=e.counter?'#ff714a':'#63fece';
      c.save();c.translate(e.x,y); c.scale(e.dir,1);
      c.beginPath();c.arc(0,0,119,-1.1,1.1);
      c.strokeStyle='#152c51'; c.lineWidth=13; c.stroke();
      c.strokeStyle=col; c.lineWidth=8; c.stroke();c.restore();
      ink(c,e.counter?'反击！':'正面格挡',e.x,e.y+30,21,col);
    }
    c.restore();
  }
  function dangerCue(c,z,t,f) {
    const r=z.radius, snow=z.kind==='hail', gate=z.kind==='rift';
    const col=snow?'#7edfff':gate?'#e06bff':'#ff5a21';
    const height=snow||gate ? 500 : 97;
    c.fillStyle=gradient(c,-height,height,col+'00',col+'99');
    c.fillRect(-r,-height,2*r,height);
    if(snow || gate) {
      c.setLineDash([8,7]); c.strokeStyle=col;c.lineWidth=3;
      c.strokeRect(-r,-height,2*r,height);c.setLineDash([]);
      if(gate) {
        c.save(); c.translate(0,-245); c.scale(.56,1);
        disk(c,0,0,51,'#331260cc');ring(c,0,0,53,'#ff8ffc',6);c.restore();
        sparkle(c,0,-245,24+8*f,'#fff4bb');
      } else {
        for(let i=0;i<11;i++) {
          sparkle(c,((i*53)%207-105)*r/128,-477+(t*3+i*47)%430,10,'#e9fdff');
        }
      }
    }
    c.strokeStyle='#451734'; c.lineWidth=10;
    c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.stroke();
    c.strokeStyle='#ff3555';c.lineWidth=6;c.stroke();
    c.beginPath();c.moveTo(-r*f,0);c.lineTo(r*f,0);c.strokeStyle='#ffedaa';c.stroke();
  }
  function dangerFx(c,e,f) {
    const r=e.radius, fade=1-f;
    if(e.type==='rift') {
      c.rotate((e.x%2 > 1 ? 1 : -1)*.18);
      c.fillStyle=gradient(c,-588,658,'#7422c200','#f635ff');
      c.fillRect(-r*fade,-588,r*2*fade,658);
      round(c,-9*fade,-505,18*fade,534,8,'#fff7ff');
    } else if(e.type==='lava') {
      for(let i=-2;i<=2;i++){
        const h=(i%2 ? 88 : 130)*Math.sin(pi*f);
        glow(c,i*r*.41,-h*.6,44,'#ff4100');
        icon(c,10,i*r*.41,-h*.7,51*fade+7);
      }
    } else {
      for(let i=-2;i<=2;i++) {
        const y=-380+f*450+Math.cos(i*13)*30;
        glow(c,i*r*.38,y,38,'#278afa');
        sparkle(c,i*r*.38,y,31,'#dbfcff');
      }
    }
  }
  function paintLandmarks(c,g,t,scroll) {
    const p=g.players[0], m=g.level.mode, page=g.page;
    if(g.arena) return;
    const near=g.nearWild();
    for(const w of g.wild) {
      if(w.taken || w.x<scroll-100 || w.x>scroll+1380) continue;
      const color=I.RPG.QUALITY[w.rank].color;
      const y=w.y+28-5*Math.abs(Math.sin(t*.14));
      shadow(c,w.x,w.y+28,25);
      glow(c,w.x,y-29,46,color);
      c.save();
      c.translate(w.x,y);
      c.scale(w.dir,1);
      sprite(c,...I.RPG.petArt(w.id),0,0,0,58);
      c.restore();
      sprite(c,'goods',15,w.x,y-76,25,25,.5,.5);
      if(near===w) {
        const text=I.RPG.QUALITY[w.rank].name+' · '+I.RPG.PETS[w.id][0];
        const width=text.length*16+18;
        round(c,w.x-width/2,y-138,width,29,14,dark,color,2);
        ink(c,text,w.x,y-123,16,color,dark,1);
      }
    }
    if(page && !page.taken) {
      glow(c,page.x,page.y,47,'#ffdc56');
      sprite(c,'goods',13,page.x,page.y+Math.sin(t*.064)*6,49,49,.5,.5);
    }
    for(const item of g.challenge) {
      const {x,y,done}=item;
      if (x<scroll-250 || x>scroll+1440) continue;
      if (m==='beacon') {
        if(!done) {
          const h=y+Math.sin(t*.065+x)*8;
          glow(c,x,h,51,'#38f9de');
          ring(c,x,h,30,'#fff9b7',3);
          icon(c,9,x,h,49);
          sparkle(c,x+19,h-23,8,'white');
        }
      } else if (m==='relay') {
        c.save(); c.translate(x,y-94); c.scale(.42,1);
        ring(c,0,0,93,done?'#45f6aa':'#fe9025',14);
        ring(c,0,0,91,'#fff499',5);
        for(let i=0;i<8;i++) sparkle(c,91*Math.sin(t*.03+i*pi/4),91*Math.cos(t*.03+i*pi/4),12,'white');
        c.restore();
      } else if(!done) {
        const wall=x+174;
        c.save();
        c.fillStyle=gradient(c,y-417,417,'#fc6d9900','#f0375688');
        c.fillRect(wall-5,y-417,11,417);
        for(let i=0;i<5;i++) sparkle(c,wall,y-(i*83+t*1.9)%415,10,'#ffedb1');
        c.restore();
        if(m==='siege') {
          sprite(c,'props',10,x,y,0,130);
          ink(c,'击败标记敌人',x,y-189,19,'#ffeea1');
        } else if(item.started) {
          sprite(c,...I.RPG.petArt(I.RPG.NESTS[g.level.area][0]),x,y-150+4*Math.sin(t*.04),0,57);
        }
      } else icon(c,7,x,y-93,49);
    }
    for (const [x,y] of g.visions) {
      if(x<scroll-450 || x>scroll+1730) continue;
      if (m==='heat') {
        glow(c,x,y-56,125,'#41e7ffbf');
        sprite(c,'goods',11,x,y,83,75);
        ink(c,'冷泉',x,y-92,18,'#cffdff');
      }
      if (m==='clock') {
        const h=g.pendulum(x,y);
        c.beginPath(); c.moveTo(x,y-465); c.lineTo(h.x,h.y);
        c.strokeStyle='#823e21'; c.lineWidth=9; c.stroke();
        c.strokeStyle='#ffdf68'; c.lineWidth=4; c.stroke();
        disk(c,x,y-465,13,'#fcc746');
        glow(c,h.x,h.y,70,'#ff2a27');
        disk(c,h.x,h.y,40,'#b92826'); ring(c,h.x,h.y,38,'#ffdb62',5);
        icon(c,1,h.x,h.y,51);
      }
      if (m==='gust') {
        c.save();
        c.fillStyle=gradient(c,y-430,430,'#52ebce00','#1bffd2aa');
        c.fillRect(x-78,y-430,156,430);
        for(let i=0;i<8;i++) {
          const dy=(t*2.7+49*i)%403;
          c.globalAlpha=1-dy/420;
          c.beginPath(); c.ellipse(x,y-dy,45+9*Math.sin(i+t*.06),16,0,pi*.15,pi*.94);
          c.lineWidth=5; c.strokeStyle='#eefff0'; c.stroke();
        }
        c.restore();
      }
    }
  }
  function paintWater(c,g,t) {
    const y=g.water;
    c.save();
    c.fillStyle=gradient(c,y,720-y,'#5dfaff55','#0861bbb3');
    c.beginPath(); c.moveTo(0,720);
    for(let x=0;x<=1285;x+=5) c.lineTo(x,y+Math.sin(x*.026+t*.058)*6);
    c.lineTo(1285,720); c.fill();
    c.lineWidth=3; c.strokeStyle='#bffbffb0'; c.stroke();
    for(let i=0;i<24;i++) {
      const py=720-(i*51+t*.88)%440;
      if (py>y) ring(c,(i*83+Math.sin(t*.035)*6)%1280,py,2+i%5,'#e4ffff90',1.6);
    }
    c.restore();
  }
  function paintStats(c,g,p) {
    round(c,106,86,200,22,9,'#202940','#ffcf81',1.5);
    bar(c,111,90,190,14,p.mp/p.maxMp,['#88baff','#305eee']);
    ink(c,Math.floor(p.mp)+' / '+p.maxMp,204,97,12,'white','#243665',2);
    round(c,35,87,63,22,11,dark,'#ffdb98',1.5);
    ink(c,'Lv.'+g.r.lv,67,98,15,'#ffdb85',dark,2);
    if(g.pet.grown) {
      round(c,160,115,145,33,17,dark,'#91f6e6',1);
      sprite(c,...I.RPG.petArt(g.pet.id,true),179,131,27,27,.5,.5);
      ink(c,I.RPG.EVOLUTIONS[g.pet.id][1],229,132,14,'#fff5c7',dark,1);
      ink(c,g.petCD ? Math.ceil(g.petCD/60)+'s' : '就绪',284,132,14,'#92ffeb',dark,1);
    }
    if(p.techCD) {
      round(c,325,26,68,29,14,dark,'#ffdf9a',1);
      sprite(c,'goods',4+p.hero,340,40,21,21,.5,.5);
      ink(c,(Math.ceil(p.techCD/6)/10).toFixed(1),370,41,15,'#aff7ff',dark,1);
    }
    if(p.fury) {
      round(c,325,61,68,30,15,dark,'#ffdf9a',1);
      sprite(c,'goods',2,341,76,21,21,.5,.5);
      ink(c,Math.ceil(p.fury/60)+'s',368,76,15,'#ffcc61',dark,1);
    }
    let text='';
    if(g.water) text='氧气 '+Math.ceil(g.air/g.maxAir*100)+'%';
    if(!g.arena && g.level.mode==='heat') text='热量 '+Math.floor(g.heat/6)+'%';
    if(!g.arena && g.challenge.length) {
      const relay=g.level.mode==='relay';
      text=({beacon:'风羽',relay:'时环',rescue:'救援',siege:'据点'})[g.level.mode]+' '+g.challenge.filter(o=>o.done).length+'/'+g.challenge.length;
      if(relay && g.relayLimit && !g.relayFail && g.relay<3) text+=' · '+Math.max(0,Math.ceil((g.relayLimit-g.tick)/60))+'s';
    }
    if(text) {
      round(c,1007,80,153,31,16,dark,'#ffe4ba',1);
      ink(c,text,1083,96,16,g.heat>475 || g.air<115?'#ff9f82':'#fff2ae',dark,2);
    }
  }
  Object.assign(I,{paintLandmarks,paintStats,paintWater,paintShot,bossCue,dangerCue,dangerFx});
})();
