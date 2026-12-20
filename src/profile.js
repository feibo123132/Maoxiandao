(() => {
  'use strict';
  const Isle = globalThis.Isle;
  const {STAGES,HEROES,UPGRADES,DEFAULTS,validKey,clamp} = Isle;
  const SAVE_KEY = 'windchime-isle-1';
  const number = (n,def,max) => Number.isFinite(n) ? clamp(Math.round(n),0,max) : def;
  const cost = level => [90,155,235,340,460][level];

  function playerName(value) {
    if(typeof value!=='string') return '';
    const name=value.normalize('NFKC').trim();
    return /^[\p{L}\p{N}][\p{L}\p{N}·_-]{0,7}$/u.test(name) ? name : '';
  }

  function createProfile(data = {}, motion = true) {
    const prefs = data?.prefs || {};
    const hero=number(data?.hero,0,HEROES.length-1), name=playerName(data?.name);
    const legacy=Isle.legacyStages && [6,24].includes(data?.records?.length);
    const source=i=>legacy ? Isle.legacyStages.indexOf(i) : i;
    const records = STAGES.map((_,i) => {
      const r = data?.records?.[source(i)];
      return {stars:number(r?.stars,0,3),bells:number(r?.bells,0,3),time:number(r?.time,0,999999)};
    });
    const rpg=Isle.RPG.restore(data?.rpg,records);
    let bridge=0;
    if(legacy) {
      rpg.lore=STAGES.map((_,i)=>!!data.rpg?.lore?.[source(i)]);
      // Only bridge the old, uninterrupted route. New stages remain unplayed and award their own stars.
      for(const i of Isle.legacyStages) {
        if(!records[i].stars) break;
        bridge=i+1;
      }
      rpg.lv=Math.max(rpg.lv,STAGES[Math.min(bridge,STAGES.length-1)].minLevel);
    } else if(data?.bridge && Isle.legacyStages) {
      for(const i of Isle.legacyStages) {
        if(i>=data.bridge || !records[i].stars) break;
        bridge=i+1;
      }
    }
    if(name) {
      rpg.job=hero;
      // Keep the inventory intact when converting a former shared-party save.
      for(const item of rpg.gear) item.job=hero;
      for(let i=0;i<HEROES.length;i++) if(i!==hero) rpg.worn[i]=0;
    }
    const keys = Object.fromEntries(Object.keys(DEFAULTS).map(k=>[k,prefs.keys?.[k]]));
    if (!prefs.keyLayout && keys.skill==='KeyL' && keys.dash==='KeyU') {
      keys.skill = DEFAULTS.skill;
      keys.dash = DEFAULTS.dash;
    }
    // Preserve bindings from the eight-action edition, including custom keys now used by new actions.
    const used=new Set(Object.values(keys).filter(validKey));
    for (const [name,key] of Object.entries(DEFAULTS)) {
      if (keys[name]!==undefined) continue;
      keys[name]=used.has(key) ? [...Object.values(DEFAULTS),'KeyT','KeyY','KeyG','KeyH'].find(k=>!used.has(k)) : key;
      used.add(keys[name]);
    }
    const values = Object.values(keys);
    const valid = values.every(validKey) && new Set(values).size===values.length;
    return {
      name,hero,bridge,records,coins:number(data?.coins,0,99999999),rpg,
      trials:Array.from({length:HEROES.length*3},(_,i)=>number(data?.trials?.[i],0,9999999)),
      upgrades:Object.fromEntries(UPGRADES.map(({key})=>[key,number(data?.upgrades?.[key],0,5)])),
      prefs:{
        difficulty:number(prefs.difficulty,1,2),
        music:number(prefs.music,48,100), effects:number(prefs.effects,67,100),
        muted:!!prefs.muted, motion:typeof prefs.motion==='boolean' ? prefs.motion : motion,
        touchMode:number(prefs.touchMode,0,2), keyLayout:3, keys:valid ? keys : {...DEFAULTS}
      }
    };
  }

  function entry(profile,index) {
    if(!Number.isInteger(index) || !STAGES[index]) return {allowed:false,reason:'关卡不存在'};
    const level=STAGES[index].minLevel || 1;
    const missing=profile.records.findIndex((r,i)=>i>=profile.bridge && i<index && !r.stars);
    const r=profile.rpg;
    let xp=0;
    if(r.lv<level) {
      xp=-r.xp;
      for(let lv=r.lv;lv<level;lv++) xp+=Isle.RPG.threshold(lv);
    }
    const reason=missing>=0 ? '先通过「'+STAGES[missing].name+'」' :
      xp>0 ? '需 Lv.'+level+'，还差 '+xp+' 经验' : '';
    return {allowed:!reason,level,xp,missing,reason};
  }
  const canEnter=(profile,index)=>entry(profile,index).allowed;
  const tower=STAGES.findIndex(s=>s.boss==='dragon');
  const canTrial=profile=>!!profile.records[tower]?.stars && canEnter(profile,tower);
  const canGiant=profile=>!!profile.records.at(-1)?.stars;
  function riftStage(layer) {
    const region=Isle.REGIONS[(layer-1)%Isle.REGIONS.length];
    return region ? region.first+region.count-1 : -1;
  }
  function canRift(profile,layer) {
    if(!canTrial(profile) || !Number.isSafeInteger(layer) || layer!==profile.rpg.rift+1) return false;
    const stage=STAGES[riftStage(layer)];
    return !!stage && canEnter(profile,Isle.REGIONS[stage.area].first);
  }
  const nextStory=profile=>profile.records.findIndex((r,i)=>i>=profile.bridge && !r.stars);
  function unlock(profile) {
    const i=STAGES.findIndex((s,j)=>j>=profile.bridge && !profile.records[j].stars || profile.rpg.lv<(s.minLevel || 1));
    if(i<0) return STAGES.length-1;
    return canEnter(profile,i) ? i : Math.max(0,i-1);
  }

  function bank(profile,g) {
    if (g.status!=='clear' || g.paid) return false;
    g.paid = true;
    const result = g.result();
    if(g.courier) { g.settle(); return true; }
    if (g.rift || g.giant) {
      g.settle(false);
      profile.coins+=result.reward;
      return true;
    }
    if (g.trial) {
      const index = g.players[0].hero*3+g.difficulty;
      const old = profile.trials[index];
      g.newBest = !old || result.ticks<old;
      if (g.newBest) profile.trials[index] = result.ticks;
      profile.coins += result.reward;
      return true;
    }
    const record = profile.records[g.stage];
    if (g.settle) g.settle(!record.stars);
    record.stars = Math.max(result.stars,record.stars);
    record.bells = Math.max(result.bells,record.bells);
    record.time = Math.min(result.seconds,record.time || Infinity);
    profile.coins += result.reward;
    return true;
  }

  function improve(profile,key) {
    if (!UPGRADES.some(u=>u.key===key)) return false;
    const price = cost(profile.upgrades[key]);
    if (!price || price>profile.coins) return false;
    profile.coins -= price;
    profile.upgrades[key]++;
    return true;
  }

  function serializeProfile(profile) {
    const {touch,labels,...prefs} = profile.prefs;
    return JSON.stringify({...profile,prefs});
  }

  function readBackup(text) {
    if (typeof text !== 'string' || text.length > 131072) throw Error('存档文件过大');
    let value;
    try { value = JSON.parse(text); }
    catch { throw Error('无法读取存档文件'); }
    const data = value?.profile;
    if (value?.format!==SAVE_KEY || !Array.isArray(data?.records) ||
        ![6,Isle.legacyStages?.length,STAGES.length].includes(data.records.length) || !data.records.every(r=>r && Number.isInteger(r.stars) &&
          Number.isInteger(r.bells) && Number.isInteger(r.time)) ||
        !Number.isInteger(data.coins) || !data.prefs || !data.upgrades) {
      throw Error('请选择从《风铃岛》导出的存档');
    }
    return createProfile(data);
  }

  Object.assign(Isle, {SAVE_KEY,playerName,createProfile,entry,canEnter,canTrial,canGiant,riftStage,canRift,nextStory,unlock,bank,improve,cost,serializeProfile,readBackup});
})();
