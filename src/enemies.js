(() => {
  'use strict';
  const Isle = globalThis.Isle;
  const {clamp, approach} = Isle;
  const patterns = {
    furnace:['裂地重拳','跳过地波和岩浆，避开飞坠落点。','地波会折返，岩浆合拢后再次向外喷发。',['impact','crater','kiln'],['kiln','crater','impact','crater']],
    crescent:['月蚀冰幕','冰幕交替封路，先站空隙再换道。','冰幕追加第三轮，追魂冰枪会同时封住两侧。',['eclipseIce','pincer','frostHunt'],['frostHunt','pincer','eclipseIce','pincer']],
    king:['王冠冲城','引它撞墙，趁眩晕追击。','撞墙时会震落橡果。',['rush','leap','waves'],['rush','waves','rush','leap']],
    moth:['双月幻影','真身与镜像先后射击，向中间跳。','第二轮会从镜像侧反向齐射。',['mirror','dive','fan'],['mirror','dive','mirror','storm']],
    dragon:['追身雷链','雷印依次锁定脚下，持续横移。','最后一道雷落下时还要跳过地波。',['chain','waves','fan'],['chain','leap','chain','rush']],
    shell:['回潮重甲','浪头会撞墙折返，绕背绕开硬壳。','退潮后还有第二排浪。',['surf','leap','rush'],['surf','fan','surf','leap']],
    bear:['极光雪崩','进入青色避风口，暴雪无法靠跳跃躲开。','暴雪连下两次，避风口会换位。',['snow','leap','waves'],['snow','rush','snow','leap']],
    golem:['熔心裂谷','熔岩从脚下逐段喷发，越过裂缝攻击亮核。','裂谷向外喷发后会倒卷回来。',['magma','burn','leap'],['magma','burn','magma','waves']],
    owl:['停摆时轮','齿轮会在空中静止，趁此穿过空隙。','停摆后齿轮会沿原路倒转。',['dial','dive','fan'],['dial','storm','dial','dive']],
    panda:['听竹架势','正面攻击会触发反击。绕背破招或等它收势。','反击会追加回旋叶。',['parry','leaf','rush'],['parry','leaf','parry','leap']],
    void:['星门回声','星门会重演你刚才的足迹，移出紫色剑痕。','倒序回放后再从两侧封路。',['rifts','rush','fan'],['rifts','dive','rifts','chain']]
  };
  for(const [kind,[signature,hint,second]] of Object.entries(patterns)) {
    if(Isle.MONSTERS[kind]) Object.assign(Isle.MONSTERS[kind],{signature,hint,second});
  }
  const delay = {hop:28,rush:34,dive:32,punch:28,orb:39,leap:47,waves:49,fan:39,storm:52,
    impact:42,crater:36,kiln:44,eclipseIce:56,pincer:45,frostHunt:38,
    seed:27,stomp:16,sting:33,shock:30,bolt:20,
    surf:36,snow:65,burn:35,magma:40,dial:38,leaf:33,rifts:48,lob:28,pair:30,
    bubbles:33,gears:33,mirror:41,chain:37,parry:56};
  const length = {hop:34,rush:29,dive:34,punch:21,orb:14,leap:42,waves:21,fan:25,storm:17,
    impact:42,crater:38,kiln:106,eclipseIce:93,pincer:78,frostHunt:94,
    seed:14,stomp:31,sting:19,shock:24,bolt:22,
    surf:52,snow:69,burn:37,magma:84,dial:76,leaf:24,rifts:75,lob:21,pair:20,
    bubbles:25,gears:24,mirror:54,chain:92,parry:30};
  const lerp = (a,b,f) => a + (b-a)*f;
  const ease = t => t*t*(3-2*t);
  const anchor = e => e.def.flying ? e.anchorY+Math.sin(e.life*.065)*10 : e.anchorY;

  function bounds(g,e) {
    if (e.def.giant) return [g.arenaX+185,g.width-185];
    if (e.def.boss) return [g.arenaX+115,g.width-112];
    if (e.def.flying) return [Math.max(50,e.home-560), Math.min(g.width-48,e.home+560)];
    return [e.ground.x+30, e.ground.x+e.ground.w-30];
  }

  function chooseMove(e,distance) {
    const turn = e.mode++;
    if (e.def.boss) {
      const moves=patterns[e.kind][3+e.phase];
      return moves[turn%moves.length];
    }
    const grown=e.def.mature;
    switch (e.def.family || e.kind) {
      case 'sprout': return distance < 205 ? 'hop' : 'seed';
      case 'pig': return distance < 140 ? 'stomp' : 'rush';
      case 'bee': return distance < 315 && turn%2===0 ? 'dive' : 'sting';
      case 'knight': return distance < 290 ? 'punch' : grown ? 'pair' : 'shock';
      case 'shroom': return (turn + (distance < 305 ? 0 : 1))%2 ? 'bolt' : 'orb';
      case 'crab': return grown && !(turn%2) ? 'surf' : distance<185 ? 'stomp' : turn%2 ? 'rush' : 'pair';
      case 'cub': return distance<210 ? 'hop' : 'lob';
      case 'newt': return distance<160 ? 'hop' : 'burn';
      case 'drone': return grown && !(turn%2) ? 'gears' : turn%2 || distance>330 ? 'bolt' : 'dive';
      case 'tanuki': return distance<250 ? 'punch' : 'leaf';
      case 'wisp': return turn%2 ? 'bolt' : 'sting';
      case 'fawn': return grown && turn%2===0 ? 'rush' : distance<205 ? 'hop' : 'orb';
      case 'lion': return grown && turn%2===0 ? 'pair' : distance<160 ? 'stomp' : 'shock';
      case 'jelly': return distance<185 && turn%2===0 ? 'bolt' : 'bubbles';
      case 'snowlet': return turn%2 ? 'lob' : 'dive';
      case 'beetle': return distance<132 ? 'stomp' : 'rush';
      case 'hare': return distance<210 || turn%2 ? 'hop' : 'gears';
      case 'crane': return turn%2 ? 'dive' : 'leaf';
      case 'whale': return distance<200 && turn%2 ? 'dive' : 'bubbles';
    }
  }

  function blizzard(g,e,p) {
    const lane=clamp(Math.floor((p.x-g.arenaX)/256),0,4);
    const safe=lane===0 ? 1 : lane===4 ? 3 : lane+(g.random()<.5 ? -1 : 1);
    e.gap=g.arenaX+128+safe*256;
    e.snowTime=g.tick+e.timer;
    for(let i=0;i<5;i++) if(i!==safe) g.zone('hail',g.arenaX+128+i*256,g.endY,128,e.timer+1,e.power);
  }

  function giantWarning(g,e,p) {
    const wait=e.timer+1, y=g.endY;
    if(e.move==='impact') g.zone('quake',e.x,y,222,wait,e.power);
    if(e.move==='pincer') e.lowSide=e.dir;
    if(e.move==='crater') {
      const [min,max]=bounds(g,e);
      e.targetX=clamp(p.x,min,max);
      g.zone('quake',e.targetX,y,197,e.timer+length.crater,e.power);
      if(e.phase) for(const d of [-1,1]) {
        g.zone('lava',e.targetX+d*237,y,119,wait+62,e.power,wait+12);
      }
    }
    if(e.move==='kiln') {
      for(let i=0;i<8;i++) {
        const x=g.arenaX+80+i*160, step=Math.min(i,7-i);
        g.zone('lava',x,y,81,wait+step*13,e.power,step*13);
        if(e.phase) g.zone('lava',x,y,81,wait+99-step*13,e.power,wait+57-step*13);
      }
    }
    if(e.move==='eclipseIce') {
      const lane=Math.floor((p.x-g.arenaX)/160);
      for(let n=0;n<(e.phase?3:2);n++) {
        for(let i=(lane+n)%2;i<8;i+=2) {
          g.zone('hail',g.arenaX+80+i*160,y,80,wait+n*44,e.power,n?wait+(n-1)*44:0);
        }
      }
    }
    if(e.move==='frostHunt') g.zone('hail',p.x,y,81,wait,e.power);
  }

  function signature(g,e,p) {
    const wait=e.timer;
    e.opening=false;
    if(e.def.giant) return giantWarning(g,e,p);
    if(e.move==='mirror') {
      e.reflection=g.arenaX+g.width-e.x;
      e.aimY=p.y-48;
      e.targetX=p.x;
    }
    if(e.move==='parry') e.counter=false;
    if(e.move==='chain') g.zone('bolt',p.x,g.endY,64,wait+1,e.power);
    if(e.move==='snow') blizzard(g,e,p);
    if(e.move==='magma') {
      const center=clamp(p.x,g.arenaX+85,g.width-85);
      for(let i=-6;i<=6;i++) {
        const x=center+i*180;
        if(x<g.arenaX-85 || x>g.width+85) continue;
        g.zone('lava',x,g.endY,91,wait+1+Math.abs(i)*10,e.power);
        if(e.phase) g.zone('lava',x,g.endY,91,wait+121-Math.abs(i)*10,e.power,40);
      }
    }
    if(e.move==='rifts') {
      const tracks=e.tracks.length>1 ? e.tracks.slice(-4) : [p.x];
      if(e.phase) tracks.reverse();
      for(const [i,x] of tracks.entries()) g.zone('rift',x,g.endY,72,wait+1+i*16,e.power,i*16+1);
      if(e.phase) {
        for(const dir of [-1,1]) g.zone('rift',clamp(p.x+dir*192,g.arenaX+50,g.width-50),g.endY,64,wait+72,e.power,62);
      }
    }
  }

  function prepare(g,e,p) {
    const boss = e.def.boss;
    const move = e.move = chooseMove(e,Math.abs(p.x-e.x));
    e.state = 'warn';
    e.walking = false;
    e.timer = e.duration = delay[move] + (boss ? 10 : 0) - e.phase*8;
    e.originX = e.x; e.originY = e.y;
    e.dir = p.x > e.x ? 1 : -1;
    const [min,max] = bounds(g,e);
    const range = {rush:e.kind==='king'?1280:boss ? 782 : 474, hop:180, punch:280, dive:boss ? 720 : e.def.mature?458:335, leap:850}[move] || 0;
    const dist = move === 'rush' ? range : Math.min(range,Math.abs(p.x-e.x)+15);
    e.targetX = clamp(e.x+dist*e.dir,min,max);
    e.targetY = move === 'dive' || move === 'punch' ?
      Math.min(g.floor(p.x).y,p.y) - (boss ? 0 : 10) : e.ground.y;
    e.touched.clear();
    if (move==='seed' || move==='sting') {
      const angle = Math.atan2(p.y-42-(e.y-e.def.h*.58),p.x-(e.x+e.dir*e.def.w*.34));
      const count=(move==='sting'?1:0)+Number(!!e.def.mature);
      e.angles=Array.from({length:count*2+1},(_,i)=>angle+(i-count)*.24);
    }
    if (move==='bolt') e.targetX = p.x;
    if (move==='lob' || move==='bubbles') { e.targetX=p.x; e.targetY=p.y-45; }
    if (move==='burn' || move==='leaf' || move==='gears') e.aimY=p.y-48;
    if(boss) signature(g,e,p);
    if(e.def.mature) {
      if(move==='rush' && e.def.family==='fawn') g.zone('bolt',e.x,e.ground.y,67,e.timer+40,e.power);
      if(move==='rush' && e.def.family==='beetle') g.zone('lava',e.x,e.ground.y,98,e.timer+10,e.power);
      if(move==='burn') g.zone('lava',p.x,g.floor(p.x).y,89,e.timer+53,e.power);
      if(move==='hop' && e.def.family==='sprout' || move==='rush' && ['pig','beetle'].includes(e.def.family)) {
        g.zone(e.def.family==='beetle'?'lava':'quake',e.targetX,e.ground.y,122,e.timer+length[move],e.power);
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

  function spread(g,e,x,y,angle,count,speed) {
    for(let i=-count;i<=count;i++) {
      const a=angle+i*.245;
      missile(g,e,e.kind==='dragon'?'fireball':'orb',x,y,Math.cos(a)*speed,Math.sin(a)*speed,count?16:14);
    }
    g.emit('shoot',x,y);
  }

  function shoot(g,e) {
    const x = e.x + e.dir*e.def.w*.34;
    const y = e.y - e.def.h*.58;
    const target = g.players[0];
    const grown=e.def.mature, family=e.def.family;
    if (e.move==='pair' || e.move==='surf' || (grown && family==='knight' && e.move==='punch')) {
      for(const dir of [-1,1]) {
        const s=missile(g,e,'wave',e.x,e.ground.y-24,dir*(e.def.boss ? 7.2 : 5.8),0,22);
        if (e.def.boss) { s.bounce=true; s.time=300; }
        else if (e.move==='surf') { s.returnAt=57; s.time=114; }
      }
    }
    if (e.move==='lob' || (grown && family==='snowlet' && e.move==='dive')) {
      const t=54;
      for(const offset of grown ? [-122,0,122] : [0]) {
        const s=missile(g,e,'snow',x,y,(e.targetX+offset-x)/t,(e.targetY-y)/t-.09*(t+1),15);
        s.gravity=.18; s.time=75;
      }
    }
    if(e.move==='bubbles') {
      for(const n of grown && family==='jelly' ? [-1,0,1] : [0]) {
        const ball=missile(g,e,'bubble',x,y,e.dir*(4.7+n*.7),clamp((e.targetY-y)/60+1.5+n,-4,5),18);
        ball.gravity=-.044; ball.time=132;
        if(grown && family==='whale') ball.split=87;
      }
    }
    if(e.move==='gears') {
      for(const offset of grown ? [0,108] : [0]) {
        const s=missile(g,e,'cog',x,e.aimY-offset,e.dir*7,0,16);
        s.returnAt=72; s.time=144;
      }
    }
    if (e.move==='leaf') {
      for(const offset of grown && family==='crane' ? [0,1,-1] : e.def.boss || grown ? [0,97] : [0]){
        const s=missile(g,e,'leaf',x,e.aimY-offset,e.dir*8,0,17);
        if(family==='crane') s.vy=offset*1.8;
        else { s.returnAt=e.def.boss ? 115 : 70; s.time=s.returnAt*2; }
      }
    }
    if (e.move==='mirror') spread(g,e,e.x,y,Math.atan2(e.aimY-y,e.targetX-e.x),2,5.4);
    if (e.move==='burn') {
      const n=e.duration-e.timer;
      const s=missile(g,e,'fireball',x,y,e.dir*7,(e.aimY-y)/60+(n-12)*.044,17);
      if(!e.def.boss) s.time=78;
    }
    if (e.move==='dial') {
      const count=e.phase ? 12 : 9;
      for(let i=0;i<count;i++){
        const a=i*Math.PI*2/count+(e.duration-e.timer)*.023;
        const s=missile(g,e,'cog',e.x,e.y-96,Math.cos(a)*4.4,Math.sin(a)*4.4,15);
        s.stopAt=s.time-33;
        s.rewind=!!e.phase;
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
    if (e.move==='bolt') {
      g.zone('bolt',e.targetX,g.floor(e.targetX).y,62,41,e.power);
      if(grown) {
        const next=clamp(e.targetX+e.dir*138,28,g.width-28);
        g.zone('bolt',next,g.floor(next).y,59,68,e.power);
      }
    }
    if (e.move==='stomp') g.zone('quake',e.x,e.ground.y,158,30,e.power);
    if (e.move === 'waves') {
      for (const dir of [-1,1]) {
        missile(g,e,'wave',e.x,g.endY-22,dir*(6.4+e.phase*1.3),0,25);
      }
      g.emit('quake',e.x,g.endY,{radius:115});
    }
    if (e.move !== 'fan' && e.move !== 'orb') return;
    const angle = Math.atan2(target.y-42-y,target.x-x);
    spread(g,e,x,y,angle,e.move==='orb' ? 0 : e.phase ? 3 : 2,e.def.boss ? 5.7+e.phase*.8 : 4.5);
  }

  function bossAction(g,e,p,n) {
    const move=e.move;
    if(move==='impact' && n===1) {
      for(const dir of [-1,1]) {
        const wave=missile(g,e,'wave',e.x,g.endY-25,dir*9,0,26);
        wave.bounce=!!e.phase;
      }
    }
    if(move==='crater') {
      const f=n/e.duration;
      e.x=lerp(e.originX,e.targetX,ease(f));
      e.y=e.originY-Math.sin(f*Math.PI)*165;
    }
    if(move==='pincer' && (n===1 || n===39 || e.phase && n===77)) {
      for(const d of [-1,1]) {
        const x=d===1 ? g.arenaX : g.width;
        missile(g,e,'snow',x,g.endY-(d===e.lowSide?32:185),d*8,0,22);
      }
      e.lowSide=-e.lowSide;
    }
    if(move==='frostHunt' && [1,26,51].includes(n)) {
      for(const offset of e.phase ? [-230,0,230] : [0]) {
        const x=p.x+offset;
        if(x>=g.arenaX && x<=g.width) g.zone('hail',x,g.endY,62,40,e.power);
      }
    }
    if(move==='surf' && e.phase && n===46) shoot(g,e);
    if(move==='mirror' && (n===24 || e.phase && n===48)) {
      const y=e.y-e.def.h*.58;
      spread(g,e,e.reflection,y,Math.atan2(e.aimY-y,e.targetX-e.reflection),n===24?2:1,5.6);
    }
    if(move==='chain') {
      if([1,22,43].includes(n)) g.zone('bolt',p.x,g.endY,59,39,e.power);
      if(e.phase && n===58) {
        for(const d of [-1,1]) missile(g,e,'wave',e.x,g.endY-22,d*6.6,0,24);
      }
    }
    if(move==='snow' && e.phase && n===1) {
      const old=(e.gap-g.arenaX-128)/256;
      const safe=old+(old<2 ? 1 : -1);
      e.gap=g.arenaX+128+safe*256;
      e.snowTime=g.tick+62;
      for(let i=0;i<5;i++) if(i!==safe) g.zone('hail',g.arenaX+128+i*256,g.endY,128,63,e.power);
    }
    if(move==='parry' && e.counter && n===1) {
      g.emit('rush',e.x,e.y);
      missile(g,e,'wave',e.x,g.endY-26,e.dir*10,0,26);
      if(e.phase) {
        const s=missile(g,e,'leaf',e.x,g.endY-133,e.dir*8,0,18);
        s.returnAt=82; s.time=164;
      }
    }
  }

  function act(g,e,p) {
    const f = 1-e.timer/e.duration;
    const move = e.move;
    if (e.timer === e.duration-1 || (e.phase && move === 'waves' && e.timer === 1)) shoot(g,e);
    if (move==='burn' && [12,24].includes(e.duration-e.timer)) shoot(g,e);
    if (move==='dial' && e.timer===32) shoot(g,e);
    if (e.def.boss) bossAction(g,e,p,e.duration-e.timer);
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
      if(move==='hop' && e.def.mature && e.def.family==='hare') {
        missile(g,e,'cog',e.x,e.y-42,-e.dir*6,0,16);
      }
      e.state = 'rest';
      e.timer = e.duration = e.def.boss ? (e.phase ? 32 : 45) : 31;
      if(e.kind==='king' && move==='rush' || move==='parry' && !e.counter || move==='magma' ||
          move==='kiln' || move==='eclipseIce') {
        e.timer=e.duration=76;
        e.opening=true;
        g.emit('bonus',e.x,e.y-e.def.h,{text:'破绽 · 伤害 +40%'});
        if(e.kind==='king') {
          g.emit('quake',e.x,e.y,{radius:91});
          if(e.phase) for(const off of [-105,0,105]) {
            const s=missile(g,e,'acorn',clamp(p.x+off,g.arenaX+25,g.width-25),95,0,1,19);
            s.gravity=.24;
          }
        }
      }
      e.originY = e.y;
      e.cd = e.def.boss ? 28 : (e.def.family || e.kind)==='shroom' ? 89 : e.def.mature ? 41 : 52;
    }
  }

  function idle(g,e,p) {
    const [min,max] = bounds(g,e);
    const distance = Math.abs(p.x-e.x);
    const active = e.def.boss || e.sentry || distance < 510;
    const vert = Math.abs(p.y-e.y);
    const mage=(e.def.family || e.kind)==='shroom';
    const able = e.def.boss || e.def.flying || mage || vert < 132;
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
    const destination = active && distance < (e.def.boss ? 190 : mage ? 293 : 86) ? 0 : e.dir*speed;
    e.vx = approach(e.vx,destination,.18);
    const x=clamp(e.x+e.vx,min,max);
    if(e.def.boss) {
      const distanceMoved=Math.abs(x-e.x);
      e.walking=distanceMoved>.15;
      e.stride=e.walking ? e.stride+distanceMoved : 0;
    }
    e.x = x;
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
    if(e.kind==='void') {
      e.tracks ||= [];
      if(!e.tracks.length || g.tick%18===0) {
        e.tracks.push(p.x);
        if(e.tracks.length>4) e.tracks.shift();
      }
    }
    if (e.def.boss && !e.phase && e.hp <= e.maxHp*.5) {
      e.phase = 1;
      e.mode=0;
      e.cd=Math.min(e.cd,12);
      g.emit('rage',e.x,e.y-e.def.h,{text:e.def.second});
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
      if (!e.timer) { e.state = 'idle'; e.opening=false; }
    }
  };
  Isle.patterns=patterns;
})();
