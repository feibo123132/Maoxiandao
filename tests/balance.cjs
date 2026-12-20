// Drive ordinary inputs with looted gear. Count actual potion uses, independent of chest drops.
const assert=require('node:assert/strict');
const {run,prepareStage}=require('./journey.cjs');
const I=globalThis.Isle;
const seed=Number(process.argv.find(s=>s.startsWith('seed='))?.slice(5)) || 49171;
for(const hero of [0,1,2,3]) {
  const profile=I.createProfile({hero,rpg:{seed}});
  const r=profile.rpg, legs=[];
  let potions=0;
  for(const [stage,s] of I.STAGES.entries()) {
    prepareStage(profile,stage,process.argv.includes('--bare'));
    assert.ok(I.canEnter(profile,stage),I.entry(profile,stage).reason);
    const g=new I.Voyage({profile,stage});
    const casts=[0,0], step=g.step.bind(g), use=g.use.bind(g);
    let fight=0, exposure=0;
    g.use=i=>{
      const used=use(i);
      if(used && i===0) potions++;
      return used;
    };
    g.step=inputs=>{
      const e=g.boss;
      if(e?.hp) {
        fight++;
        if(e.opening) exposure++;
        if(e.state==='act' && e.timer===e.duration) casts[e.phase]++;
      }
      step(inputs);
    };
    const result=run(g);
    assert.ok(I.bank(profile,g),JSON.stringify(result));
    if(s.boss) {
      legs.push([r.lv,profile.coins,potions,(fight/60).toFixed(1),casts.join('+'),Math.round(exposure/60)].join('/'));
      potions=0;
    }
  }
  console.log(I.HEROES[hero].name,'等级 / 余款 / 区域红药用量 / 首领秒数 / 两阶段出招 / 破绽秒数',legs.join('  '));
}
