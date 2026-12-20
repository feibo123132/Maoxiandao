(() => {
  'use strict';
  const I=globalThis.Isle;
  const {boxes,images}=I.art;
  const themes=[0,24,-19,46,-38,12,-60,72,-85];
  const cache=new Map();

  function fitting(profile,id) {
    const rpg={...profile.rpg,worn:profile.rpg.worn.slice()};
    return I.RPG.equip(rpg,id,profile.hero)?{...profile,rpg}:profile;
  }

  const dye=gear=>gear ? themes[gear.area]+(gear.rank ? (gear.affix-3)*3 : 0) : 0;

  function tile(g) {
    const start=(g.rank+1)*4;
    if(!g.slot) return ['arsenal',start+g.job];
    if(g.slot===1) return ['raiment',start+g.job];
    return ['outfitter',start+(g.slot===2?0:2)];
  }

  const everyday=['voyager','forester','tidecaller','disciple'];
  const tones=[
    [209,157,204,277,39], [25,153,209,275,352],
    [15,101,215,254,29], [198,48,188,312,40]
  ];
  const saturated=(g,lum=54,alpha=1)=>{
    const hue=(g.slot===0 && g.job===3 && g.rank===1 ? 100 : tones[g.slot][g.rank])+dye(g);
    return 'hsla('+hue+','+(g.rank?72:33)+'%,'+lum+'%,'+alpha+')';
  };

  function outfit(profile) {
    const h=profile.hero,r=profile.rpg;
    const parts=[h,4,5,6].map(slot=>{
      const id=r?.worn[slot];
      return id ? r.gear.find(g=>g.id===id) : null;
    });
    const [weapon,coat]=parts;
    const matchedLegend=coat?.rank===4 && weapon?.rank===4;
    const rank=matchedLegend ? 4 : Math.min(3,Math.max(weapon?.rank ?? 0,coat?.rank ?? 0));
    let sheet=everyday[h]+(weapon?'-alt':'');
    if(rank>0) sheet=I.gradedOutfits[I.HEROES[h].id][rank-1];
    if(h===3 && rank===1 && weapon?.rank===1) sheet='fist-leaf';
    const key=sheet+parts.map(g=>g?':'+g.rank+'-'+dye(g):':_').join('');
    return {sheet,key,parts,rank};
  }

  // Colour the painted fabric and metal in-place. Never redraw, stretch or reposition limbs.
  function material(ctx,g,x,y,w,h,angle=0,alpha=.58) {
    ctx.save();
    ctx.translate(x,y);ctx.rotate(angle);ctx.scale(w,h);
    const hue=ctx.createRadialGradient(0,0,0,0,0,1);
    hue.addColorStop(0,saturated(g,55,alpha));
    hue.addColorStop(.63,saturated(g,48,alpha));
    hue.addColorStop(1,saturated(g,40,0));
    ctx.globalCompositeOperation='color';
    ctx.fillStyle=hue;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }

  function texture({rank,key,parts},frame,h,{marks,box,image,xRatio,yRatio}) {
    const id=key+'/'+frame;
    if(cache.has(id)) return cache.get(id);
    const [weapon,coat,boots,charm]=parts;
    const [,cx,cy,sx,sy,lx,ly,rx,ry,x,y,u,v]=marks;
    const [l,t,r,b]=box;
    const canvas=document.createElement('canvas');
    canvas.width=r-l;canvas.height=b-t;
    const ctx=canvas.getContext('2d');
    const copy=()=>ctx.drawImage(image,l,t,r-l,b-t,0,0,r-l,b-t);
    copy();
    ctx.save();
    ctx.translate(-l,-t);
    ctx.scale(1/xRatio,1/yRatio);
    if(coat) {
      const strength=rank>0 ? .14 : .44;
      material(ctx,coat,cx,cy+4,40,31,0,strength);
      material(ctx,coat,cx-10,cy+30,45,20,0,strength*.66);
    }
    if(boots) {
      const strength=rank===boots.rank && rank>0 ? .20 : .58;
      material(ctx,boots,lx,ly,30,22,0,strength);
      material(ctx,boots,rx,ry,30,22,0,strength);
    }
    if(charm) {
      const strength=rank===charm.rank && rank>0 ? .36 : 1;
      if(h===0) {
        material(ctx,charm,sx,sy+3,36,13,.24,.44*strength);
        material(ctx,charm,sx-53,sy,65,23,0,.61*strength);
        if(coat?.rank>=1) material(ctx,charm,sx-105,sy-3,52,27,0,.5*strength);
      }
      if(h===1) material(ctx,charm,sx,sy,36,37,.45,.7*strength);
      if(h===2) material(ctx,charm,cx-38,t+53,57,22,-.3,.76*strength);
      if(h===3) material(ctx,charm,sx-93,sy+24,50,18,-.28,.67*strength);
    }
    if(weapon) {
      const strength=rank>0 ? .20 : .53;
      if(h===3) {
        const gloveTone=weapon.rank===1 && rank>1 ? .78 : strength;
        material(ctx,weapon,x,y,34,26,0,gloveTone);
        material(ctx,weapon,u,v,34,26,0,gloveTone);
      } else if(h===1) {
        const side=frame===12?-1:1;
        const angle=Math.atan2(v-y,u-x);
        material(ctx,weapon,(x+u)/2+side*19*Math.sin(angle),(y+v)/2-side*19*Math.cos(angle),
          Math.hypot(u-x,v-y)*.61,24,angle,strength);
      } else {
        material(ctx,weapon,(x+u)/2,(y+v)/2,Math.hypot(u-x,v-y)*.8,23,Math.atan2(v-y,u-x),strength);
        if(h===2) material(ctx,weapon,u,v,31,32,0,strength);
      }
    }
    ctx.restore();
    ctx.globalCompositeOperation='destination-in';
    copy();
    if(cache.size>=96) cache.delete(cache.keys().next().value);
    cache.set(id,canvas);
    return canvas;
  }

  function draw(c,profile,frame=4,t=0) {
    const h=profile.hero;
    const config=outfit(profile);
    const {sheet,parts}=config;
    const [weapon,,boots,charm]=parts;
    const run=frame<4 && I.runAttire[sheet];
    const atlas=run ? run.sheet : sheet;
    const box=boxes[atlas][run ? run.start+frame : frame];
    const image=images[atlas];
    const marks=run ? run.marks[frame] : (sheet==='fist-leaf' ? I.leafAttire : I.attire[h])[frame];
    const [root,,,sx,sy,lx,ly,rx,ry,x,y,u,v]=marks;
    const [l,a,r,b]=box;
    const scale=[.403,.39,.401,.394][h]*(run ? 1254/image.width : 1);
    const xRatio=run ? 1 : 1254/image.width,yRatio=run ? 1 : 1254/image.height;
    c.save();
    c.scale(scale,scale);
    c.translate(-root,-b*yRatio);
    if(weapon?.rank>=3) {
      const col=saturated(weapon,75,.38);
      I.draw.glow(c,u,v,39,col);
      if(h===3 || h===1) I.draw.glow(c,x,y,36,col);
    }
    if(parts.some(Boolean)) c.drawImage(texture(config,frame,h,{marks,box,image,xRatio,yRatio}),l*xRatio,a*yRatio,(r-l)*xRatio,(b-a)*yRatio);
    else c.drawImage(image,l,a,r-l,b-a,l*xRatio,a*yRatio,(r-l)*xRatio,(b-a)*yRatio);
    if(weapon?.rank>=2) {
      const n=(t%115)/115;
      const point=h===3?[t%168<84?x:u,t%168<84?y:v]:h===1 || h===2?[u,v]:[x+(u-x)*n,y+(v-y)*n];
      I.draw.sparkle(c,...point,(6+weapon.rank*2)*Math.sin(n*Math.PI),'#ffffee');
    }
    if(charm?.rank>=2) {
      const pin=h===3?[sx-71,sy+18]:h===2?[marks[1]-50,a*yRatio+58]:[sx,sy];
      I.draw.sparkle(c,...pin,7+3*Math.sin(t*.078),saturated(charm,88));
    }
    if(boots?.rank>=2) {
      const [px,py]=t%110<55?[lx,ly]:[rx,ry];
      I.draw.sparkle(c,px,py-7,7*Math.abs(Math.sin(t*Math.PI/55)),saturated(boots,84));
    }
    c.restore();
  }

  function preview(el,profile) {
    const c=el.getContext('2d'),w=el.width,h=el.height;
    c.clearRect(0,0,w,h);
    c.save();
    c.translate(w*.5,h*.925);
    const scale=Math.min(w/163,h/136);
    c.scale(scale,scale);
    I.draw.shadow(c,0,0,34);
    draw(c,profile,4,0);
    c.restore();
  }
  I.Wardrobe={draw,tile,preview,fitting,dye,outfit};
})();
