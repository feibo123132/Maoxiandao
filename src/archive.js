(() => {
  'use strict';
  const I=globalThis.Isle;
  const {SAVE_KEY,HEROES,createProfile,playerName,serializeProfile}=I;
  const parse=text=>{try { return JSON.parse(text); } catch { return null; }};
  const validId=id=>typeof id==='string' && /^[a-z0-9-]{1,120}$/.test(id);
  const validRole=raw=>playerName(raw?.name) && Number.isInteger(raw.hero) && HEROES[raw.hero] &&
    Array.isArray(raw.records) && raw.rpg;

  // One independent key per character. Never overwrite the original shared-party save or sibling keys.
  class Archive {
    constructor(storage,motion=true,account='') {
      const scope=account ? SAVE_KEY+':cloud:'+encodeURIComponent(account) : SAVE_KEY;
      this.prefix=scope+':role:';
      this.activeKey=scope+':current';
      this.prefsKey=scope+':defaults';
      this.migrated=scope+':converted';
      this.syncKey=scope+':synced';
      this.account=account;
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
          if(!key?.startsWith(this.prefix)) continue;
          const id=key.slice(this.prefix.length);
          const raw=parse(storage.getItem(key));
          if(!validId(id) || !validRole(raw)) {
            this.damaged=true;
            continue;
          }
          this.slots.set(id,createProfile(raw,motion));
        }
        const active=storage.getItem(this.activeKey);
        this.active=this.slots.has(active) ? active : (this.slots.keys().next().value || '');
        this.defaults=parse(storage.getItem(this.prefsKey));
        if(account) return;
        const old=storage.getItem(SAVE_KEY);
        if(old && !storage.getItem(this.migrated) && !this.slots.has('legacy')) {
          const raw=parse(old);
          if(!Array.isArray(raw?.records)) { this.damaged=true;return; }
          const legacy=createProfile(raw,motion);
          if(!this.defaults) this.defaults=legacy.prefs;
          if(legacy.rpg.visits.some(Boolean) || legacy.records.some(r=>r.stars) ||
              legacy.coins || legacy.rpg.serial || legacy.rpg.xp || legacy.rpg.lv>1) {
            legacy.name=this.unique(legacy.name || HEROES[legacy.hero].name);
            this.slots.set('legacy',createProfile(legacy,motion));
            if(!this.active) this.active='legacy';
            storage.setItem(this.prefix+'legacy',serializeProfile(this.slots.get('legacy')));
          }
          storage.setItem(this.migrated,'1');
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

    add(name,hero,source,roleId) {
      name=playerName(name);
      if(!name || !Number.isInteger(hero) || !HEROES[hero]) throw Error('请选择职业，并填写 1 至 8 字的角色名');
      if(source) name=this.unique(name);
      else if(name!==this.unique(name)) throw Error('这个名字已经有存档了，请换一个名字');
      const p=createProfile(source ? {...source,name,hero:source.hero} : {name,hero,prefs:this.defaults},this.motion);
      const stamp=roleId || (this.account ? crypto.randomUUID() : Date.now().toString(36));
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
      try { this.storage.setItem(this.activeKey,id); } catch { this.error=true; }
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
          this.storage.setItem(this.prefix+this.active,text);
          this.storage.setItem(this.activeKey,this.active);
        } else this.storage.setItem(this.prefsKey,JSON.stringify(this.defaults));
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
      try { this.storage?.setItem(this.prefix+id,serializeProfile(updated)); }
      catch { throw Error('无法保存新名字，请先导出备份'); }
      this.slots.set(id,updated);
      return name;
    }

    remove(id,confirmedName) {
      const chosen=this.slots.get(id);
      if(!chosen || confirmedName!==chosen.name) return false;
      try {
        if(id==='legacy') this.storage?.setItem(this.migrated,'1');
        this.storage?.removeItem(this.prefix+id);
      } catch { this.error=true;return false; }
      this.slots.delete(id);
      if(id===this.active) {
        this.active='';
        const next=this.slots.keys().next().value;
        if(next) this.use(next);
      }
      return true;
    }

    snapshot() {
      return new Map([...this.slots].map(([id,profile])=>[id,serializeProfile(profile)]));
    }

    applySnapshot(previous,incoming) {
      const current=this.snapshot();
      for(const id of new Set([...previous.keys(),...incoming.keys()])) {
        const value=incoming.get(id);
        if(current.get(id)!==previous.get(id) || value===current.get(id)) continue;
        try {
          if(value) this.storage?.setItem(this.prefix+id,value);
          else this.storage?.removeItem(this.prefix+id);
        } catch { this.error=true; }
        if(value) this.slots.set(id,JSON.parse(value));
        else this.slots.delete(id);
      }
      if(!this.slots.has(this.active)) this.active=this.slots.keys().next().value || '';
    }

    static decode(entries) {
      if(!Array.isArray(entries)) throw Error('存档格式有误');
      const result=new Map();
      for(const entry of entries) {
        if(!Array.isArray(entry) || entry.length!==2) throw Error('存档格式有误');
        const [id,value]=entry;
        if(!validId(id) || typeof value!=='string' || !validRole(parse(value)) || result.has(id)) {
          throw Error('存档格式有误');
        }
        result.set(id,value);
      }
      return result;
    }
  }

  I.Archive=Archive;
})();
