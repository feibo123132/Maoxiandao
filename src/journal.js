(() => {
  'use strict';
  const I=globalThis.Isle;
  const {HEROES,STAGES,RPG:R,Quests:Q,art:{icon}}=I;
  const {QUALITY,ITEMS,SLOTS,PETS,TALENTS,PATHS}=R;
  const {FOLKS,DISTRICTS}=Q;
  const pic=(sheet,id,cl='',dye=0)=>`<canvas width="232" height="232" class="pic ${cl}" data-sheet="${sheet}" data-frame="${id}"${dye?` data-dye="${dye}"`:''}></canvas>`;
  const item=i=>pic('goods',i);
  const market=[[0,1,2],[5,6],[3,4,7]];
  const recipes=cook=>cook ? [6] : [0,1,2];
  const supplyIcon=id=>pic(...R.itemArt(id));
  const petIcon=(id,grown=false)=>pic(...R.petArt(id,grown));
  const swatch=rank=>`style="--q:${QUALITY[rank].color};--qi:${QUALITY[rank].ink}"`;
  const btn=(name,value,label,style='',disabled=false,def=false)=>
    `<button class="small-btn ${style}" data-action="${name}" data-value="${value}" ${disabled?'disabled':''} ${def?'data-default':''}>${label}</button>`;
  const bar=(v,max)=>`<div class="gauge"><span style="width:${100*Math.min(1,v/max)}%"></span></div>`;
  const stack=(main,small)=>`<div class="stack"><strong>${main}</strong><small>${small}</small></div>`;
  const list=(arr,fn)=>arr.map(fn).join('');
  const tabs=(labels,active,action)=>`<div class="segmented">${list(labels,(s,i)=>
    `<button data-action="${action}" data-value="${i}" aria-pressed="${i===active}">${s}</button>`)}</div>`;
  const empty=s=>`<div class="empty">${s}</div>`;
  const titles=['装备','补给','伙伴','技能','委托','收藏'];
  const serviceNames={
    mayor:'村长委托',store:'购买补给',pets:'我的伙伴',fish:'码头垂钓',rift:'星海裂隙',
    post:'云端邮路',forge:'装备锻造',brew:'调制药水',map:'关卡地图',skills:'职业技能',
    collection:'岛屿收藏',music:'风铃合奏',garden:'采集草药',cook:'鱼汤料理'
  };
  const labels=['可接取','进行中','可交付','已完成'];
  const status=t=>labels[['offer','active','ready','paid'].indexOf(t.status)];
  const trophy=[
    ['初见风铃','点亮五个街区',r=>r.visits.filter(Boolean).length,5],
    ['伙伴之家','收集不同伙伴',r=>r.pets.filter(Boolean).length,10],
    ['图鉴学者','遇见并打败不同敌人',r=>Object.values(r.kills).filter(Boolean).length,20],
    ['全岛游记','找到全部岛屿手记',r=>r.lore.filter(Boolean).length,STAGES.length],
    ['集市常客','锻造装备栏位',r=>r.forgeCount,8],
    ['出色邻居','交付各类任务',r=>r.quest.done,20],
    ['钓鱼达人','钓到不同鱼类',r=>r.fishSeen.filter(Boolean).length,8],
    ['星海旅者','突破裂隙层数',r=>r.rift,9],
    ['风铃守护者','收集各岛风铃',(r,p)=>p.records.reduce((v,o)=>v+o.bells,0),STAGES.length*3],
    ['满天繁星','获取全部星星',(r,p)=>p.records.reduce((v,o)=>v+o.stars,0),STAGES.length*3],
    ['小岛挚友','完成村民故事',r=>Object.keys(r.quest.tasks).filter(k=>k.startsWith('p') && r.quest.tasks[k].paid).length,19],
    ['万物相伴','收齐伙伴图鉴',r=>r.pets.filter(Boolean).length,PETS.length]
  ];
  function riftButton(p) {
    const next=p.rpg.rift+1, ready=I.canRift(p,next);
    const area=STAGES[I.riftStage(next)].area;
    const reason=I.canTrial(p)?'先解锁'+I.ISLES[area]+' · Lv.'+I.REGIONS[area].level:'通过风鸣钟塔解锁';
    return btn('rift',next,ready?'挑战下一层':reason,'green',!ready,ready);
  }

  function journal(api) {
    const {profile:p,getGame,refresh,panel,push,back,save,notify,play,travel,action}=api;
    let page=0,filter=0,slot=0,stock=0,pet=16,h=0,npc=0,reply='',vendor='',activity='',mini=null;
    let selected=0,lastWheel=0;
    const r=()=>p.rpg;
    const town=()=>getGame()?.town;
    const live=()=>getGame()?.r && getGame().status==='play';
    const purse=()=>`<b class="wallet">${icon(4)} ${p.coins} ${item(11)} ${r().ore}</b>`;
    const title=()=>`<div class="book-intro">
      <canvas class="avatar" data-avatar width="200" height="160" aria-label="当前装扮"></canvas>
      ${stack(p.name+' · '+jobName(h),'Lv.'+r().lv+'　'+(r().lv===R.MAX_LEVEL?'满级':r().xp+' / '+R.threshold(r().lv)+' 经验'))}
      ${bar(r().lv===R.MAX_LEVEL?1:r().xp,r().lv===R.MAX_LEVEL?1:R.threshold(r().lv))}
      ${page===0?purse():''}</div>`;
    const jobName=id=>PATHS[id][r().paths[id]-1]?.[0] || HEROES[id].job;
    const gearPic=g=>pic(...I.Wardrobe.tile(g),'',I.Wardrobe.dye(g));
    const inspect=()=>r().gear.find(g=>g.id===selected);
    const current=g=>r().worn.includes(g.id);
    const gearInfo=g=>R.describeGear(g,r().refine[g.slot]).map(s=>'<span>'+s+'</span>').join('　');
    function fitting() {
      const obj=inspect(), remove=current(obj);
      const candidate=I.Wardrobe.fitting(p,obj.id);
      const slot=R.slotKey(obj);
      const before=R.stats(r(),h),after=R.stats(candidate.rpg,h);
      const card=(profile,side)=>{
        const piece=profile.rpg.gear.find(item=>item.id===profile.rpg.worn[slot]);
        const {rank,parts}=I.Wardrobe.outfit(profile);
        const look=parts[0] || parts[1] ? QUALITY[rank].name : '初始';
        const heading=side ? (remove?'卸下后':'试穿') : '当前';
        const incomplete=side && rank===3 && parts.slice(0,2).some(gear=>gear?.rank===4);
        return `<div class="outfit-card inset" ${swatch(piece?.rank ?? rank)}>
          <b>${heading} · ${look}造型</b>
          <canvas data-avatar ${side?'data-fitting="'+obj.id+'"':''} width="440" height="350"></canvas>
          <h3>${piece?R.gearName(piece):'初始装扮'}</h3>
          <small>${piece?QUALITY[piece.rank].name+' · '+SLOTS[piece.slot]+' +'+r().refine[piece.slot]:'未佩戴'+SLOTS[obj.slot]}${incomplete?' · 双件传奇解锁全装':''}</small>
        </div>`;
      };
      const stats=Object.keys(R.gearLabels).filter(k=>after[k]!==before[k]).map(k=>{
        const diff=after[k]-before[k];
        return `<span>${R.gearLabels[k]} <b class="${diff>0?'gain':'loss'}">${(diff>0)!==(k==='dash')?'+':'−'}${Math.abs(diff)}${['hp','mp'].includes(k)?'':'%'}</b></span>`;
      }).join('');
      return panel('试穿装备',`<div class="outfit-pair">${card(p,false)}${card(candidate,true)}</div>
        <div class="outfit-changes">${stats || '外观变化，属性相同'}</div>
        <footer>${btn('close',0,'返回背包')+btn('applyOutfit',obj.id,remove?'确认卸下':'确认装备','green',false,true)}</footer>`,'fitting');
    }
    function gear() {
      const a=r(), listGear=a.gear.filter(g=>filter===0 || g.slot===filter-1)
        .sort((x,y)=>Number(current(y))-Number(current(x)) || y.rank-x.rank || y.id-x.id);
      if (!listGear.some(g=>g.id===selected)) selected=listGear[0]?.id || 0;
      const obj=inspect(), equipped=obj && current(obj), conflict=obj?.slot===0 && h!==obj.job;
      const total=R.stats(a,h);
      const wear=obj && a.gear.find(g=>a.worn[R.slotKey(obj)]===g.id);
      const preview=obj?`<div class="gear-preview" ${swatch(obj.rank)}>
        <button class="try-on" data-action="fitting" data-value="${obj.id}" ${conflict?'disabled':''}>${gearPic(obj)}<small>试穿</small></button>
        <div><small>${QUALITY[obj.rank].name} · ${obj.slot?SLOTS[obj.slot]:HEROES[obj.job].job} +${a.refine[obj.slot]}</small>
        <h3>${R.gearName(obj)}</h3><p>${gearInfo(obj)}</p></div></div>
        <div class="compare">${equipped?'正在使用':wear?'已装备「'+R.gearName(wear)+'」<br>'+gearInfo(wear):'相应栏位尚未装备'}</div>
        <div class="gear-actions">
        ${btn('equip',obj.id,conflict?'职业不符':equipped?'卸下':'装备','green',conflict)}
        ${btn('protect',obj.id,obj.locked?'解除锁定':'锁定')}
        ${btn('recycle',obj.id,'分解 '+item(11)+R.oreValue(obj),'',equipped || obj.locked)}
        ${btn('sellGear',obj.id,'出售 '+icon(4)+R.coinValue(obj),'',equipped || obj.locked)}
        </div>`:empty('<canvas data-avatar width="290" height="225"></canvas>击败敌人或打开宝箱可获得装备');
      return `<div class="split"><section>
        <div class="row">${tabs(['全部',...SLOTS],filter,'filter')}<b>${a.gear.length} / ${R.BAG_SIZE+(a.gear.length>=R.BAG_SIZE?R.EXTRA_SLOTS:0)}</b></div>
        <div class="item-grid scroll">${list(listGear,g=>`<button class="tile ${selected===g.id?'picked':''}" data-action="inspect" data-value="${g.id}" title="${R.gearName(g)} · ${QUALITY[g.rank].name}" ${swatch(g.rank)}>
          ${gearPic(g)}<small>${QUALITY[g.rank].name}</small>${current(g)?'<i>穿</i>':g.locked?'<i>锁</i>':''}</button>`)}
        ${list(Array(Math.max(0,18-listGear.length)).fill(0),()=>'<span class="tile vacancy"></span>')}</div>
        <div class="row cleanup"><p class="fine">装满 ${R.BAG_SIZE} 件后另留 ${R.EXTRA_SLOTS} 格给史诗和传奇。<br>装不下的新装备转为矿晶，已有装备保留。</p>
          ${btn('clean',0,'批量分解','',!R.spares(a).length)}</div>
      </section><aside class="inset">
        <div class="wearing">${list([h,4,5,6],(k,i)=>{
          const g=a.gear.find(o=>o.id===a.worn[k]);
          return g?`<button data-action="inspectWorn" data-value="${g.id}" ${swatch(g.rank)}>${gearPic(g)}</button>`:`<span>${SLOTS[i]}</span>`;
        })}</div>
        <div class="gear-stats" aria-label="成长与装备加成">
          <span>伤害 <b>+${total.damage}%</b></span>
          <span>攻速 <b>+${total.attackSpeed}%</b></span>
          <span>生命 <b>+${total.hp}</b></span>
          <span>暴击 <b>+${total.crit}%</b></span>
          <span>减伤 <b>${total.armor}%</b></span>
          <span class="gear-cooldown">闪避冷却 <b>${total.dash?'−':''}${total.dash}%</b></span>
          <span>暴伤 <b>+${total.critDmg}%</b></span>
        </div>
        ${preview}
      </aside></div>`;
    }
    function supplies() {
      const consumable=[0,1,2,5,6];
      return `<div class="supplies">${list(ITEMS,([name,desc],i)=>`<div class="line inset">
        ${supplyIcon(i)}${stack(name+' × '+r().items[i],desc)}
        ${consumable.includes(i)?btn('useItem',i,'使用','green',!live() || !r().items[i]):''}</div>`)}</div>
        <p class="fine">战斗中可使用药剂和料理，共享 2 秒冷却。网和蜜露莓可在捕捉时使用。</p>
        <div class="ingredients">${item(11)} 矿晶 × ${r().ore}　 晨露草 × ${r().herbs}　 鱼获 × ${r().fish.reduce((a,b)=>a+b,0)}</div>
        <div class="fish-list">${list(I.FISH,(s,i)=>`<span>${r().fishSeen[i]?s:"未发现"}<b>${r().fish[i]}</b></span>`)}</div>`;
    }
    function pets() {
      const a=r(), b=a.pets[pet], grown=R.evolved(b);
      const lv=b?R.petLevel(b):0, next=R.petThreshold(Math.min(R.PET_MAX_LEVEL,lv+1));
      const area=R.NESTS.findIndex(ids=>ids.includes(pet));
      const habitat=area<0?'初始伙伴':I.ISLES[area]+' · '+(R.NESTS[area][1]===pet?'较稀有':'较常见');
      const [name,skill,detail]=R.EVOLUTIONS[pet];
      return `<div class="split"><section>
        <div class="row"><h3>伙伴图鉴</h3><b>遇见 ${a.seen.filter(Boolean).length}　结伴 ${a.pets.filter(Boolean).length} / ${PETS.length}</b></div>
        <div class="item-grid pets scroll">${list([16,...R.NESTS.flat()],id=>{
          const buddy=a.pets[id];
          return `<button class="tile ${pet===id?'picked':''} ${buddy?'':a.seen[id]?'sighted':'undiscovered'}" data-action="lookPet" data-value="${id}" ${swatch(buddy?.rank || 0)}>
          ${petIcon(id,R.evolved(buddy))}<small>${buddy?R.petName(buddy):PETS[id][0]}</small>${a.pet===id?'<i>伴</i>':buddy?'<i>'+R.petLevel(buddy)+'</i>':a.seen[id]?'<i>遇</i>':''}</button>`;
        })}</div>
        <p class="fine">同行战斗和重复捕获可增加羁绊，保留较高品质。<br>${getGame()?.room?.key==='nursery'?'点小窝里的伙伴可查看它，选择「一起出发」更换同伴。':'每次探索最多遇见一只野生伙伴，走近后按 F 捕捉。'}</p>
      </section><aside class="inset pet-preview" ${swatch(b?.rank || 0)}>
        <div class="pet-forms"><div class="${grown?'':'active'}">${petIcon(pet)}<b>${PETS[pet][0]}</b></div>
          <span>Lv.${R.EVOLVE_LEVEL}<br>⟶</span><div class="${grown?'active':''}">${petIcon(pet,true)}<b>${name}</b></div>
        </div>
        <p class="habitat">${habitat}　${b?QUALITY[b.rank].name:a.seen[pet]?'已遇见':'未遇见'}</p>
        ${b?`<b>羁绊 Lv.${lv}　${lv===R.PET_MAX_LEVEL?'满级':b.bond+' / '+next}</b>${bar(b.bond,next)}`:''}
        <p>天赋 · ${b?R.petText(b):PETS[pet][1]}</p>
        <div class="pet-skill"><strong>${grown?'已领悟':'进化后'} · ${skill}</strong>　每 10 秒自动施放<p>${detail}</p></div>
        ${btn('partner',pet,!b?'尚未捕获':a.pet===pet?'已出战':'一起出发','green',!b || a.pet===pet)}
      </aside></div>`;
    }
    function skills() {
      const a=r(),left=R.points(a,h),cap=R.skillCap(a.lv);
      return `<div class="row"><b>${HEROES[h].job}　·　技能点 ${left}</b><small>${cap===R.MAX_SKILL?'单项上限 10 级':'Lv.'+(cap===5?30:30+(cap-5)*6)+' 开放 '+(cap+1)+' 级技能'}</small>${btn('resetSkill',h,'重置加点','',left===a.lv)}</div>
        <div class="talents">${list(TALENTS,(tal,i)=>{
          const rank=a.skills[h][i];
          const src=[item(4+h),icon([10,11,11,10][h]),item(14),icon(7),icon(6),item(1),icon(5),icon(14)][i];
          return `<div class="inset line">${src}${stack(tal[h]+'　'+rank+' / '+cap,tal[4])}${btn('learn',i,'＋','green',!left || rank>=cap)}</div>`;
        })}</div>
        <div class="row"><h3>职业专精</h3><small>${a.lv<8?'Lv.8 解锁本职业的两条路线':'可调整本职业的流派，保留技能点'}</small></div>
        <div class="paths">${list(PATHS[h],([job,desc],i)=>`<button data-action="path" data-value="${i+1}" class="inset" aria-pressed="${a.paths[h]===i+1}" ${a.lv<8?'disabled':''}>${stack(job,desc)}</button>`)}</div>
        <p class="fine">${HEROES[h].move}消耗 24 魔力。${I.TECH[h][0]}消耗 18 魔力，${I.TECH[h][1]}。普攻命中可回魔。</p>`;
    }
    function taskRow(t,speaker=false) {
      const owner=FOLKS[t.owner][0], place=DISTRICTS[t.owner%5][0];
      const rewards=`${icon(4)}${t.gold}　经验 +${t.xp}　${item(11)}${t.ore}`+
        (t.prize?'　'+ITEMS[t.prize[0]][0]+' × '+t.prize[1]:'')+
        (t.type==='story' && (r().quest.chapter+1)%4===0?'　传奇装备':'');
      const progress=t.status==='offer' || t.status==='paid'?'':'　'+t.value+' / '+t.total;
      const interaction=t.status==='ready'?btn('claim',t.id,'交付','green'):
        t.status==='offer'?btn('accept',t.id,'接取','gold'):`<span>${status(t)}</span>`;
      return `<div class="task inset line">
        <div class="stack"><strong><em>${t.group}</em> ${t.name}${progress}</strong>
        ${speaker && t.intro && t.status==='offer'?`<p>${t.intro}</p>`:''}
        <p>${t.desc}</p>
        ${speaker?'':'<small>'+place+' · '+owner+'　'+status(t)+'</small>'}<small>${rewards}</small></div>
        ${speaker?interaction:btn('locate',t.owner,'前往','',live())}</div>`;
    }
    function journalTasks() {
      const groups=['进行中','主线','日常','支线','偶遇'];
      const ts=Q.tasks(p).filter(t=>filter===0?['ready','active'].includes(t.status):t.group===groups[filter]);
      return `<div class="row">${tabs(groups,filter,'filter')} <b>已交付 ${r().quest.done} 次</b></div>
        <div class="task-list scroll">${list(ts,t=>taskRow(t)) || empty(filter===1?'村长的故事已全部完成。':'暂时没有进行中的委托。去广场找村长，或与街上的居民聊聊。')}</div>
        <p class="fine">日常与偶遇在本机午夜刷新，主线与支线会一直保留。${live()?'战斗中可查看进度，回村后可直接前往。':'选择前往可直达委托人。'}</p>`;
    }
    function collections() {
      let content='';
      const a=r();
      if(filter===0) content=list(trophy,([name,desc,score,goal],i)=>{
        const n=score(a,p);
        return `<div class="line inset">${icon(i%2?7:1)}${stack(name,desc+' '+Math.min(n,goal)+' / '+goal)}
          ${btn('trophy',i,a.trophy[i]?'已领取':'领取','gold',!!a.trophy[i] || n<goal)}</div>`;
      });
      if(filter===1) content=list(I.notes,(s,i)=>`<div class="inset line">${item(13)}${stack(STAGES[i].name,a.lore[i]?s:'在高处的浮台上找找卷轴。')}</div>`);
      if(filter===2) content=list(I.REGIONS,region=>{
        const kinds=region.species.flatMap(k=>[k,I.MONSTERS[k].adult]).concat(region.boss);
        return `<h3 class="region-guide">${region.name} · Lv.${region.level}</h3>`+list(kinds,k=>{
          const m=I.MONSTERS[k], form=m.boss?'首领':m.mature?'成熟':'幼态';
          return `<div class="inset line">${pic(m.sheet,m.row*(m.boss?3:4))}${stack(form+' · '+m.name+'　× '+a.kills[k],m.hint)}</div>`;
        });
      });
      if(filter===3) content=list(FOLKS,([name,job],i)=>`<div class="inset line">${pic('folks',i)}${stack(name+' · '+job,I.homeOf(i)+'　好感 '+a.quest.hearts[i]+(a.quest.mail[i]?' · 已读':a.quest.hearts[i]>=4?' · 有信':''))}${btn('locate',i,'拜访','',live())}</div>`);
      return `<div class="row">${tabs(['成就','手记','讨伐','居民'],filter,'filter')}<b>${['成就奖励 80 金币和 5 矿晶','已收集 '+a.lore.filter(Boolean).length+' / '+STAGES.length,'累计击败 '+Object.values(a.kills).reduce((v,x)=>v+x,0)+' 只','好感达到 4 点可收信'][filter]}</b></div>
        <div class="collection scroll">${content}</div>`;
    }
    function bagView() {
      return panel('冒险簿',`${title()}${tabs(titles,page,'folio')}<div class="folio-content">${[gear,supplies,pets,skills,journalTasks,collections][page]()}</div>`,'folio');
    }
    function open(i,inPlace=false,section=0,showPet=r().pet) {
      page=i; filter=section; selected=0;
      h=live()?getGame().players[0].hero:p.hero;
      pet=showPet;
      Q.refresh(p);
      if(inPlace) refresh();
      else push('folio');
    }
    function talk(id) {
      Q.refresh(p);
      npc=id;
      reply='';
      const ready=Q.greet(p,npc);
      if(ready.length) reply='已完成「'+ready[0]+'」，记得回去交付。';
      save();
      push('dialogue');
    }
    function letter() {
      const [title,body,kind,amount]=Q.LETTERS[npc];
      const received=r().quest.mail[npc];
      return panel('来自'+FOLKS[npc][0]+'的信',`<div class="mail">
        <div class="line">${pic('folks',npc)}<h3>${title}</h3></div>
        <p>${body}</p>
        <div class="inset row"><div class="line">${item(kind===4 ? 11 : kind)}${kind===4?'矿晶':ITEMS[kind][0]} × ${amount}</div>
        ${received ? btn('close',0,'已收下','',false,true) : btn('claimLetter',npc,'收下礼物','green',false,true)}</div>
      </div>`,'postcard');
    }
    function dialogue() {
      const [name,job,day,night,service]=FOLKS[npc];
      const g=getGame();
      const watched=Q.tasks(p).filter(t=>t.owner===npc && t.status!=='paid')
        .sort((a,b)=>Number(b.status==='ready')-Number(a.status==='ready'));
      const line=reply || (g.phase>=2?night:day);
      return panel(job+' · '+name,`<div class="split talk">
        <aside class="speaker">${pic('folks',npc)}
          <strong>${name}</strong><small>${I.schedules[npc][g.phase]}　·　好感 ${r().quest.hearts[npc]}</small>
          ${service && service!=='mayor'?btn('service',service,serviceNames[service],'green',false,true):''}
          ${r().quest.hearts[npc]>=4?btn('letter',npc,r().quest.mail[npc]?'重读回信':'有一封新信','gold'):'<small>好感 4 点时收到回信</small>'}
        </aside><section><p class="speech">${line}</p>
          <div class="scroll replies">${list(watched,t=>taskRow(t,true)) || empty('今天的事都办妥啦。<br>有空再过来坐坐！')}</div>
          ${npc===0?'<small>主线认可此前的通关记录。日常委托在本机午夜刷新。</small>':''}
        </section></div>`,'dialogue');
    }
    function warpView() {
      const g=getGame();
      return panel('村庄传送',`<div class="districts">${list(DISTRICTS,([name,image,desc],i)=>
        `<button data-action="teleport" data-value="${i}" class="street ${image}" aria-pressed="${g.district===i}">
          <div>${pic('folks',i)}${stack(name,desc)}</div></button>`)}</div>
          <div class="places">${list(I.ROOMS,house=>btn('building',house.key,house.name,house.key===g.room?.key?'green':''))}</div>
          <footer><span class="fine">点街区前往街道，点店名直接进屋。也可以从名册拜访居民。</span>
            ${btn('residents',0,'居民名册','green')}</footer>`,'warp');
    }
    function station(target) {
      const g=getGame();
      if(!g?.room || !g.stations.includes(target)) return;
      npc=g.room.owner;
      if(target.service==='residents') return open(5,false,3);
      if(['shop','book'].includes(target.service)) return action(target.service);
      service(target.service,target.stock);
    }
    function service(id,category) {
      const pages={pets:2,skills:3,journal:4,collection:5};
      if(id in pages) return open(pages[id]);
      if(id==='map' || id==='post') return action(id);
      if(id==='fish' || id==='music' || id==='garden') return startMini(id);
      vendor=id; slot=0;
      stock=category ?? (npc===11?1:npc===16?2:0);
      push('stall');
    }
    function stall() {
      let body='';
      const a=r();
      if(vendor==='store') {
        body=`${tabs(['药剂','料理','捕捉'],stock,'stock')}
          <div class="store-list">${list(market[stock],i=>{
            const [name,desc,price]=ITEMS[i];
            return `<div class="inset line">
              ${supplyIcon(i)}${stack(name+'　持有 '+a.items[i],desc)}
              ${btn('buyItem',i,icon(4)+price+'　买 1','gold',p.coins<price || a.items[i]>=999)}
              ${btn('buyFive',i,icon(4)+price*5+'　买 5','',p.coins<price*5 || a.items[i]>994)}</div>`;
          })}</div>
          <p class="fine">${['药剂与料理可在战斗中使用，共享 2 秒冷却。','打开背包中的补给即可食用。带上鱼获，还可以请厨师煮汤。','两种网任选其一。命中绿区仍可能挣脱，每只伙伴最多尝试三次。'][stock]}</p>`;
      } else if(vendor==='forge') {
        body=`<div class="store-list">${list(SLOTS,(name,i)=>{
          const lv=a.refine[i], price=30+lv*22, cost=3+lv*2;
          return `<div class="inset line">${item(i?i+7:4+p.hero)}${stack(name+'锻造　+'+lv+' / 10',['提高武器伤害','增加生命与减伤','增加魔力，缩短闪避冷却','提高暴击率和暴击伤害'][i])}
          ${lv===10?'已满级':btn('smith',i,icon(4)+price+' '+item(11)+cost+'　锻造','gold',p.coins<price || a.ore<cost)}</div>`;
        })}</div><p class="fine">锻造绑定栏位，穿戴装备后生效。同一角色换装后保留锻造等级。分解装备可得矿晶。</p>`;
      } else if(vendor==='rift') {
        body=`<div class="rift-cover spire">${pic('titans',6)}
          <div>${stack('星海裂隙 · 第 '+(a.rift+1)+' 层','历史最高 '+a.rift+' 层')}
          <p>每层挑战两波怪物和一位首领。每波附带随机规则，清场后选择一种强化。只有一条命，突破每三层时额外获得一件传奇。</p></div></div>
          <footer>${riftButton(p)}</footer>`;
      } else {
        const cook=vendor==='cook', count=cook?a.fish.reduce((v,b)=>v+b,0):a.herbs;
        body=`<p class="camp-line">${cook?'鱼获':'晨露草'} × ${count}　·　${cook?'消耗一条鱼，煮出两份便携补给。':'每瓶消耗两株草药。'}</p>
          <div class="store-list">${list(recipes(cook),i=>`<div class="inset line">${supplyIcon(i)}${stack(ITEMS[i][0]+' × '+(cook?2:1),ITEMS[i][1])}${btn('craft',i,cook?'料理':'调制','green',count<(cook?1:2) || a.items[i]+(cook?2:1)>999)}</div>`)}</div>`;
      }
      return panel(serviceNames[vendor],`<div class="row">${stack(FOLKS[npc][0],I.homeOf(npc))}${btn('folio',0,item(12)+' 查看背包')}</div>${body}`,'stall');
    }
    function startMini(id) {
      activity=id;
      const at=performance.now();
      const seq=Array.from({length:5},()=>Math.floor(R.random(r())*4));
      mini={at,seq,beat:0,last:-1,repeat:0,done:'',target:Math.floor(R.random(r())*9),
        catchAt:at+920+R.random(r())*1820,zone:.31+R.random(r())*.38};
      push('activity');
    }
    function captureView() {
      const game=getGame(),w=game.target;
      if (activity!=='capture') {
        activity='capture';
        mini={at:performance.now(),zone:.5};
      }
      const a=r();
      return panel('捕获伙伴',`<div class="catch-art" ${swatch(w.rank)}>${petIcon(w.id)}${stack(QUALITY[w.rank].name+' · '+PETS[w.id][0],PETS[w.id][1])}</div>
        <div class="net-tools">${[3,7].map(i=>btn('net',i,supplyIcon(i)+ITEMS[i][0]+' × '+a.items[i],game.net===i?'gold':'',!a.items[i])).join('')}
          ${btn('bait',4,supplyIcon(4)+(w.fed?'已喂食':'喂莓 × '+a.items[4]),'',w.fed || !a.items[4])}</div>
        <p>命中绿区后捕获率 <b>${game.catchChance()}%</b>　剩余 <b>${3-w.miss}</b> 次</p>
        ${trackBar(.5,game.catchWidth())}
        <footer>${btn('cancelNet',0,'离开')}${btn('throwNet',0,supplyIcon(game.net)+'收网','green',false,true)}</footer>
        <p class="fine">收网才消耗一张网。失手后绿区扩大，第三次失败时伙伴逃走。</p>`,'minigame catching',false);
    }
    function trackBar(x,range) {
      return `<div class="meter"><b style="left:${(x-range)*100}%;width:${range*200}%"></b><i id="cursor"></i></div>`;
    }
    const position=now=>(Math.sin((now-mini.at)*(activity==='capture' ? .0039 : .0049)-Math.PI/2)+1)/2;
    function miniView() {
      const a=activity;
      const melody=a==='music',plant=a==='garden';
      let content='';
      if(mini.done) {
        content=`<div class="finished">${item(plant?0:melody?14:11)}<strong>${mini.done}</strong></div>
        <footer>${btn('close',0,'离开')}${btn('again',0,'再来一次','green',false,true)}</footer>`;
      } else if (plant) {
        content=`<p>趁露珠还在，依次摘下三株发亮的晨露草。　${mini.beat} / 3</p>
          <div class="patch garden">${list(Array(9).fill(0),(_,i)=>`<button data-action="pick" data-value="${i}" class="${i===mini.target?'ripe':''}">${icon(i===mini.target?13:9)}</button>`)}</div>`;
      } else if(melody) {
        content=`<p id="cue">听青羽弹一段旋律，再按顺序敲响五个音。</p>
          <div class="chimes">${list(['宫','商','角','徵'],(s,i)=>`<button data-action="note" data-value="${i}">${icon(5)}${s}</button>`)}</div>
          <div class="sequence">${list(mini.seq,(x,i)=>`<span>${i<mini.beat?'宫商角徵'[x]:'·'}</span>`)}</div>
          ${btn('replay',0,'再听一遍')}`;
      } else {
        content=`<div class="fishing pier"><div class="float-bob" id="bob"></div></div>
          <p id="cue">等鱼漂下沉，再看准绿色区域收线。</p>${trackBar(mini.zone,.165)}
          ${btn('reel',0,'收线','green',false,true)}`;
      }
      return panel(serviceNames[a],content,'minigame');
    }

    function animate(now) {
      if (!mini || mini.done) return;
      const cursor=document.getElementById('cursor');
      if(cursor) cursor.style.left=position(now)*100+'%';
      const cue=document.getElementById('cue');
      if(activity==='fish' && cue && now>mini.catchAt) {
        document.getElementById('bob').classList.add('biting');
        if(mini.last===-1) { mini.last=0; play('bell'); cue.textContent='咬钩了！光点进入绿色区域时收线。'; }
        if(now-mini.catchAt>3450) { mini.done='鱼儿溜走了。下次记得早点收线。'; refresh(); }
      }
      if(activity==='music' && cue) {
        const step=Math.floor((now-mini.at-550)/650);
        if (step<0 || step===mini.last || mini.last>=5) return;
        if (step<5) api.note(mini.seq[step]);
        else cue.textContent='轮到你啦，依次点亮风铃。';
        mini.last=step;
        document.querySelectorAll('.chimes button').forEach((b,i)=>b.classList.toggle('playing',mini.seq[step]===i));
      }
    }
    function finish(text,key) {
      mini.done=text;
      if(key) {
        play('bell');
        const ready=Q.track(p,key);
        if(ready.length) notify('委托达成 · '+ready.join('、'));
        R.experience(r(),8);
        save();
      }
      refresh();
    }
    function miniAction(name,i) {
      const now=performance.now(), a=r();
      if (name==='again') {
        back(); startMini(activity); return;
      }
      if (name==='throwNet' || name==='cancelNet') {
        const g=getGame();
        if(name==='throwNet') {
          const ok=g.throwNet(position(now));
          play(ok?'catch':'shoot'); save();
        } else { g.target=null; g.status='play'; }
        activity=''; mini=null;
        api.returnFight(); return;
      }
      if (!mini || mini.done) return;
      if (name==='pick') {
        if(i!==mini.target) { play('shoot'); return; }
        play('coin');
        a.herbs++; Q.track(p,'herb'); save();
        if(++mini.beat===3) finish('采集成功 · 晨露草 +3','garden');
        else { mini.target=(mini.target+1+Math.floor(R.random(a)*8))%9; refresh(); }
      }
      if(name==='reel') {
        if(now<mini.catchAt) return finish('收线太早了，鱼还没咬钩。');
        if(Math.abs(position(now)-mini.zone)>.165) return finish('鱼线松了，差一点！');
        const id=Math.floor(R.random(a)*I.FISH.length);
        a.fishSeen[id]=true; a.fish[id]++; p.coins+=6+id;
        finish('钓到'+I.FISH[id]+' · 金币 +'+(6+id),'fish');
      }
      if(name==='replay') {
        mini.at=now; mini.last=-1; mini.beat=0; refresh();
      }
      if(name==='note' && mini.last>=5) {
        api.note(i);
        if(i!==mini.seq[mini.beat]) { mini.at=now; mini.last=-1; mini.beat=0; notify('再听一遍旋律吧'); }
        else if (++mini.beat===5) {
          p.coins+=16;
          finish('合奏成功 · 金币 +16','music'); return;
        }
        refresh();
        if(mini.last>=5) document.getElementById('cue').textContent='轮到你啦，依次点亮风铃。';
      }
    }
    function cleanView() {
      const all=R.spares(r()), sum=all.reduce((n,g)=>n+R.oreValue(g),0);
      return panel('批量分解',`<p>分解背包中全部未锁定、未穿戴的普通和优秀装备？</p>
        <p class="fine">共 ${all.length} 件，可获得 ${sum} 矿晶。分解后无法恢复。</p>
        <footer>${btn('close',0,'取消','',false,true)}${btn('salvageAll',0,'确认分解','gold',!all.length)}</footer>`);
    }
    function confirmGear() {
      const obj=inspect();
      return panel('确认处理',`<p>确定要${slot==='sellGear'?'出售':'分解'}「${QUALITY[obj.rank].name} · ${R.gearName(obj)}」吗？</p>
        <p class="fine">这件装备将从背包中移除。</p>
        <footer>${btn('close',0,'取消','',false,true)}${btn('confirmGear',obj.id,'确定','gold')}</footer>`);
    }

    function handle(name,value) {
      const i=Number(value), a=r(), game=getGame();
      const changed=(text='',sync=false)=>{
        if(sync && live()) game.sync();
        save();refresh();if(text) notify(text);
      };
      switch(name) {
        case 'folio': open(i,api.screen()==='folio'); break;
        case 'petPage': if(PETS[i]) open(2,false,0,i);break;
        case 'stock': if(market[i]) {stock=i; refresh();}break;
        case 'net':
          if(game?.target && [3,7].includes(i) && a.items[i]) { game.net=i;refresh(); }
          break;
        case 'bait': if(game?.bait()) { play('heart');changed(); } break;
        case 'service': service(value); break;
        case 'letter': if(a.quest.hearts[npc]>=4) push('letter');break;
        case 'claimLetter':
          if(api.screen()==='letter' && Q.readLetter(p,npc)) { play('bell');changed('已收到'+FOLKS[npc][0]+'的礼物'); }
          else notify('补给已满，腾出空间后再来收信吧。');
          break;
        case 'clean': if (R.spares(a).length) push('clean');break;
        case 'salvageAll':
          if(api.screen()==='clean') {
            const {count,ore}=R.salvageAll(p);
            back();changed('分解 '+count+' 件装备，得到 '+ore+' 矿晶');
          }
          break;
        case 'teleport': travel(i); break;
        case 'residents': open(5,false,3); break;
        case 'locate':
          if(!live()) travel(i%5,i).then(()=>{if(api.screen()==='town' && getGame().district===i%5) talk(i);});
          break;
        case 'filter': filter=i; refresh(); break;
        case 'inspectWorn': filter=0; selected=i;refresh();break;
        case 'inspect': selected=i;refresh();break;
        case 'fitting': if(inspect()?.id===i) push('fitting');break;
        case 'applyOutfit':
          if(api.screen()==='fitting' && inspect()?.id===i && R.equip(a,i,h)) {
            back();changed(current(inspect())?'已装备':'已卸下',true);
          }
          break;
        case 'lookPet': pet=i;refresh();break;
        case 'learn': if(R.learn(a,h,i)) changed('技能提升',true);break;
        case 'resetSkill': a.skills[h].fill(0);changed('已返还全部技能点',true);break;
        case 'path': if(a.lv>=8 && PATHS[h][i-1]) { a.paths[h]=i;changed('专精 · '+jobName(h),true); } break;
        case 'partner': if(a.pets[i]) { a.pet=i; changed(R.petName(a.pets[i])+'加入队伍',true); } break;
        case 'equip': if(R.equip(a,i,h)) changed(current(inspect())?'已装备':'已卸下',true);break;
        case 'protect': inspect().locked=!inspect().locked;changed();break;
        case 'sellGear': case 'recycle': case 'confirmGear': {
          const obj=inspect();
          if(name==='confirmGear') { if(api.screen()!=='confirmGear') return; back(); }
          else {slot=name; if(obj.rank>=3) return push('confirmGear');}
          if (R.dispose(p,i,slot==='sellGear')) changed(slot==='sellGear'?'金币 +'+R.coinValue(obj):'矿晶 +'+R.oreValue(obj));
          break;
        }
        case 'useItem':
          if(live() && game.use(i)) { changed('已使用'+ITEMS[i][0]); play('heart'); }
          else notify('冷却中或当前无需使用');break;
        case 'smith': if(R.smith(p,i)) { play('bell');changed('锻造成功'); }break;
        case 'buyItem': case 'buyFive':
          if(R.buy(p,i,name==='buyItem'?1:5)) { play('coin');changed(ITEMS[i][0]+'已放入背包'); }
          break;
        case 'craft': {
          const cook=vendor==='cook',qty=cook?2:1;
          if(!recipes(cook).includes(i) || a.items[i]+qty>999) return;
          if(cook) {
            const fish=a.fish.findIndex(n=>n>0);
            if(fish<0) return;
            a.fish[fish]--;
          } else { if(a.herbs<2) return; a.herbs-=2; }
          a.items[i]+=qty; Q.track(p,cook?'cook':'brew'); play('bell'); changed(ITEMS[i][0]+' +'+qty);
          break;
        }
        case 'accept': case 'claim': {
          if(Q.refresh(p)) { changed('新的一天，委托已更新');return; }
          if(name==='accept') {
            if(Q.accept(p,value,npc)) { reply='那么，这件事就拜托你了。';changed('已接取任务'); }
          } else {
            const t=Q.claim(p,value,npc);
            if(t) {
              play('level');
              reply=t.outro || '太好了，你帮了大家一个大忙。';
              const prize=t.prize?.[1]?'　'+ITEMS[t.prize[0]][0]+' × '+t.prize[1]:'';
              const gear=t.gear?.recycled?'　满包转矿晶 +'+R.oreValue(t.gear.item):t.gear?'　传奇 · '+R.gearName(t.gear.item):'';
              changed('金币 +'+t.gold+'　经验 +'+t.xp+'　矿晶 +'+t.ore+prize+
                (t.rebate?'　满包折价 +'+t.rebate+' 金币':'')+gear);
            }
          }
          break;
        }
        case 'trophy': {
          const [, ,score,goal]=trophy[i];
          if(!a.trophy[i] && score(a,p)>=goal) {
            a.trophy[i]=true; a.ore+=5; p.coins+=80;
            play('bell'); changed('成就奖励已领取');
          }
          break;
        }
        default:miniAction(name,i);
      }
    }
    return {views:{folio:bagView,fitting,letter,clean:cleanView,dialogue,warp:warpView,stall,activity:miniView,capture:captureView,confirmGear},
      handle,animate,talk,open,jobName,station};
  }
  Object.assign(I,{journal,riftButton,pic,btn,tabs});
})();
