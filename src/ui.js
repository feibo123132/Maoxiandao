(() => {
  'use strict';
  const breeze = document.querySelector('.breeze');
  for (let i = 0; i < 30; i++) {
    const s = document.createElement(i < 10 ? 'i' : 'b');
    s.style.top = (i * 47 % 95 + (i < 10 ? 26 : 2)) + '%';
    if (i >= 10) s.style.left = (i * 31 % 97 + 1) + '%';
    s.style.animationDuration = (i < 10 ? 11 + i * 1.1 : 3 + i % 5) + 's';
    s.style.animationDelay = -(i * 2.84) + 's';
    s.style.fontSize = (.56 + i * .49 % 1) + 'em';
    breeze.appendChild(s);
  }
})();

(() => {
  'use strict';
  const {
    art, Renderer, Adventure, HEROES, STAGES, AREAS, MONSTERS, CHARMS, UPGRADES, DIFFICULTIES,
    Input, DEFAULTS, KEY_NAMES, unlock, bank, improve, cost, SAVE_KEY
  } = globalThis.Isle;
  const {icon} = art;
  const $ = sel => document.querySelector(sel);
  const root = $('#isle'), layer = $('#layer'), field = $('#field'), tools = $('#tools');
  const touch = $('#touch');
  const canvas = $('#world');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(orientation: portrait)');
  const coarse = matchMedia('(pointer: coarse)');
  let storage;
  try { storage=localStorage; } catch { /* The archive still works in memory. */ }
  const localArchive=new Isle.Archive(storage,!reduced.matches);
  let archive=localArchive;
  const Cloud=Isle.CloudSave;
  const canCloud=/^https?:$/.test(location.protocol);
  let cloudApp, cloudSync, cloudVerify, cloudTimer, cloudEmail='';
  let cloudBusy=false, cloudStatus='';
  let saveError=archive.error, draftHero=-1, draftName='', removing='', renaming='';
  const profile=archive.read();
  const {pic,btn,tabs,Quests,RPG}=Isle;
  Quests.refresh(profile);
  const prefs = profile.prefs;
  const input = new Input(prefs);
  const renderer = new Renderer(canvas,prefs);
  const audio = new Isle.Sound(prefs);
  let game = null, screen = 'title', selectedStage=unlock(profile);
  let chapter=STAGES[selectedStage].area,town=null, miniFrame=0, rift=0;
  const townUI=$('#town-ui');
  let pendingSave = null;
  let parents = [], activeTab = 0, binding = '', noticeTimer = 0;
  let last = 0, lag = 0, frameId = 0, freeze = 0;
  let ready = false, loading = false;
  const loaded = art.load().then(() => { ready = true; }).catch(error => {
    notify(error.message+'，请检查 assets 目录',10000);
  });

  function save() {
    const failed=!archive.write(profile);
    if(failed && !saveError) notify('浏览器限制了本地存档，请从角色列表导出备份。');
    saveError=failed;
    queueCloudSave();
  }

  function queueCloudSave() {
    if(!cloudSync || cloudTimer || !cloudSync.hasChanges()) return;
    cloudTimer=setTimeout(()=>{
      cloudTimer=null;
      void syncCloud();
    },2000);
  }

  function rememberCloud(on) {
    try {
      if(on) storage?.setItem(Cloud.sessionKey,'1');
      else storage?.removeItem(Cloud.sessionKey);
    } catch { /* The SDK session still works in this tab. */ }
  }

  async function syncCloud(force=false) {
    const sync=cloudSync;
    if(!sync || !force && !sync.hasChanges()) return true;
    const active=archive.active;
    const previous=archive.slots.get(active);
    try {
      const conflicts=await sync.sync();
      if(sync!==cloudSync) return false;
      cloudStatus='云存档已同步';
      if(conflicts) notify('两端都改过存档，已保留有进度的版本。同一角色的另一份加注「云备」。',5200);
      if(!game && ['title','roster'].includes(screen) &&
          (archive.active!==active || archive.slots.get(active)!==previous)) loadActive();
      queueCloudSave();
      return true;
    } catch {
      cloudStatus='云同步未完成 · 本机缓存保留';
      return false;
    } finally {
      if(screen==='roster' && !cloudBusy) refresh();
    }
  }

  async function cloudOperation(task,message) {
    if(cloudBusy) return;
    cloudBusy=true;
    try { await task(); }
    catch { notify(message,4800); }
    finally {
      cloudBusy=false;
      if(screen==='roster') refresh();
    }
  }

  async function openCloud(user) {
    archive=new Isle.Archive(storage,!reduced.matches,user.id);
    cloudSync=new Cloud.Sync(archive,Cloud.database(cloudApp,user.id));
    cloudStatus='正在读取云存档';
    rememberCloud(true);
    await syncCloud(true);
    activate(archive.active);
    push('roster');
  }

  function requestCloudCode() {
    const field=$('#cloud-email');
    if(!field.reportValidity()) return;
    void cloudOperation(async()=>{
      cloudEmail=field.value.trim();
      cloudApp=await Cloud.connect();
      cloudVerify=await Cloud.sendCode(cloudApp,cloudEmail);
      if(screen==='cloud') {
        refresh();
        $('#cloud-email').value=cloudEmail;
        $('#cloud-code').focus();
        notify('验证码已发送，请查收邮箱');
      }
    },'无法发送验证码，请检查邮箱、网络或稍后重试');
  }

  function verifyCloudCode() {
    const field=$('#cloud-code');
    if(!cloudVerify || !field.reportValidity()) return;
    void cloudOperation(async()=>{
      const user=await cloudVerify(field.value.trim());
      cloudVerify=null;
      await openCloud(user);
    },'验证失败，请检查验证码或重新获取');
  }

  function restoreCloud() {
    if(!canCloud) return;
    try { if(!storage?.getItem(Cloud.sessionKey)) return; }
    catch { return; }
    void cloudOperation(async()=>{
      cloudApp=await Cloud.connect();
      const user=await Cloud.session(cloudApp);
      if(user) await openCloud(user);
      else rememberCloud(false);
    },'无法恢复云端登录，可从角色存档重新连接');
  }

  function exportSave(target=profile) {
    if(!target?.name) return;
    const data = '{"format":"'+SAVE_KEY+'","profile":'+Isle.serializeProfile(target)+'}';
    const url = URL.createObjectURL(new Blob([data],{type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download='风铃岛-'+target.name+'.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  async function loadSave(file) {
    const from=screen;
    if (!file || !['settings','roster'].includes(from) || game && !game.town) return;
    if (file.size>131072) return notify('请选择从《风铃岛》导出的存档');
    try {
      const data=Isle.readBackup(await file.text());
      if (screen!==from) return;
      clearTimeout(noticeTimer);
      $('#notice').hidden=true;
      pendingSave=data;
      push('importSave');
    } catch (error) {
      notify(error.message);
    }
  }

  function importView() {
    const total=k=>pendingSave.records.reduce((n,r)=>n+r[k],0);
    return panel('导入存档',`<div class="map-summary">
      <span>${icon(7)}${total('stars')} / ${STAGES.length*3}</span><span>${icon(5)}${total('bells')} / ${STAGES.length*3}</span>
      <span>Lv.${pendingSave.rpg.lv}</span></div>
      <p>作为「${archive.unique(pendingSave.name || HEROES[pendingSave.hero].name)} · ${HEROES[pendingSave.hero].job}」新建独立存档，保留原有角色。</p>
      <footer>${button('close','取消','','data-default')}${button('confirmSave','确认导入','honey')}</footer>`);
  }

  function notify(text, ms=2400) {
    const notice = $('#notice');
    notice.textContent = text;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(()=>{notice.hidden=true;},ms);
  }

  const svg = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const button = (action,text,kind='',attrs='') =>
    `<button class="plank ${kind}" data-action="${action}" ${attrs}>${text}</button>`;
  const close = '<button class="round close" data-action="close" aria-label="返回" title="返回 (Esc)">'+svg('close')+'</button>';
  const key = text => `<kbd>${text}</kbd>`;
  const stars = n => `<span class="stars" aria-label="${n}星">${[1,2,3].map(i=>`<span class="${n<i?'dim':''}">${icon(7)}</span>`).join('')}</span>`;
  const code=Isle.chapterCode;
  const timeText = s => Math.floor(s/60)+'′ '+String(s%60).padStart(2,'0')+'″';
  const choose = (action,value,text,on,cls='') =>
    `<button class="${cls}" data-action="${action}" data-value="${value}" aria-pressed="${on}">${text}</button>`;

  function panel(title,body,cls='',cancellable=true) {
    return `<section class="panel ${cls}" role="dialog" aria-modal="true" aria-label="${title}">
      <h2>${title}</h2>${cancellable ? close : ''}${body}</section>`;
  }

  function updateTools() {
    const mute = $('[data-action="mute"]');
    mute.innerHTML = svg(prefs.muted?'off':'sound');
    mute.title = prefs.muted ? '开启声音' : '静音';
    mute.setAttribute('aria-label',mute.title);
    const full = $('[data-action="full"]');
    full.innerHTML = svg(document.fullscreenElement?'small':'full');
    full.title = document.fullscreenElement ? '退出全屏' : '全屏';
    full.setAttribute('aria-label',full.title);
    full.hidden = !document.fullscreenEnabled;
    root.classList.toggle('reduce',!prefs.motion);
    prefs.touch = prefs.touchMode === 1 || prefs.touchMode === 0 && coarse.matches;
    touch.hidden = screen!=='play' || !prefs.touch;
    townUI.hidden=screen!=='town';
    $('.pause').hidden=!!game?.town;
    audio.volume();
  }

  function loadActive() {
    const next=archive.read();
    Object.assign(prefs,next.prefs);
    Object.assign(profile,next,{prefs});
    game=town=null;
    selectedStage=unlock(profile);
    input.bind(prefs.keys);
    Quests.refresh(profile);
  }

  function activate(id) {
    if(id && !archive.use(id)) return;
    loadActive();
    parents=[];
    save();
    home();
  }

  function newRole() {
    if(screen!=='create') return;
    const field=$('#role-name');
    try {
      const id=archive.add(field.value,draftHero);
      activate(id);
      travel();
    } catch(e) {
      notify(e.message);
      if(draftHero<0) $('.hero').focus();
      else field.focus();
    }
  }

  function rosterView() {
    const list=[...archive.slots].sort(([a],[b])=>Number(b===archive.active)-Number(a===archive.active));
    const cards=list.map(([id,p])=>{
      const stage=unlock(p), cleared=p.records.filter(s=>s.stars).length;
      const job=RPG.PATHS[p.hero][p.rpg.paths[p.hero]-1]?.[0] || HEROES[p.hero].job;
      return `<div class="save-slot inset ${id===archive.active?'current':''}">
        <canvas data-avatar="${id}" width="224" height="200" aria-label="${p.name}的装扮"></canvas>
        <div class="save-meta">
          <h3>${p.name} <small>Lv.${p.rpg.lv}</small></h3>
          <b>${job}　·　${cleared} / ${STAGES.length} 关</b>
          <small>${p.records.at(-1).stars?'已完成主线航程':code(stage)+'　'+STAGES[stage].name}</small>
        </div>
        ${btn('loadSlot',id,'进入游戏','green',false,id===archive.active)}
        <div class="save-options">${btn('renameSlot',id,'改名')+btn('exportSlot',id,'导出')+btn('deleteSlot',id,'删除')}</div>
      </div>`;
    }).join('');
    const cloudTools=cloudSync
      ? `<div class="cloud-bar"><span role="status">${cloudStatus}</span>${btn('cloudSync',0,'立即同步')}${localArchive.slots.size?btn('cloudImport',0,'导入本机角色'):''}${btn('cloudLogout',0,'退出云账号')}</div>`
      : canCloud ? `<div class="cloud-bar"><span>本机存档</span>${btn('cloudLogin',0,'登录云存档','green')}</div>` : '';
    return panel('角色存档',`${cloudTools}<div class="roster-list scroll">${cards || '<p>还没有角色。选择一个职业，给冒险者取个名字吧。</p>'}</div>
      <footer>${button('newSlot','新建角色','honey',cards?'':'data-default')}
      <button class="text-btn" data-action="import">${icon(5)} 导入备份</button>
      <input type="file" id="restore" accept=".json" hidden aria-label="选择角色备份"></footer>
      <p class="foot-note">${saveError?'当前无法写入本地存档，请先导出备份。':archive.damaged?'有存档无法读取，已保留原文件。可导入备份恢复。':'每个角色单独保存。导入备份会创建独立存档。'}</p>`,'roster');
  }

  function cloudView() {
    return panel('登录云存档',`<p>不同浏览器和设备使用同一个邮箱，即可继续冒险。</p>
      <div class="cloud-fields">
        <label class="name-field cloud-field"><span>邮箱</span><input id="cloud-email" type="email" autocomplete="email" placeholder="请输入邮箱" required ${cloudVerify?'readonly':''}></label>
        ${cloudVerify?`<label class="name-field cloud-field"><span>验证码</span><input id="cloud-code" inputmode="numeric" autocomplete="one-time-code" placeholder="6 位验证码" pattern="[0-9]{6}" maxlength="6" required></label>`:''}
      </div>
      <footer>${cloudVerify ? btn('cloudReset',0,'更换邮箱或重新发送')+btn('cloudVerify',0,'登录','green',false,true)
        : btn('cloudCode',0,'发送验证码','green',false,true)}</footer>`,'removal');
  }

  function renameView() {
    const p=archive.slots.get(renaming);
    return panel('更改名字',`<p>${HEROES[p.hero].job}　Lv.${p.rpg.lv}　·　职业和冒险进度保持不变</p>
      <label class="name-field">新名字<input id="rename-name" value="${p.name}" autocomplete="off" spellcheck="false" maxlength="16"></label>
      <footer>${button('close','取消','sea')+btn('confirmRename',renaming,'保存名字','green',false,true)}</footer>`,'removal');
  }

  function deleteView() {
    const p=archive.slots.get(removing);
    return panel('删除角色',`<p>将删除「${p.name}」及其装备、伙伴和关卡记录。此操作无法撤销。</p>
      <label class="name-field">输入角色名确认<input id="delete-name" autocomplete="off" maxlength="16"></label>
      <footer>${button('close','取消','sea','data-default')+btn('exportSlot',removing,'先导出备份')+btn('confirmDelete',removing,'确认删除','danger')}</footer>`,'removal');
  }

  function createView() {
    const hero=HEROES[draftHero];
    const choices=HEROES.map((h,i)=>choose('hero',i,`<div class="hero-art ${h.id}"></div>
      <div class="hero-label"><strong>${h.name}</strong><small>${h.job}</small></div>
      <span class="tick">${svg('tick')}</span>`,draftHero===i,'hero '+h.id)).join('');
    return panel('创建角色',`<div class="hero-grid">${choices}</div>
      <div class="hero-info">${icon(hero?.icon ?? 2)}<span>${hero?.detail || '先选择职业。每个角色只属于一个职业，想体验其他职业可以另建新档。'}</span></div>
      <div class="level-line">
        <label class="name-field">角色名<input id="role-name" type="text" placeholder="请输入名字" maxlength="16" autocomplete="off" spellcheck="false"></label>
        <div class="contract"><b>${hero?.job || '尚未选择职业'}</b><small>建档后职业固定</small></div>
        ${button('createRole','建档进村','honey','data-default')}
      </div><p class="foot-note">名字可用 1 至 8 个汉字、字母或数字。角色从 1 级出发，装备和进度独立保存。</p>`,'selection create');
  }

  function departView() {
    const level=STAGES[selectedStage], trial=selectedStage===-1;
    const best=profile.trials[profile.hero*3+prefs.difficulty];
    const modes=DIFFICULTIES.map((d,i)=>choose('difficulty',i,d.name,prefs.difficulty===i)).join('');
    const title=trial?'首领连战':code(selectedStage)+'　'+level.name;
    return panel('整装出发',`<div class="departure stage-art ${trial?'temple':AREAS[level.area]}">
      <canvas data-avatar width="330" height="280"></canvas>
      <div><h3>${title}</h3><p>${trial?'一条命连战三位首领，使用固定属性，每场之间回复 25 生命。':level.line}</p>
      <b>${profile.name}　·　${trial?HEROES[profile.hero].job:journal.jobName(profile.hero)}　Lv.${profile.rpg.lv}</b></div></div>
      <div class="row"><b>${trial?'最快 '+(best?Isle.stopwatch(best):'暂无记录'):'冒险难度'}</b><div class="segmented">${modes}</div></div>
      <p class="fine">${DIFFICULTIES[prefs.difficulty].hint}</p>
      <footer>${btn('map',0,'关卡地图')+btn('folio',0,'背包')+btn('shop',0,'装备强化')+button('start','出发！','honey','data-default')}</footer>`,'departure-panel');
  }

  function postView() {
    const post=Isle.Post;
    const stamps=profile.rpg.post.filter(o=>o.time).length;
    const cards=post.ROUTES.map(([name,recipient,gold],i)=>{
      const best=profile.rpg.post[i], allowed=post.unlocked(profile,i);
      const rank=post.medal(i,best.time);
      const mark=['未投递','铜章','银章','金章'][rank];
      const label=allowed?mark+(rank?'　'+Isle.stopwatch(best.time):''):'Lv.'+Isle.REGIONS[i].level+' · 解锁'+Isle.ISLES[i];
      return `<button class="map-card" data-action="deliver" data-value="${i}" ${allowed?'':'disabled'}>
        <div class="stage-art ${AREAS[i]}">
          <span>金章 ${gold} 秒</span>${pic('folks',recipient)}<strong>${i+1} · ${name}</strong>
        </div><div class="stage-info">${allowed?'':svg('lock')} ${label}</div></button>`;
    }).join('');
    return panel('云端邮路',`<div class="row">
      <strong>邮差 · 卷卷</strong><span class="fine">踩上亮起的站点送出信件，掉落回到上一站并加 2 秒。</span>
      <b>送达 ${stamps} / 9</b></div>
      <div class="map-grid">${cards}</div>
      <p class="fine">每条邮路首次送达获 75 金币、3 矿晶和 60 经验。银章另送两张网，金章再送精良以上装备。<br>
      第 3、6、9 条邮路金章必得传奇。重跑可看最佳路线的残影。关闭动态特效可隐藏残影。</p>`,'post-routes');
  }

  function postResult() {
    const {ticks,medal,falls}=game.result(),who=Isle.Quests.FOLKS[game.recipient][0];
    const record=profile.rpg.post[game.route].time;
    return panel('信已送达',`<div class="win-stars">${stars(medal)}</div>
      <h3>${game.level.name} · ${['','铜章','银章','金章'][medal]}${game.newBest?' · 新纪录':''}</h3>
      <div class="results">
        <div>本次 <strong>${Isle.stopwatch(ticks)}</strong></div><div>最佳 <strong>${Isle.stopwatch(record)}</strong></div>
        <div>落空 <strong>${falls} 次</strong></div><div>收信人 <strong>${who}</strong></div>
      </div>
      <p class="haul">${game.prizes.length?game.prizes.join(' · '):'已领取对应奖章的奖励。'}</p>
      <footer>${btn('village',0,'回村') }${btn('post',0,'邮路地图','green',false,true)}${btn('deliver',game.route,'再跑一次','gold')}</footer>`,'won',false);
  }

  function mapView() {
    const current=unlock(profile), a=profile.rpg;
    const region=Isle.REGIONS[chapter], boss=MONSTERS[region.boss], gate=Isle.entry(profile,region.first);
    const regions=Isle.REGIONS.map(({area,name,first,count,level})=>{
      const won=profile.records.slice(first,first+count).filter(r=>r.stars).length;
      const open=Isle.canEnter(profile,first);
      return choose('chapter',area,`<span>${area+1}</span><strong>${name}</strong>
        <small>Lv.${level}</small>${open ? won===count ? svg('tick') : '<b>'+won+'/'+count+'</b>' : svg('lock')}`,
        area===chapter,'region-tab'+(open?'':' sealed'));
    }).join('');
    const species=region.species.map(kind=>{
      const m=MONSTERS[kind], final=MONSTERS[m.adult];
      return `<span title="${m.name} → ${final.name}">${pic(m.sheet,m.row*4)}${pic(final.sheet,final.row*4)}</span>`;
    }).join('');
    const buddies=RPG.NESTS[chapter].map(id=>`<button data-action="petPage" data-value="${id}"
      title="查看伙伴图鉴">${pic(...RPG.petArt(id,RPG.evolved(a.pets[id])))}${RPG.PETS[id][0]}${a.pets[id]?svg('tick'):''}</button>`).join('');
    const stages=STAGES.map((s,i)=>{
      if(s.area!==chapter) return '';
      const r=profile.records[i], access=Isle.entry(profile,i), locked=!access.allowed;
      const footer=locked ? `<span>${svg('lock')} ${access.xp ? '需 Lv.'+region.level : '先过前关'}</span>` : r.stars ?
        `<span>${stars(r.stars)}</span><span>${icon(5)}${r.bells}/3</span>` : '<span>开始挑战 '+svg('right')+'</span>';
      const foe=MONSTERS[s.boss || s.enemies.find(([k])=>MONSTERS[k].mature)?.[0] || s.enemies[0][0]];
      return `<button class="map-card ${i===current?'current':''}" data-action="stage" data-value="${i}"
        ${locked?'disabled':i===current?'data-default':''} aria-label="${s.name}${locked?' 未解锁':''}" title="${access.reason || s.line}${r.time?'　最快 '+timeText(r.time):''}">
        <div class="stage-art ${AREAS[s.area]}"><span>${code(i)} · ${s.kind}</span>
          ${pic(foe.sheet,foe.row*(foe.boss?3:4))}<strong>${s.name}</strong>
        </div><div class="stage-info">${footer}</div></button>`;
    }).join('');
    const count=name=>profile.records.reduce((sum,r)=>sum+r[name],0);
    const routeHint=gate.allowed ? region.landscape : gate.reason+
      (gate.missing>=0 && gate.xp ? '，并升至 Lv.'+region.level : gate.xp ? '。可重玩前区或回村交付委托。' : '');
    return panel('关卡地图',`<div class="map-summary"><b>Lv.${a.lv}　${a.lv===RPG.MAX_LEVEL?'满级':a.xp+' / '+RPG.threshold(a.lv)+' 经验'}</b>
      <span>${icon(7)}${count('stars')} / ${STAGES.length*3}</span><span>${icon(5)}${count('bells')} / ${STAGES.length*3}</span>
      ${Isle.canGiant(profile)?btn('giants',0,'巨人秘境','gold'):''}
      ${btn('solo',0,'继续冒险','gold')}${btn('post',0,'云端邮路','green')}</div>
      <div class="atlas-body"><nav class="region-list" aria-label="战斗大区">${regions}</nav>
        <div class="region-page">
          <div class="region-panorama stage-art ${AREAS[chapter]}">
            <div><h3>${region.name} <small>Lv.${region.level} 起</small></h3>
              <b>${boss.name} · ${boss.signature}</b><p>${boss.hint}</p></div>
            ${pic(boss.sheet,boss.row*3+2)}
          </div>
          <div class="region-info ${gate.allowed?'':'closed'}">${gate.allowed?icon(5):svg('lock')}${routeHint}</div>
          <div class="natives"><div>当地物种${species}</div><div>专属伙伴${buddies}</div></div>
          <div class="map-grid">${stages}</div>
        </div>
      </div>
      <footer>${btn('village',0,'风铃村','green')}${btn('shop',0,icon(3)+'装备强化')}
      ${btn('folio',0,'背包')+btn('folio',2,'伙伴图鉴')}
      ${Isle.canTrial(profile) ? btn('trial',0,icon(1)+'首领连战','gold')+btn('toRift',0,'星海裂隙') : ''}
      ${profile.records.at(-1).stars?btn('ending',0,'重温结局'):''}</footer>`,'atlas');
  }

  function giantView() {
    const cards=Object.entries(Isle.GIANTS).map(([kind,m])=>`
      <button class="stage-art region-panorama ${AREAS[m.landscape]}" data-action="giant" data-value="${kind}">
        <div><h3>${m.dungeon} <small>击败 ${profile.rpg.kills[kind]} 次</small></h3>
          <b>${m.name} · ${Math.round(m.hp*DIFFICULTIES[prefs.difficulty].bossHealth)} 生命</b>
          <p>${MONSTERS[kind].hint}</p></div>${pic('giants',m.row*8)}
      </button>`).join('');
    const modes=DIFFICULTIES.map((d,i)=>choose('difficulty',i,d.name,prefs.difficulty===i)).join('');
    return panel('巨人秘境',`<p>点击秘境直接挑战巨人，每次击败有 25% 概率掉落一件传奇装备。</p>
      ${cards}<div class="row"><b>冒险难度</b><div class="segmented">${modes}</div></div>`,'giant-panel');
  }

  function workshop() {
    const rows = UPGRADES.map(u => {
      const level = profile.upgrades[u.key], price = cost(level);
      const button = price ? `<button class="buy" data-action="buy" data-value="${u.key}" ${profile.coins<price?'disabled':''}>${icon(4)} ${price}</button>` : '<b class="max">已满级</b>';
      return `<div class="upgrade">${icon(u.icon)}
        <div><h3>${u.name}<span>Lv. ${level}</span></h3><p>${u.desc}每级 +${u.gain}</p></div>
        ${button}</div>`;
    }).join('');
    return panel('装备强化',`<div class="wallet-line">${btn('folio',0,'查看背包')}<span>当前角色永久生效</span></div>
      <div class="upgrade-list">${rows}</div>
      <footer>${button('close','完成','honey','data-default')}</footer>`,'workshop');
  }

  function overview() {
    const k = prefs.labels;
    const control = (keys,desc) => `<div>${keys.map(key).join('')}<span>${desc}</span></div>`;
    return `<div class="howto">
      <p>${icon(5)} 找回三枚风铃，击败尽头的守卫，穿过风门。</p>
      <section class="actions">
        ${control([k.left,k.right],'左右移动')}${control([k.jump],'跳跃 · 空中再按二段跳')}
        ${control([k.attack],'攻击 · 命中回复魔力')}${control([k.skill],'专属技 · 消耗 24 魔力')}
        ${control([k.dash],'闪避 · 可穿过攻击')}${control([k.ult],'精灵合击 · 能量满时使用')}
        ${control([k.down,k.jump],'穿过脚下的浮台')}${control([k.down,k.attack],'空中下砸')}
        ${control([k.tech],'职业战技 · 18 魔力')}${control([k.interact],'交谈 / 传送 / 捕获伙伴')}
        ${control([k.red,k.blue,k.gold],'生命 / 魔力 / 攻击药')}${control([k.bag,k.talent,k.journal],'背包 / 技能 / 委托')}
        ${control(['Esc'],'暂停 / 返回')}${control(['W','A','S','D'],'村中与室内四向走动')}
      </section>
      <p class="foot-note">点击门口标志或靠近后按互动键进屋，Esc 出门。战斗中 W 和空格也能跳跃。</p></div>`;
  }

  function bookView() {
    const tabs = ['操作指南','冒险诀窍','怪物图鉴','村庄生活'].map((s,i)=>choose('bookTab',i,s,activeTab===i)).join('');
    const tips = [
      [4,'跨区远征','每区需要打通前区并达到最低等级。击败成熟怪、找手记、交付委托都能补经验。'],
      [5,'精灵搭档','野生伙伴随机出现。绿区收网仍可能挣脱，最多三试。伙伴在 '+RPG.EVOLVE_LEVEL+' 级进入成熟期并学会绝技，最高 '+RPG.PET_MAX_LEVEL+' 级。'],
      [9,'完美闪避','迎着攻击闪避，成功时获得 22 点能量，专属技冷却减少约 1 秒。'],
      [13,'营地祝福','每关中途可三选一。本关失败可从营地或首领战重试，保留祝福。'],
      [7,'三星挑战','通关、收齐三枚风铃、全程没有倒下，各得一星。集齐三枚还能抵挡一次攻击。']
    ];
    const villageTips=[
      [5,'风铃广场','找村长接主线与日常，进邮局跑邮路。好感达到 4 点可读回信和收礼物。'],
      [4,'蜂蜜集市','蜂蜜超市出售药水、食物和捕捉网。在铁匠铺锻造，换装后保留强化。'],
      [13,'花眠庭院','在温室调制药水，去兔耳小屋找驯养师。在战场靠近野生伙伴后收网，重复捕获可增加羁绊。'],
      [9,'落帆码头','跟岩叔钓鱼，到海风食堂学做鱼汤。可自由重访已解锁的岛屿。'],
      [7,'月轮星院','每个角色最高 60 级，8 级可选专精。通过鸣雷遗迹后可到观星台挑战裂隙。']
    ];
    if(activeTab===3) tips.splice(0,tips.length,...villageTips);
    const monsters=Isle.REGIONS.map(region=>{
      const boss=MONSTERS[region.boss];
      return `<div class="region-guide">${pic(boss.sheet,boss.row*3)}
        <div><h3>${region.name} · Lv.${region.level}　${boss.name} · ${boss.signature}</h3>
          <p>${boss.hint}　二阶段 · ${boss.second}</p></div></div>`+
        region.species.flatMap(family=>[family,MONSTERS[family].adult]).map(kind=>{
          const m=MONSTERS[kind];
          return `<div class="beast"><canvas data-boss="${kind}" width="176" height="152"></canvas>
          <div><h3>${m.name}　<small>${m.mature?'成熟态':'幼态'} · 基础生命 ${m.hp}</small></h3><p>${m.hint}</p></div></div>`;
        }).join('');
    }).join('');
    const body = activeTab===0 ? overview() : activeTab!==2 ?
      `<div class="tips">${tips.map(([i,title,desc])=>`<div>${icon(i)}<div><h3>${title}</h3><p>${desc}</p></div></div>`).join('')}</div>` : `<div class="bestiary">${monsters}</div>`;
    return panel('冒险手册',`<div class="segmented">${tabs}</div>${body}`,'book');
  }

  function settingsView() {
    const slider = (id,name) => `<label class="setting"><span>${name}</span>
      <input aria-label="${name}" type="range" data-pref="${id}" min="0" max="100" value="${prefs[id]}"><b>${prefs[id]}</b></label>`;
    const toggle = (action,label,on) => `<button class="toggle" data-action="${action}" aria-pressed="${on}">
      ${label}<span>${on?'开':'关'}</span></button>`;
    return panel('游戏设置',`<div class="settings-list">
      ${slider('music','背景音乐')}${slider('effects','游戏音效')}
      <div class="row">${toggle('mute','静音',prefs.muted)}${toggle('motion','画面震动',prefs.motion)}</div>
      <div class="row"><span>触屏按键</span><div class="segmented">${['自动','显示','隐藏'].map((n,i)=>choose('touchMode',i,n,prefs.touchMode===i)).join('')}</div></div>
      <div class="row"><button class="text-btn" data-action="keys">${icon(3)} 键盘设置 ${svg('right')}</button>
        ${document.fullscreenEnabled ? `<button class="text-btn" data-action="full">${svg('full')}${document.fullscreenElement?'退出全屏':'全屏显示'}</button>` : ''}</div>
      ${game && !game.town ? '' : `<div class="row">
        ${profile.name?`<button class="text-btn" data-action="export">${icon(2)} 导出当前角色</button>`:'<span>尚未创建角色</span>'}
        <button class="text-btn" data-action="import">${icon(5)} 导入存档</button>
        <input type="file" aria-label="选择存档文件" id="restore" accept=".json" hidden>
      </div>`}
      </div>
      <footer>${button('close','完成','honey','data-default')}</footer>
      <p class="foot-note">${saveError?'当前浏览器限制了存档，请不要关闭页面。':'关卡记录、金币、强化和设置会自动保存在此浏览器。'}</p>`,'settings');
  }

  function keysView() {
    const rows = Object.entries(KEY_NAMES).map(([id,name])=>
      choose('bind',id,name+key(binding===id?'…':prefs.labels[id]),binding===id,'keybind')).join('');
    return panel('键盘设置',`<p class="key-info">${binding?'按一个新键，Esc 取消':'点选操作再按新键，重复的按键会互换。'}</p>
      <div class="key-grid">${rows}</div><footer>${button('resetKeys','恢复默认')}${button('close','完成','honey','data-default')}</footer>`,'bindings');
  }

  function chooseCharm() {
    const cards = game.level.charms.map((id,i) => {
      const item = CHARMS[id];
      return `<button data-action="take" data-value="${id}" class="charm-card" ${i===0?'data-default':''}>
        ${icon(item.icon)}<strong>${item.name}</strong><span>${item.desc}</span>${key(i+1)}</button>`;
    }).join('');
    return panel('风铃祝福',`<p class="camp-line">已到达营地，回复 24 生命。选择一项本关祝福。</p>
      <div class="charm-grid">${cards}</div>`,'charm-panel',false);
  }

  function pauseView() {
    return panel('稍作休息',`<div class="pause-info">${game.giant?'巨人秘境':game.courier?'邮路 '+(game.route+1):game.trial?(game.round+1)+'/3':code(game.stage)}　${game.level.name} · ${game.rule.name}</div>
      <div class="pause-buttons">
        ${button('resume','继续冒险','honey','data-default')}
        ${button('book','冒险手册')}${button('settings','游戏设置')}
        ${game.courier?btn('post',0,'邮路地图','green'):game.trial?'':btn('folio',0,'冒险簿 · 背包','green')}
        ${button('restart','重新挑战')}${button('village','返回村庄')}${button('home','返回主页')}
      </div>`,'pause-panel');
  }

  function lossView() {
    const where = game.arena ? '终点战场' : game.reachedCamp ? '风铃营地' : '本关起点';
    return panel('再战一次',`<canvas class="pet-rest" data-cat width="390" height="300"></canvas>
      <p>${game.giant?game.boss.def.second:game.trial?'击败了 '+game.round+' 位首领。重试会从第一战开始。':game.rift?'裂隙挑战结束，重试会从本层第一波开始。':'伙伴在'+where+'等你，已收集的物品都会保留。'}</p>
      <footer>${button('map','关卡地图')}${button('retry',game.trial?'重新连战':'继续挑战','honey','data-default')}</footer>
      <button class="text-btn" data-action="village">返回村庄</button>`,'lost',false);
  }

  function winView() {
    if(game.courier) return postResult();
    const {stars:n,bells,seconds,reward,combo,downs} = game.result();
    if(game.giant) {
      const item=game.goods[0];
      const loot=item?'传奇 · '+RPG.gearName(item)+(profile.rpg.gear.includes(item)?'':'（已转为矿晶）'):'本次未掉落传奇装备';
      return panel('巨人讨伐成功',`<h3>${game.level.name} · ${game.boss.def.name}</h3>
        <p>用时 ${timeText(seconds)}　金币 +${reward}　经验 +${game.xpEarned}</p>
        <strong class="result-title">${loot}</strong>
        <footer>${btn('map',0,'关卡地图')}${btn('folio',0,'背包')}${btn('giants',0,'切换秘境')}${button('restart','再战一次','honey','data-default')}</footer>`,'won',false);
    }
    if(game.rift) return panel('裂隙突破',`<div class="win-stars">${stars(3)}</div>
      <h3>星海裂隙 · 第 ${game.rift} 层</h3>
      <p>金币 +${reward}　经验 +${game.xpEarned}　装备 × ${game.goods.length}</p>
      <footer>${btn('village',0,'回村')}${btn('folio',0,'背包')}${Isle.riftButton(profile)}</footer>`,'won',false);
    if (game.trial) {
      const hero = game.players[0];
      const best = profile.trials[hero.hero*3+game.difficulty];
      return panel('连战制霸',`<div class="win-stars">${stars(3)}</div>
        <strong class="result-title">${profile.name} · ${game.rule.name} · ${game.newBest?'新纪录！':'首领连战'}</strong>
        <div class="results">
          <div>本次用时 <strong>${Isle.stopwatch(game.clock)}</strong></div>
          <div>最快 <strong>${Isle.stopwatch(best)}</strong></div>
          <div>最高连击 <strong>${combo}</strong></div>
          <div>剩余生命 <strong>${hero.hp}</strong></div>
        </div><p class="earned">获得金币 ${icon(4)} <strong>+${reward}</strong></p>
        <footer>${button('map','关卡地图')}${button('restart','再战一次','honey','data-default')}</footer>
        <div class="links"><button data-action="home">返回主页</button></div>`,'won',false);
    }
    const next=game.stage===STAGES.length-1 ? null : Isle.entry(profile,game.stage+1);
    const blocked=next && !next.allowed;
    return panel('冒险成功',`<div class="win-stars">${stars(n)}</div>
      <strong class="result-title">${code(game.stage)}　${game.level.name}</strong>
      <div class="results">
        <div>${icon(5)} 风铃 <strong>${bells} / 3</strong></div>
        <div>${icon(9)} 用时 <strong>${timeText(seconds)}</strong></div>
        <div>${icon(1)} 最高连击 <strong>${combo}</strong></div>
        <div>${icon(6)} 倒下 <strong>${downs} 次</strong></div>
      </div>
      <p class="earned">获得金币 ${icon(4)} <strong>+${reward}</strong></p>
      <div class="haul">Lv.${profile.rpg.lv}　经验 +${game.xpEarned}　装备 × ${game.goods.length}　${game.levels?'升级 +'+game.levels:''}</div>
      ${game.evolution?'<p class="haul">伙伴进化 · '+game.evolution+'</p>':''}
      ${blocked?'<p class="fine">'+next.reason+' · 重玩收集风铃，或回村交付委托</p>':''}
      <footer>${btn('village',0,'回村','green')}${btn('folio',0,'查看背包')}${button('next',!next?'迎接庆典':blocked?'查看大区':'下一关','honey','data-default')}</footer>
      <div class="links"><button data-action="restart">再玩一次</button><button data-action="map">关卡地图</button><button data-action="home">返回主页</button></div>`,'won',false);
  }

  function endingView() {
    const bells = profile.records.reduce((a,b)=>a+b.bells,0);
    return `<section class="ending"><div>
      <h2>风铃再响</h2>
      <p>星图补好了。远方寄来的信，<br>终于都有了回家的路。</p>
      <p>${bells===STAGES.length*3 ? '所有风铃，在夜空中合唱。' : '还有一些风铃，在群岛间等待着你。'}</p>
      <div class="ending-count">${icon(5)} ${bells} / ${STAGES.length*3}</div>
      ${button('village','回风铃村','honey','data-default')}${button('map','重访群岛')}
      </div></section>`;
  }

  const journal=Isle.journal({profile,getGame:()=>game,screen:()=>screen,refresh,panel,push,back,save,notify,travel,action,
    play:id=>audio.play(id),returnFight:()=>screenTo('play'),
    note:i=>{ if(audio.ac && !prefs.muted) audio.tone([392,440,494,587][i],.7,.22); }});

  function crossroad() {
    return panel('裂隙赐福',`<p class="camp-line">第 ${game.round} 波结束 · 选一项强化，持续到本层结束。</p>
      <div class="charm-grid">${game.options.map((id,i)=>{
        const [name,tip,art]=Isle.RIFT_GIFTS[id];
        return `<button class="charm-card" data-action="gift" data-value="${id}" ${!i?'data-default':''}>
        ${icon(art)}<strong>${name}</strong><span>${tip}</span>${key(i+1)}</button>`;
      }).join('')}</div>`,'charm-panel',false);
  }
  const views = { ...journal.views,crossroad,post:postView,select:departView,create:createView,roster:rosterView,cloud:cloudView,rename:renameView,remove:deleteView, map:mapView, shop:workshop, book:bookView, settings:settingsView, keys:keysView, importSave:importView,
    giants:giantView, charm:chooseCharm, pause:pauseView, defeat:lossView, clear:winView, ending:endingView };

  function paintCanvases(container=layer) {
    for (const el of container.querySelectorAll('canvas')) {
      if(el.hasAttribute('data-avatar')) {
        const p=el.dataset.fitting ? Isle.Wardrobe.fitting(profile,Number(el.dataset.fitting)) :
          archive.slots.get(el.dataset.avatar) || profile;
        const img=art.images[Isle.Wardrobe.outfit(p).sheet];
        const draw=()=>{ if(el.isConnected && img.naturalWidth) Isle.Wardrobe.preview(el,p); };
        if(img.complete) draw(); else img.addEventListener('load',draw,{once:true});
        continue;
      }
      const m = MONSTERS[el.dataset.boss];
      const sheet = el.dataset.sheet || (m ? m.sheet : 'wings');
      const id = el.dataset.sheet?Number(el.dataset.frame):m ? m.row*(m.boss?3:4) : 3;
      const img=art.images[sheet];
      const draw=()=>{
        if(!el.isConnected || !img.naturalWidth) return;
        const [l,a,r,b] = art.boxes[sheet][id];
        const scale = Math.min(el.width/(r-l),el.height/(b-a));
        const ctx=el.getContext('2d');
        if(el.dataset.dye) ctx.filter='hue-rotate('+el.dataset.dye+'deg)';
        art.sprite(ctx,sheet,id,el.width/2,el.height/2,(r-l)*scale,(b-a)*scale,.5,.5);
      };
      if(img.complete) draw();
      else img.addEventListener('load',draw,{once:true});
    }
  }

  function refresh(enter=false) {
    if (views[screen]) {
      const scroll=enter===true?0:layer.querySelector('.scroll')?.scrollTop || 0;
      layer.innerHTML = views[screen]();
      if(screen==='create') $('#role-name').value=draftName;
      const scroller=layer.querySelector('.scroll');
      if(scroller) scroller.scrollTop=scroll;
      if (enter===true) layer.firstElementChild.classList.add('arrive');
      paintCanvases();
    } else layer.replaceChildren();
    updateTools();
  }

  async function travel(index=0,id,room) {
    if(!profile.name) return action('newSlot');
    const from=screen;
    if(!ready) await loaded;
    if(!ready || from!==screen) return;
    Quests.refresh(profile);
    if(!profile.rpg.visits.some(Boolean)) profile.coins+=100;
    if(!town) town=new Isle.Town(profile,index);
    else town.travel(index);
    if(room) town.enter(room);
    if(id!==undefined) town.visit(id);
    game=town;

    rift=0;
    parents=[];
    save();
    renderer.begin(game);
    screenTo('town');
  }

  function townBar() {
    const a=profile.rpg,h=profile.hero;
    const active=Quests.tasks(profile).filter(t=>t.status==='ready').length;
    const nav=['背包','补给','伙伴','技能','委托','收藏'];
    townUI.innerHTML=`<button class="identity" data-action="folio" data-value="0">
        ${pic('expressions',h)}<span>${profile.name}　Lv.${a.lv}<small>${journal.jobName(h)}</small></span></button>
      <div class="town-tools"><button class="round" data-action="book" aria-label="冒险手册">${icon(2)}</button>
        <button class="round" data-action="settings" aria-label="设置">${svg('gear')}</button>
        <button class="round" data-action="home" aria-label="返回主页">${svg('back')}</button></div>
      <div class="town-nav">
        ${btn('warp',0,icon(5)+'街区地图','green')}
        <div class="satchel">${nav.map((x,i)=>`<button data-action="folio" data-value="${i}">${pic('goods',[12,0,15,14,13,11][i])}${x}
            ${i===4 && active || i===3 && RPG.points(a,h)?'<b>!</b>':''}</button>`).join('')}</div>
        ${btn('map',0,icon(0)+'出发','gold')}</div>`;
    paintCanvases(townUI);
    game.readSigns();
  }
  function townFrame(now) {
    if(screen!=='town') return;
    lag+=last?Math.min(100,now-last):1000/60; last=now;
    while(lag>=1000/60) {
      lag-=1000/60;
      game.step(input.sample(true));
      if (!(game.tick%30)) audio.scene('town',game);
      if(game.changed || !(game.tick%600) && Quests.refresh(profile)) {
        game.changed=false;
        townBar(); save();
      }
      if(game.action) {
        const target=game.action;
        game.action=null;
        game.destination=null;
        if(target.room || target.exit) {
          if(target.exit) game.leave(); else game.enter(target.room.key);
          townBar();save();
          audio.play('bell');
          break;
        }
        renderer.paint();
        if(target.warp) push('warp');
        else if(target.pet!==undefined) journal.open(2,false,0,target.pet);
        else if(target.service) journal.station(target);
        else journal.talk(target.id);
        return;
      }
    }
    renderer.paint();
    frameId=requestAnimationFrame(townFrame);
  }
  function miniLoop(now) {
    if(screen!=='activity' && screen!=='capture') return;
    journal.animate(now);
    miniFrame=requestAnimationFrame(miniLoop);
  }
  canvas.addEventListener('pointermove',event=>{
    if(screen!=='town') return;
    const box=canvas.getBoundingClientRect();
    game.pointed=game.targetAt((event.clientX-box.left)*1280/box.width,(event.clientY-box.top)*720/box.height);
    canvas.style.cursor=game.pointed?'pointer':'';
  });
  canvas.addEventListener('pointerleave',()=>{
    if(game?.town) game.pointed=null;
    canvas.style.cursor='';
  });
  canvas.addEventListener('click',event=>{
    if(screen!=='town') return;
    const box=canvas.getBoundingClientRect();
    game.click((event.clientX-box.left)*1280/box.width,(event.clientY-box.top)*720/box.height);
  });

  function screenTo(to) {
    if(!saveError && (screen==='town' || to==='play') && to!=='town') {
      clearTimeout(noticeTimer);
      $('#notice').hidden=true;
    }
    canvas.style.cursor='';
    if(game?.town) game.pointed=null;
    screen = to;
    root.dataset.state = to;
    const backgroundGame = !!game && !['title','ending'].includes(to);
    field.hidden = !backgroundGame;
    field.inert = to!=='play' && to!=='town';
    $('#title').hidden = backgroundGame || to==='ending';
    $('#title').inert = to!=='title';
    tools.hidden = to!=='title';
    layer.hidden = to==='title' || to==='play' || to==='town';
    binding = '';
    input.clear();
    if (game) game.lastKeys=[];
    cancelAnimationFrame(frameId);
    cancelAnimationFrame(miniFrame);
    last = lag = 0;
    if (to==='play') {
      renderer.paint();
      frameId=requestAnimationFrame(frame);
    }
    if(to==='town') {
      townBar(); renderer.paint();
      frameId=requestAnimationFrame(townFrame);
    }
    if(to==='capture' || to==='activity') miniFrame=requestAnimationFrame(miniLoop);
    refresh(true);
    audio.scene(to,game);
  }

  function push(to) {
    if(to==='map') chapter=STAGES[unlock(profile)].area;
    parents.push(screen);
    if (to==='book') activeTab=0;
    screenTo(to);
  }
  function back() {
    if (screen==='pause') return resume();
    if (screen==='importSave') pendingSave=null;
    if (['clear','charm','crossroad','defeat'].includes(screen)) return;
    if (screen==='capture') return journal.handle('cancelNet');
    if (screen==='town' && game.room) { game.leave();townBar();return; }
    if (screen==='town') return home();
    if (screen==='ending') return home();
    screenTo(parents.pop() || 'title');
  }
  function home() {
    if(game?.town || game?.dirty) save();
    game = null;
    rift=0;
    parents = [];
    selectedStage=unlock(profile);

    screenTo('title');
    $('#title [data-action="village"] span').textContent = profile.name?'进入风铃村':'创建角色';
    const badge=$('#active-role');
    badge.textContent=profile.name ? profile.name+' · '+HEROES[profile.hero].job+'　Lv.'+profile.rpg.lv : '';
    badge.hidden=!profile.name;
  }

  function select(stage) {
    if (stage===-1 ? !Isle.canTrial(profile) : !Isle.canEnter(profile,stage)) return;
    rift=0;
    selectedStage = stage;
    if (screen==='map' && parents.at(-1)==='select') back();
    else push('select');
  }

  async function start(route,giant=null) {
    if (loading || !profile.name) return;
    if(giant) {
      if(!Isle.canGiant(profile) || !Object.hasOwn(Isle.GIANTS,giant)) return;
      selectedStage=STAGES.length-1;
      rift=0;
    } else if(route===undefined) {
      if(selectedStage===-1 && !Isle.canTrial(profile)) return;
      if(rift && !Isle.canRift(profile,rift)) {notify('请先解锁对应大区');return;}
      if(selectedStage!==-1 && !rift && !Isle.canEnter(profile,selectedStage)) {
        notify(Isle.entry(profile,selectedStage).reason);return;
      }
    } else if(!Isle.Post.unlocked(profile,route)) return;
    loading = true;
    const from = screen;
    if (!ready) {
      notify('正在装好行囊…');
      await loaded;
      $('#notice').hidden = true;
    }
    loading = false;
    if (screen!==from) return;
    if (!ready) {
      notify('素材载入失败，请确认游戏文件完整并重新打开。',6000);
      return;
    }
    save();
    parents = [];
    const Game = selectedStage===-1 ? Isle.Trial : Isle.Voyage;
    game = route===undefined ? new Game({profile,rift,giant,stage:selectedStage,hero:profile.hero,difficulty:prefs.difficulty}) : new Isle.Courier({profile,route});
    freeze=0;
    makeTouch();
    renderer.begin(game);
    screenTo('play');
    if (narrow.matches) pause();
  }

  function pause() {
    if (screen==='play' && game?.status==='play') push('pause');
  }

  function resume() {
    if (screen==='pause') {
      parents=[];
      screenTo('play');
    }
  }

  function frame(now) {
    if (screen!=='play') return;
    const step = 1000/60;
    lag += last ? Math.min(100,now-last) : step;
    last=now;
    let updates=0;
    while (lag+1e-5>=step && game.status==='play') {
      updates++;
      lag-=step;
      if (freeze>0) { freeze--; continue; }
      game.step(input.sample());
      if(game.dirty) { save(); game.dirty=false; }
      const events = game.events.splice(0);
      if (prefs.motion && events.some(e=>e.type==='impact' && e.crit)) freeze=2;
      if (events.some(e=>e.type==='arena')) audio.scene('play',game);
      renderer.update(events);
      audio.events(events);
    }
    if (updates) renderer.paint();
    if (game.status!=='play') {
      if (game.status==='clear' && bank(profile,game)) save();
      screenTo(game.status);
      return;
    }
    frameId=requestAnimationFrame(frame);
  }

  function makeTouch() {
    const pad = (id,html,label) => `<button data-pad="${id}" aria-label="${label || KEY_NAMES[id]}">${html}</button>`;
    touch.innerHTML = `<div class="d-pad">${pad('left',svg('back'))}${pad('down',svg('up'))}${pad('right',svg('back'))}</div>
      <div class="a-pad">${pad('dash',icon(14))}${pad('skill',icon(game.players[0].hero ? 11 : 10))}${pad('ult',icon(5))}
      ${pad('tech',icon(0))}${game.trial?'':pad('interact',icon(13))}
      ${pad('jump',svg('up'))}${pad('attack',icon(game.players[0].def.icon))}</div>`;
  }

  function contact(e) {
    const pad = document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pad]');
    if (e.type==='pointerdown') {
      if (!pad) return;
      pad.setPointerCapture(e.pointerId);
      audio.open();
    }
    if (e.type==='pointermove' && !input.pointers.has(e.pointerId) && !e.buttons) return;
    input.contact(e.pointerId,['pointercancel','pointerup','lostpointercapture'].includes(e.type) ? '' : pad?.dataset.pad);
    const held = new Set(input.pointers.values());
    for (const el of touch.querySelectorAll('button')) el.classList.toggle('held',held.has(el.dataset.pad));
  }
  for (const event of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']) touch.addEventListener(event,contact);

  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { notify('浏览器不支持全屏，可使用 F11'); }
  }

  function action(name,value) {
    audio.open();
    if (name!=='mute') audio.play('click');
    if(!profile.name && ['map','solo','village','start'].includes(name)) name='newSlot';
    switch(name) {
      case 'village': travel(0);break;
      case 'character': if(['town','play','pause'].includes(screen)) push('character');break;
      case 'roster':
        push('roster');
        if(cloudSync) void cloudOperation(()=>syncCloud(true),'云同步失败，请稍后重试');
        break;
      case 'cloudLogin':
        cloudVerify=null;push('cloud');$('#cloud-email').focus();break;
      case 'cloudCode': requestCloudCode();break;
      case 'cloudVerify': verifyCloudCode();break;
      case 'cloudReset':
        cloudVerify=null;refresh();$('#cloud-email').value=cloudEmail;$('#cloud-email').focus();break;
      case 'cloudSync':
        void cloudOperation(async()=>{await syncCloud(true);},'云同步失败，请稍后重试');break;
      case 'cloudImport':
        void cloudOperation(async()=>{
          if(!await syncCloud(true)) return;
          const count=Cloud.importLocal(archive,localArchive);
          await syncCloud(true);
          loadActive();
          notify(count?`已导入 ${count} 个角色`:'这台浏览器的角色已导入');
        },'导入未完成，请检查本机存档后重试');
        break;
      case 'cloudLogout':
        void cloudOperation(async()=>{
          if(cloudSync.hasChanges() && !await syncCloud(true)) {
            notify('还有进度等待上传，请同步成功后退出');
            return;
          }
          await Cloud.signOut(cloudApp);
          rememberCloud(false);
          clearTimeout(cloudTimer);
          cloudTimer=null;
          cloudSync=null;
          cloudEmail='';
          archive=localArchive;
          activate(archive.active);
          push('roster');
        },'退出失败，请检查网络后重试');
        break;
      case 'newSlot':
        draftHero=-1;draftName='';
        push('create');break;
      case 'createRole': newRole();break;
      case 'loadSlot':
        if(screen==='roster' && archive.slots.has(value)) {activate(value);travel();}
        break;
      case 'exportSlot': if(archive.slots.has(value)) exportSave(archive.slots.get(value));break;
      case 'renameSlot':
        if(screen==='roster' && archive.slots.has(value)) {
          renaming=value;
          push('rename');
          $('#rename-name').select();
        }
        break;
      case 'confirmRename':
        if(screen!=='rename' || value!==renaming) break;
        try {
          const updated=archive.rename(renaming,$('#rename-name').value);
          if(archive.active===renaming) profile.name=updated;
          home();push('roster');
          notify('角色名已更新');
        } catch(error) {notify(error.message);$('#rename-name').select();}
        break;
      case 'deleteSlot':
    if(cloudBusy && ['title','roster','cloud'].includes(screen) && name!=='mute') return;
        if(screen==='roster' && archive.slots.has(value)) {removing=value;push('remove');}
        break;
      case 'confirmDelete':
        if(screen!=='remove' || value!==removing) break;
        if(!archive.remove(value,$('#delete-name').value)) {notify('请完整输入要删除的角色名');break;}
        activate(archive.active);push('roster');break;
      case 'warp': push('warp');break;
      case 'building': {
        const house=Isle.ROOMS.find(h=>h.key===value);
        if(screen==='warp' && house) travel(house.district,undefined,value);
        break;
      }
      case 'toRift': travel(4,4).then(()=>{if(screen==='town' && game.district===4) journal.talk(4);});break;
      case 'post': push('post');break;
      case 'giants': if(Isle.canGiant(profile)) push('giants');break;
      case 'giant': start(undefined,value);break;
      case 'deliver': {
        const route=Number(value);
        if(!Isle.Post.unlocked(profile,route)) break;
        rift=0;
        start(route);break;
      }
      case 'chapter': if(Isle.REGIONS[Number(value)]) {chapter=Number(value);refresh();} break;
      case 'rift':
        if(!Isle.canRift(profile,Number(value))) break;
        rift=Number(value);
          queueCloudSave();
        selectedStage=Isle.riftStage(rift);

        start();break;
      case 'gift':
        if(game.takeGift(Number(value))) { renderer.begin(game);screenTo('play'); }
        break;
      case 'solo': {
        const stage=Isle.nextStory(profile);
        if(stage>=0 && !Isle.canEnter(profile,stage)) {
          if(screen!=='map') push('map');
          chapter=STAGES[stage].area; refresh();
          notify(Isle.entry(profile,stage).reason);
        } else select(unlock(profile));
        break;
      }
      case 'trial': select(-1); break;
      case 'map': case 'book': case 'shop': case 'settings': case 'keys': push(name); break;
      case 'mute':
        prefs.muted=!prefs.muted; save(); refresh();
        if (!prefs.muted) audio.play('coin');
        break;
      case 'motion': prefs.motion=!prefs.motion; save(); refresh(); break;
      case 'touchMode': prefs.touchMode=Number(value); save(); refresh(); break;
      case 'full': fullscreen(); break;
      case 'close': back(); break;
      case 'hero':
        if(screen==='create' && HEROES[value]) {draftHero=Number(value);refresh();}
        break;
      case 'stage': select(Number(value)); break;
      case 'difficulty':
        prefs.difficulty=Number(value); save(); refresh(); notify(DIFFICULTIES[prefs.difficulty].hint); break;
      case 'bookTab': activeTab=Number(value); refresh(); break;
      case 'bind': binding=value; refresh(); break;
      case 'resetKeys': binding=''; input.bind(DEFAULTS); save(); refresh(); break;
      case 'export': exportSave(); break;
      case 'import': $('#restore').click(); break;
      case 'confirmSave':
        if (!pendingSave || screen!=='importSave') break;
        activate(archive.add(pendingSave.name || HEROES[pendingSave.hero].name,pendingSave.hero,pendingSave));
        pendingSave=null;
        push('roster');
        if (!saveError) notify('备份已导入，原有角色已保留');
        break;
      case 'buy':
        if (improve(profile,value)) { save(); refresh(); audio.play('bell'); }
        break;
      case 'start': start(); break;
      case 'take':
        if (game.takeCharm(value)) screenTo('play');
        break;
      case 'pause': pause(); break;
      case 'resume': resume(); break;
      case 'home': home(); break;
      case 'retry':
        if(game.giant) {start(undefined,game.giant);break;}
        if(game.rift) { rift=game.rift;start();break; }
        game.retry(); renderer.begin(game); screenTo('play'); break;
      case 'restart':
        if(game.giant) {start(undefined,game.giant);break;}
        if(game.courier) {start(game.route);break;}
        rift=game.rift || 0;
        selectedStage = game.trial ? -1 : game.stage; start(); break;
      case 'next':
        if (game.stage===STAGES.length-1) { screenTo('ending'); break; }
        if(!Isle.canEnter(profile,game.stage+1)) {push('map');chapter=STAGES[game.stage+1].area;refresh();break;}
        selectedStage=game.stage+1; start(); break;
      case 'ending': screenTo('ending'); break;
      default: journal.handle(name,value);
    }
  }

  root.addEventListener('click',event=>{
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) {
      if (screen==='title') audio.open();
      return;
    }
    button.blur();
    action(button.dataset.action,button.dataset.value);
  });

  layer.addEventListener('input',event=>{
    const item=event.target;
    if(item.id==='role-name') draftName=item.value;
    if (!item.dataset.pref) return;
    prefs[item.dataset.pref]=Number(item.value);
    item.nextElementSibling.textContent=item.value;
    audio.volume();
    save();
  });
  layer.addEventListener('change',event=>{
    if (event.target.id==='restore') {
      loadSave(event.target.files?.[0]);
      event.target.value='';
    } else audio.play('coin');
  });
  document.addEventListener('fullscreenchange',refresh);
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) { pause(); input.clear(); audio.suspend(); }
    else audio.wake();
  });
  window.addEventListener('resize',()=>{
    if (narrow.matches) pause();
    renderer.resize();
    if (game && !field.hidden) renderer.paint();
    updateTools();
  });
  window.addEventListener('blur',()=>{input.clear();pause();});
  document.addEventListener('contextmenu',e=>{if (screen==='play') e.preventDefault();});

  window.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.keyCode===229 || narrow.matches) return;
    if(e.target.id==='rename-name' && e.code==='Enter' && !e.repeat) {
      e.preventDefault();action('confirmRename',renaming);return;
    }
    if(e.target.id==='role-name' && e.code==='Enter' && !e.repeat) {
      e.preventDefault();newRole();return;
    }
    const code=e.code;
    if (screen==='title' && !e.repeat) audio.open();
    if (e.repeat && screen!=='play' && screen!=='town') return;
    if (binding) {
      e.preventDefault();
      if (code==='Escape') binding='';
      else if (input.remap(binding,code)) { binding=''; save(); audio.play('click'); }
      else notify('请使用字母、数字、方向键、空格或 Shift');
      refresh();
      return;
    }
    if (code==='Escape') {
      e.preventDefault();
      if (screen==='play') pause();
      else if (screen!=='title') back();
      return;
    }
    if (screen==='play' || screen==='town') {
      const fn=input.action(code,screen==='town'), index={bag:0,talent:3,journal:4}[fn];
      if(index!==undefined && !game.trial && !game.courier && !e.repeat) {
        e.preventDefault();journal.open(index);return;
  window.addEventListener('online',()=>{void syncCloud(!game);});
  window.addEventListener('focus',()=>{
    if(screen==='roster' && cloudSync) void cloudOperation(()=>syncCloud(true),'云同步失败，请稍后重试');
  });
      }
      if (input.down(code,screen==='town')) { e.preventDefault(); audio.open(); }
      return;
    }
    if(screen==='folio' && ['bag','talent','journal'].includes(input.actions[code])) {
      const i={bag:0,talent:3,journal:4}[input.actions[code]];
      if(layer.querySelector('[data-action="folio"][aria-pressed="true"]')?.dataset.value===String(i)) back();
      else journal.open(i,true);
      return;
    }
    if(screen==='capture' && input.actions[code]==='interact') {
      e.preventDefault(); journal.handle('throwNet');return;
    }
    if (e.target instanceof HTMLInputElement) return;
    if (screen==='crossroad' && /^Digit[123]$/.test(code)) {
      e.preventDefault(); action('gift',game.options[Number(code.at(-1))-1]);return;
    }
    if (screen==='charm' && /^Digit[123]$/.test(code)) {
      e.preventDefault(); action('take',game.level.charms[Number(code.at(-1))-1]); return;
    }
    if (screen==='create' && (code==='ArrowLeft' || code==='ArrowRight')) {
      e.preventDefault(); action('hero',(Math.max(0,draftHero)+(code==='ArrowLeft'?3:1))%4); return;
    }
    const parent=screen==='title' ? $('#title') : layer;
    const choices=[...parent.querySelectorAll('button:enabled')].filter(b=>!b.classList.contains('close'));
    if (code==='Enter' || code==='Space') {
      e.preventDefault();
      const focused=document.activeElement;
      if (focused instanceof HTMLButtonElement && root.contains(focused)) focused.click();
      else (parent.querySelector('[data-default]') || choices[0])?.click();
    } else if (code.startsWith('Arrow') && choices.length) {
      e.preventDefault();
      const dir=code==='ArrowUp'||code==='ArrowLeft' ? -1 : 1;
      const index=choices.indexOf(document.activeElement);
      choices[(index<0 ? dir===1?0:choices.length-1 : (index+dir+choices.length)%choices.length)].focus();
    }
  });
  window.addEventListener('keyup',e=>input.up(e.code));
  home();
  if(saveError || archive.damaged) notify(saveError?'浏览器限制了本地存档，请及时导出备份。':'发现异常存档，已保留原文件。',5400);
})();
  restoreCloud();
