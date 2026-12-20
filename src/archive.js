(() => {
  'use strict';
  const I=globalThis.Isle;
  const {SAVE_KEY,HEROES,createProfile,playerName,serializeProfile}=I;
  const prefix=SAVE_KEY+':role:',activeKey=SAVE_KEY+':current',prefsKey=SAVE_KEY+':defaults';
  const migrated=SAVE_KEY+':converted';
  const parse=text=>{try { return JSON.parse(text); } catch { return null; }};

  // One independent key per character. Never overwrite the original shared-party save or sibling keys.
  class Archive {
    constructor(storage,motion=true) {
      this.storage=storage;
      this.motion=motion;
      this.active='';
      this.slots=new Map();
      this.error=!storage;
      this.damaged=false;
      if(!storage) return;
      try {
        for(let i=0;i<storage.length;i++) {
          const key=storage.key(i);
          if(!key?.startsWith(prefix)) continue;
          const id=key.slice(prefix.length);
          const raw=parse(storage.getItem(key));
          if(!/^[a-z0-9-]+$/.test(id) || !playerName(raw?.name) || !Number.isInteger(raw.hero) || !HEROES[raw.hero] ||
              !Array.isArray(raw.records) || !raw.rpg) {
            this.damaged=true;
            continue;
          }
          this.slots.set(id,createProfile(raw,motion));
        }
        const active=storage.getItem(activeKey);
        this.active=this.slots.has(active) ? active : (this.slots.keys().next().value || '');
        this.defaults=parse(storage.getItem(prefsKey));
        const old=storage.getItem(SAVE_KEY);
        if(old && !storage.getItem(migrated) && !this.slots.has('legacy')) {
          const raw=parse(old);
          if(!Array.isArray(raw?.records)) { this.damaged=true;return; }
          const legacy=createProfile(raw,motion);
          if(!this.defaults) this.defaults=legacy.prefs;
          if(legacy.rpg.visits.some(Boolean) || legacy.records.some(r=>r.stars) ||
              legacy.coins || legacy.rpg.serial || legacy.rpg.xp || legacy.rpg.lv>1) {
            legacy.name=this.unique(legacy.name || HEROES[legacy.hero].name);
            this.slots.set('legacy',createProfile(legacy,motion));
            if(!this.active) this.active='legacy';
            storage.setItem(prefix+'legacy',serializeProfile(this.slots.get('legacy')));
          }
          storage.setItem(migrated,'1');
        }
      } catch { this.error=true; }
    }

    unique(name) {
      const names=new Set(Array.from(this.slots.values(),p=>p.name.toLowerCase()));
      let candidate=name;
      for(let i=2;names.has(candidate.toLowerCase());i++) {
        candidate=Array.from(name).slice(0,8-String(i).length).join('')+i;
      }
      return candidate;
    }

    read(id=this.active) {
      return createProfile(this.slots.get(id) || {prefs:this.defaults},this.motion);
    }

    add(name,hero,source) {
      name=playerName(name);
      if(!name || !Number.isInteger(hero) || !HEROES[hero]) throw Error('请选择职业，并填写 1 至 8 字的角色名');
      if(source) name=this.unique(name);
      else if(name!==this.unique(name)) throw Error('这个名字已经有存档了，请换一个名字');
      const p=createProfile(source ? {...source,name,hero:source.hero} : {name,hero,prefs:this.defaults},this.motion);
      const stamp=Date.now().toString(36);
      let id=stamp;
      for(let i=1;this.slots.has(id);i++) id=stamp+'-'+i;
      this.active=id;
      this.slots.set(id,p);
      this.write(p);
      return id;
    }

    use(id) {
      if(!this.slots.has(id)) return false;
      this.active=id;
      try { this.storage.setItem(activeKey,id); } catch { this.error=true; }
      return true;
    }

    write(profile) {
      const text=serializeProfile(profile);
      const bound=this.slots.get(this.active);
      if(bound && (bound.hero!==profile.hero || bound.name!==profile.name)) return false;
      if(bound) this.slots.set(this.active,JSON.parse(text));
      else this.defaults=JSON.parse(text).prefs;
      try {
        if(bound) {
          this.storage.setItem(prefix+this.active,text);
          this.storage.setItem(activeKey,this.active);
        } else this.storage.setItem(prefsKey,JSON.stringify(this.defaults));
        this.error=false;
      } catch { this.error=true; }
      return !this.error;
    }

    rename(id,value) {
      const chosen=this.slots.get(id),name=playerName(value);
      if(!chosen || !name) throw Error('请填写 1 至 8 字的角色名');
      if(name.toLowerCase()!==chosen.name.toLowerCase() && this.unique(name)!==name)
        throw Error('这个名字已经有存档了，请换一个名字');
      const updated={...chosen,name};
      try { this.storage?.setItem(prefix+id,serializeProfile(updated)); }
      catch { throw Error('无法保存新名字，请先导出备份'); }
      this.slots.set(id,updated);
      return name;
    }

    remove(id,confirmedName) {
      const chosen=this.slots.get(id);
      if(!chosen || confirmedName!==chosen.name) return false;
      try {
        if(id==='legacy') this.storage?.setItem(migrated,'1');
        this.storage?.removeItem(prefix+id);
      } catch { this.error=true;return false; }
      this.slots.delete(id);
      if(id===this.active) {
        this.active='';
        const next=this.slots.keys().next().value;
        if(next) this.use(next);
      }
      return true;
    }
  }

  I.Archive=Archive;
})();
