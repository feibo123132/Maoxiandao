(() => {
  'use strict';
  const Isle = globalThis.Isle;
  const {clamp, approach} = Isle;
  const moves = {
    king:['rush','leap','waves','rush','leap'],
    moth:['fan','dive','storm','dive'],
    dragon:['waves','rush','storm','fan','leap','rush'],
    shell:['surf','rush','leap','surf','fan'],
    bear:['snow','leap','waves','rush','snow'],
    golem:['burn','leap','magma','waves','burn'],
    owl:['dial','dive','storm','dial','fan'],
    panda:['leaf','rush','leaf','leap','waves'],
    void:['rifts','rush','dial','dive','rifts','leaf','storm','leap']
  };
  const delay = {hop:28,rush:34,dive:32,punch:28,orb:39,leap:47,waves:49,fan:39,storm:52,
    seed:27,stomp:16,sting:33,shock:30,bolt:20,
    surf:36,snow:29,burn:35,magma:28,dial:38,leaf:33,rifts:31,lob:28,pair:30};
  const length = {hop:34,rush:29,dive:34,punch:21,orb:14,leap:42,waves:21,fan:25,storm:17,
    seed:14,stomp:31,sting:19,shock:24,bolt:22,
    surf:30,snow:38,burn:37,magma:45,dial:60,leaf:24,rifts:50,lob:21,pair:20};
  const lerp = (a,b,f) => a + (b-a)*f;
  const ease = t => t*t*(3-2*t);
  const anchor = e => e.def.flying ? e.anchorY+Math.sin(e.life*.065)*10 : e.anchorY;

  function bounds(g,e) {
    if (e.def.boss) return [g.arenaX+115,g.width-112];
    if (e.def.flying) return [Math.max(50,e.home-560), Math.min(g.width-48,e.home+560)];
    return [e.ground.x+30, e.ground.x+e.ground.w-30];
  }

  function chooseMove(e,distance) {
    const turn = e.mode++;
    if (e.def.boss) return moves[e.kind][turn % moves[e.kind].length];
    switch (e.kind) {
      case 'sprout': return distance < 205 ? 'hop' : 'seed';
      case 'pig': return distance < 140 ? 'stomp' : 'rush';
      case 'bee': return distance < 315 && turn%2===0 ? 'dive' : 'sting';
      case 'knight': return distance < 290 ? 'punch' : 'shock';
      case 'shroom': return (turn + (distance < 305 ? 0 : 1))%2 ? 'bolt' : 'orb';
      case 'crab': return distance<185 ? 'stomp' : turn%2 ? 'rush' : 'pair';
      case 'cub': return distance<210 ? 'hop' : 'lob';
      case 'newt': return distance<160 ? 'hop' : 'burn';
      case 'drone': return turn%2 || distance>330 ? 'bolt' : 'dive';
      case 'tanuki': return distance<250 ? 'punch' : 'leaf';
      case 'wisp': return turn%2 ? 'bolt' : 'sting';
    }
  }

  function prepare(g,e,p) {
    const boss = e.def.boss;
    const move = e.move = chooseMove(e,Math.abs(p.x-e.x));
    e.state = 'warn';
    e.timer = e.duration = delay[move] + (boss ? 10 : 0) - e.phase*8;
    e.originX = e.x; e.originY = e.y;
    e.dir = p.x > e.x ? 1 : -1;
    const [min,max] = bounds(g,e);
    const range = {rush:boss ? 782 : 474, hop:180, punch:280, dive:boss ? 720 : 335, leap:850}[move] || 0;
    const dist = move === 'rush' ? range : Math.min(range,Math.abs(p.x-e.x)+15);
    e.targetX = clamp(e.x+dist*e.dir,min,max);
    e.targetY = move === 'dive' || move === 'punch' ?
      Math.min(g.floor(p.x).y,p.y) - (boss ? 0 : 10) : e.ground.y;
    e.touched.clear();
    if (move==='seed' || move==='sting') {
      const angle = Math.atan2(p.y-42-(e.y-e.def.h*.58),p.x-(e.x+e.dir*e.def.w*.34));
      e.angles = move==='seed' ? [angle] : [angle-.24,angle,angle+.24];
    }
    if (move==='bolt') e.targetX = p.x;
    if (move==='lob') { e.targetX=p.x; e.targetY=p.y-45; }
    if (move==='burn' || move==='leaf') e.aimY=p.y-48;
    if (move==='snow' || move==='magma' || move==='rifts') {
      const count=move==='rifts' ? 5 : e.phase ? 4 : 3;
      const base=clamp(p.x,min+80,max-80);
      for(let i=0;i<count;i++) {
        const x=min-55+((base-min+55+(max-min+110)+i*(move==='snow'?293:232)*e.dir)%(max-min+110));
        const wait=e.timer+20+(move==='snow'?i%2*20:i*11);
        g.zone(move==='magma'?'quake':'bolt',x,g.endY,move==='magma'?112:68,wait,e.power);
      }
    }
    if (move === 'leap') g.zone('quake',e.targetX,e.targetY,149,e.timer+length[move],e.power);
    if (move === 'storm') {
      for (let i=-1; i<=1; i++) {
        g.zone('bolt',clamp(p.x+235*i,min-59,max+59),g.endY,67,e.timer+7+Math.abs(i)*10,e.power);
      }
      if (e.phase) {
        for (const off of [-119,119]) g.zone('bolt',clamp(p.x+off,min-40,max+40),g.endY,45,e.timer+40,e.power);
      }
    }
    if (boss) g.emit('warn',e.x,e.y-e.def.h,{move});
  }

  function missile(g,e,type,x,y,vx,vy,size) {
    const s={type,x,y,vx,vy,size,damage:e.power,time:e.def.boss ? 212 : Math.ceil(650/Math.hypot(vx,vy))};
    g.shots.push(s);
    return s;
  }

  function shoot(g,e) {
    const x = e.x + e.dir*e.def.w*.34;
    const y = e.y - e.def.h*.58;
    const target = g.players[0];
    if (e.move==='pair' || e.move==='surf') {
      for(const dir of [-1,1]) {
        const s=missile(g,e,'wave',e.x,e.ground.y-24,dir*(e.def.boss ? 7.2 : 5.8),0,22);
        if (e.def.boss) { s.bounce=true; s.time=255; }
      }
    }
    if (e.move==='lob') {
      const t=54;
      const s=missile(g,e,'snow',x,y,(e.targetX-x)/t,(e.targetY-y)/t-.09*(t+1),15);
      s.gravity=.18; s.time=75;
    }
    if (e.move==='leaf') {
      for(const offset of e.def.boss?[0,97]:[0]){
        const s=missile(g,e,'leaf',x,e.aimY-offset,e.dir*8,0,17);
        s.returnAt=e.def.boss ? 115 : 70; s.time=s.returnAt*2;
      }
    }
    if (e.move==='burn') {
      const n=e.duration-e.timer;
      const s=missile(g,e,'fireball',x,y,e.dir*7,(e.aimY-y)/60+(n-12)*.044,17);
      if(!e.def.boss) s.time=78;
    }
    if (e.move==='dial') {
      const count=e.phase ? 12 : 9;
      for(let i=0;i<count;i++){
        const a=i*Math.PI*2/count+(e.duration-e.timer)*.023;
        missile(g,e,'cog',e.x,e.y-96,Math.cos(a)*4.4,Math.sin(a)*4.4,15);
      }
    }
    if (e.move==='seed' || e.move==='sting') {
      const speed = e.move==='seed' ? 6 : 5.2;
      for (const a of e.angles) missile(g,e,e.move,x,y,Math.cos(a)*speed,Math.sin(a)*speed,11);
      g.emit('shoot',x,y);
    }
    if (e.move==='shock') {
      missile(g,e,'wave',e.x,e.ground.y-22,e.dir*7,0,23);
      g.emit('quake',e.x,e.ground.y,{radius:72});
    }
    if (e.move==='bolt') g.zone('bolt',e.targetX,g.floor(e.targetX).y,62,41,e.power);
    if (e.move==='stomp') g.zone('quake',e.x,e.ground.y,158,30,e.power);
    if (e.move === 'waves') {
      for (const dir of [-1,1]) {
        missile(g,e,'wave',e.x,g.endY-22,dir*(6.4+e.phase*1.3),0,25);
      }
      g.emit('quake',e.x,g.endY,{radius:115});
    }
    if (e.move !== 'fan' && e.move !== 'orb') return;
    const angle = Math.atan2(target.y-42-y,target.x-x);
    const count = e.move === 'orb' ? 0 : e.phase ? 3 : 2;
    for (let i=-count; i<=count; i++) {
      const a = angle+i*.245;
      const v = e.def.boss ? 5.7+e.phase*.8 : 4.5;
      missile(g,e,e.kind === 'dragon' ? 'fireball' : 'orb',x,y,Math.cos(a)*v,Math.sin(a)*v,count ? 16 : 14);
    }
    g.emit('shoot',x,y);
  }

  function act(g,e,p) {
    const f = 1-e.timer/e.duration;
    const move = e.move;
    if (e.timer === e.duration-1 || (e.phase && move === 'waves' && e.timer === 1)) shoot(g,e);
    if (move==='burn' && [12,24].includes(e.duration-e.timer)) shoot(g,e);
    if (move==='dial' && (e.timer===34 || e.phase && e.timer===8)) shoot(g,e);
    if (move==='rifts' && e.phase && e.timer===25) {
      for(const dir of [-1,1]) missile(g,e,'wave',e.x,g.endY-22,dir*7.2,0,25);
    }
    if (['dive','punch','rush','hop','leap'].includes(move)) {
      e.x = lerp(e.originX,e.targetX,ease(f));
      if (move === 'dive' || move === 'punch') e.y = lerp(e.originY,e.targetY,Math.min(f*1.34,1));
      if (move === 'hop' || move === 'leap') {
        e.y = e.originY - Math.sin(f*Math.PI)*(move === 'hop' ? 78 : 213);
      }
      const radius = e.def.w*.4+24;
      if (move !== 'leap' && !e.touched.has(p) && Math.abs(p.x-e.x)<radius &&
          Math.abs((p.y-48)-(e.y-e.def.h*.39))<e.def.h*.36+34) {
        e.touched.add(p);
        g.hurtPlayer(p,e.power,e.dir);
      }
    }
    if (e.timer <= 0) {
      e.state = 'rest';
      e.timer = e.duration = e.def.boss ? (e.phase ? 32 : 45) : 31;
      e.originY = e.y;
      e.cd = e.def.boss ? 28 : e.kind === 'shroom' ? 89 : 52;
    }
  }

  function idle(g,e,p) {
    const [min,max] = bounds(g,e);
    const distance = Math.abs(p.x-e.x);
    const active = e.def.boss || e.sentry || distance < 510;
    const vert = Math.abs(p.y-e.y);
    const able = e.def.boss || e.def.flying || e.kind === 'shroom' || vert < 132;
    if (e.cd > 0) e.cd--;
    const inView = e.x >= g.camera && e.x <= g.camera+1280;
    if (active && able && !e.cd && (e.def.boss || (distance < 500 && inView))) {
      prepare(g,e,p);
      return;
    }
    if (active) e.dir = Math.sign(p.x-e.x) || e.dir;
    else if (e.x <= Math.max(min,e.home-116)) e.dir = 1;
    else if (e.x >= Math.min(max,e.home+116)) e.dir = -1;
    const speed = (e.def.speed || 104)/60 * (active ? 1 : .52);
    const destination = active && distance < (e.def.boss ? 190 : e.kind === 'shroom' ? 293 : 86) ? 0 : e.dir*speed;
    e.vx = approach(e.vx,destination,.18);
    e.x = clamp(e.x+e.vx,min,max);
    e.y = anchor(e);
  }

  Isle.think = function think(g,e) {
    const p = g.players[0];
    if (e.hit) e.hit--;
    if(e.crystal) return;
    if (e.burn && --e.burn%30 === 0) g.hurtEnemy(e,e.burner,5,'fire');
    if (!e.hp) return;
    if (e.stagger) { e.stagger--; return; }
    if (e.cold && --e.cold%3 === 0 && !e.def.boss) return;
    if (e.def.boss && !e.phase && e.hp <= e.maxHp*.5) {
      e.phase = 1;
      g.emit('rage',e.x,e.y-e.def.h);
    }
    e.life = (e.life || 0) + 1;
    if (e.timer) e.timer--;
    if (e.state === 'idle') idle(g,e,p);
    else if (e.state === 'warn') {
      if (e.timer === 0) {
        e.state = 'act';
        e.timer = e.duration = length[e.move];
        if (e.move === 'rush' || e.move === 'dive') g.emit('rush',e.x,e.y);
      }
    } else if (e.state === 'act') act(g,e,p);
    else {
      e.y = lerp(e.originY,anchor(e),ease(1-e.timer/e.duration));
      if (!e.timer) e.state = 'idle';
    }
  };
})();
