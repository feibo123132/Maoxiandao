(() => {
  'use strict';
  const I=globalThis.Isle;
  const env='jieyou-3gr01mvob9ad92de';
  const collection='windchime_archives';
  const sdkUrl='https://static.cloudbase.net/cloudbase-js-sdk/2.25.3/cloudbase.full.js';
  const sessionKey=I.SAVE_KEY+':cloud:remember';
  const same=(a,b)=>a.size===b.size && [...a].every(([id,value])=>b.get(id)===value);
  let appPromise;

  function loadSDK() {
    if(globalThis.cloudbase) return Promise.resolve(globalThis.cloudbase);
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=sdkUrl;
      const fail=()=>{
        clearTimeout(timeout);
        script.remove();
        reject(Error('无法连接腾讯云，请检查网络后重试'));
      };
      const timeout=setTimeout(fail,12000);
      script.onerror=fail;
      script.onload=()=>{
        clearTimeout(timeout);
        if(globalThis.cloudbase) resolve(globalThis.cloudbase);
        else fail();
      };
      document.head.appendChild(script);
    });
  }

  function connect() {
    if(!appPromise) appPromise=loadSDK().then(sdk=>sdk.init({env,endPointMode:'GATEWAY',persistence:'local'}))
      .catch(error=>{appPromise=null;throw error;});
    return appPromise;
  }

  function checked(response) {
    if(response?.error) throw response.error;
    if(response?.code) throw Error(response.message || '腾讯云请求失败');
    return response;
  }

  async function session(app) {
    const auth=app.auth();
    if(auth.hasLoginState()===null) return null;
    const login=checked(await auth.getLoginState());
    const user=login?.user, id=user?.uid || user?.id;
    return id && !login.isAnonymous && !user.isAnonymous ? {id} : null;
  }

  async function sendCode(app,email) {
    const auth=app.auth();
    const verificationInfo=checked(await auth.getVerification({email}));
    return async verificationCode=>{
      checked(await auth.signInWithEmail({email,verificationInfo,verificationCode}));
      const user=await session(app);
      if(!user) throw Error('登录会话未建立，请重新获取验证码');
      return user;
    };
  }

  function database(app,uid) {
    const saves=app.database().collection(collection);
    const match={_id:uid,_openid:'{openid}'};
    return {
      async read() {
        const {data:rows}=checked(await saves.where(match).get());
        if(!Array.isArray(rows)) throw Error('无法读取云端存档');
        if(!rows.length) return {revision:0,roles:new Map()};
        const {revision,payload}=rows[0];
        if(!Number.isSafeInteger(revision) || revision<1 || typeof payload!=='string') throw Error('云端存档格式有误');
        return {revision,roles:I.Archive.decode(JSON.parse(payload))};
      },
      async write(revision,roles) {
        const data={revision:revision+1,payload:JSON.stringify([...roles])};
        if(revision===0) {
          try {
            checked(await saves.add({_id:uid,...data}));
            return true;
          } catch(error) {
            // Another browser may have created the document between our read and insert.
            if((await this.read()).revision) return false;
            throw error;
          }
        }
        const result=await saves.where({...match,revision}).update(data);
        checked(result);
        if(!Number.isInteger(result.updated)) throw Error('腾讯云没有返回更新结果');
        return result.updated===1;
      }
    };
  }

  function merge(base,local,remote) {
    const roles=new Map(remote);
    let conflicts=0;
    for(const id of new Set([...base.keys(),...local.keys()])) {
      const before=base.get(id),ours=local.get(id),theirs=remote.get(id);
      if(before===ours || ours===theirs) continue;
      if(theirs===before) {
        if(ours) roles.set(id,ours);
        else roles.delete(id);
      } else {
        conflicts++;
        if(ours && theirs) {
          const copy=JSON.parse(theirs);
          const suffix='云备';
          copy.name=Array.from(copy.name).slice(0,8-suffix.length).join('')+suffix;
          roles.set(crypto.randomUUID(),I.serializeProfile(copy));
        }
        if(ours) roles.set(id,ours);
      }
    }
    return {roles,conflicts};
  }

  class Sync {
    constructor(archive,remote) {
      this.archive=archive;
      this.remote=remote;
      this.base=new Map();
      try {
        const text=archive.storage?.getItem(archive.syncKey);
        if(text) this.base=I.Archive.decode(JSON.parse(text));
      } catch { archive.error=true; }
    }

    hasChanges() {
      return !same(this.base,this.archive.snapshot());
    }

    sync() {
      if(!this.running) this.running=this.transfer().finally(()=>{this.running=null;});
      return this.running;
    }

    async transfer() {
      const local=this.archive.snapshot();
      for(let attempt=0;attempt<4;attempt++) {
        const {revision,roles:remote}=await this.remote.read();
        const result=merge(this.base,local,remote);
        if(!same(remote,result.roles) && !await this.remote.write(revision,result.roles)) continue;
        this.archive.applySnapshot(local,result.roles);
        this.base=result.roles;
        try { this.archive.storage?.setItem(this.archive.syncKey,JSON.stringify([...this.base])); }
        catch { this.archive.error=true; }
        return result.conflicts;
      }
      throw Error('另一端正在保存，请稍后重试');
    }
  }

  function importLocal(archive,local) {
    const key=I.SAVE_KEY+':cloud:device';
    let device=local.storage?.getItem(key);
    if(!device || !/^[a-f0-9-]{36}$/.test(device)) {
      device=crypto.randomUUID();
      local.storage?.setItem(key,device);
    }
    const active=archive.active;
    let count=0;
    for(const [id,profile] of local.slots) {
      const copiedId='import-'+device+'-'+id;
      if(archive.slots.has(copiedId)) continue;
      archive.add(profile.name,profile.hero,profile,copiedId);
      count++;
    }
    if(active) archive.use(active);
    return count;
  }

  I.CloudSave={connect,session,sendCode,database,Sync,importLocal,sessionKey,
    async signOut(app) { checked(await app.auth().signOut()); }};
})();
