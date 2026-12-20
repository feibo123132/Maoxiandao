(() => {
  'use strict';
  const I=globalThis.Isle;
  const DISTRICTS=[
    ['风铃广场','plaza','村长 · 主线 · 琴声'],
    ['蜂蜜集市','bazaar','餐食 · 药水 · 捕捉网 · 锻造'],
    ['花眠庭院','orchard','宠物 · 采药 · 调制'],
    ['落帆码头','pier','垂钓 · 料理 · 出航'],
    ['月轮星院','academy','职业 · 技能 · 裂隙']
  ];
  // Each column of the character sheet lives in a different district.
  const FOLKS=[
    ['柯伯','村长','钟楼钥匙呢？哦，又挂在我脖子上。','每盏亮着的灯，都在等一个人回家。','mayor'],
    ['玛琳','药剂师','早露要赶在太阳晒干前装瓶。','明天的薄荷糖浆，今晚得熬三遍。','store'],
    ['葵葵','驯养师','这些小家伙闻得出谁身上藏着胡萝卜。','嘘，团子们正在做追风的梦。','pets'],
    ['岩叔','渔夫','今儿南风，鱼群贴着浅滩走。','入夜后，连鱼鳞也会发光。','fish'],
    ['璃婆婆','星象师','拿望远镜看风车？这孩子倒提醒了我。','有颗星星不肯沿着原来的轨道走了。','rift'],
    ['卷卷','邮差','邮包里有股烤面包的香味，肯定是给码头的信。','今天最后一封信，终于找到主人了。','post'],
    ['铜锤','铁匠','来搭把手？这炉子的风箱可重了。','听听这声音，淬火正是时候。','forge'],
    ['芙阿婆','花匠','把这棵苗移到树荫下，明年春天就能开花。','晚香草开了，药瓶都省得加糖啦。','brew'],
    ['夏岚','船长','船上的钟慢了三拍，八成又有新岛浮起来了。','潮汐最静的时候，我能听见云海的另一边。','map'],
    ['诺亚','术士','把魔力写在纸上很容易，留在手里可就难了。','想不想借今晚的星光练一招？','skills'],
    ['阿布','风筝少年','再跑快一点，风筝就能追上送信的鸟！','明天，我要让它飞到钟楼那么高。'],
    ['麦婶','面包师','第一炉面包刚出炉，听得见外皮在响吗？','我给守夜的人留了两个热面包。','store'],
    ['桃桃','牧兔童','小兔子的左耳朵动了！它一定听懂了。','再讲一个故事，就一个，好不好？','pets'],
    ['小舟','水手学徒','我会打六种绳结，第七种总把自己绑住。','海里的星星比天上的还多。','fish'],
    ['苒苒','藏书员','借阅簿第三页夹着一片龙鳞，别弄皱了。','那本没有结尾的游记，又多了一行字。','collection'],
    ['青羽','吟游诗人','有风的时候，我的弦总会自己唱歌。','小声点，钟楼会把最后一句唱回来。','music'],
    ['苹果仔','果贩','甜的放左边，酸的放右边……刚才哪边来着？','今天最后一篮苹果，想拿去换条鱼。','store'],
    ['大田','园丁','我和蜗牛赛跑，看看谁先到菜地。','给种子盖好土，它也要睡觉了。','garden'],
    ['小芹','厨师','海盐、柠檬和新鲜的鱼，只要这三样就够了。','炖一锅鱼汤，给刚靠岸的人暖暖手。','cook'],
    ['墨辰','守夜骑士','练拳之前先站稳。能收住的招才是自己的。','我替星星守夜，你只管去冒险。','skills']
  ];
  const MAIN=[
    [1,'失声的钟','昨夜，风铃只响了两下。我想知道风车那边发生了什么。','第一缕风回来了。你听，树叶也跟着唱了。'],
    [2,'橡果路障','山道堵住了，邮差的包裹已经堆到门口了。','送信的孩子说，橡果大王把一封信藏在了王冠里。'],
    [4,'写给月亮的信','信上写着，湖里有第二个月亮。去问问蝶后吧。','那是蝶翅映出的钟塔！原来钟声还能照出一条路。'],
    [6,'苍龙与旧约','请让苍龙听见我们的钟声，告诉它村子还在。','钟声越过了浮岛。码头刚收到一只从海底漂来的瓶子。'],
    [8,'瓶中的潮声','瓶里有一张画反了的海图，退潮后才能看见路。','把图对着灯，倒过来的航线果然连向珊瑚城。'],
    [9,'借一颗珍珠','螯王守着的潮珠能让船穿过北方的雾。','潮珠上结了冰。今晚，小舟的船也该添条毯子了。'],
    [12,'雪线上的脚印','送去雪山的橘子没送到。沿着雪印找找那头大熊。','原来它在等一盏不会熄灭的灯。熔炉里也许还有灯芯。'],
    [15,'借火的人','熔炉不再往外送火了。带回火种，让北边的灯亮起来。','火光里出现了一枚齿轮，钟楼的分针开始倒走。'],
    [18,'停在昨日','昨天的钟声又响了一遍。去找那只守时的机械鸮。','分针走对了。可有一息时间，被竹叶悄悄留了下来。'],
    [21,'竹影深处','山门之后有位老拳师，年轻时我也向他讨教过。','他说时间会还给珍惜它的人。星院的门该开了。'],
    [23,'星图的缺口','星图上少了一座村子，沿着流星掉下来的方向找。','星图上那个缺口，形状和家门口的钟一样。'],
    [24,'为归来的人','风铃最后的一声，留给每一个在黑夜里赶路的人。','你把天空补好了。来，把这把钥匙收下。以后一起守钟吧。']
  ];
  if(I.legacyStages) for(const quest of MAIN) quest[0]=I.legacyStages[quest[0]-1]+1;
  const DAILY=[
    ['零件巡检','gear',2,'获得两件掉落装备'],['风铃采样','bell',3,'拾取三枚风铃'],
    ['街巷巡访','meet',4,'与四位不同的村民交谈'],['今日渔获','fish',2,'在落帆码头钓上两条鱼'],
    ['野外观察','catch',1,'捕获任意一只伙伴'],['守住山道','kill',9,'击败九只怪物'],
    ['合击演练','ult',1,'使用一次精灵合击'],['探险补给','chest',2,'打开两个宝箱'],
    ['晨间采集','herb',3,'在花眠庭院采三株草药'],['留声小调','music',1,'完成一次广场合奏'],
    ['见招拆招','perfect',1,'完成一次完美闪避'],['归途的灯','clear',1,'通过任意战斗关卡']
  ];
  const PERSONAL=[
    null,
    ['一味甜','herb',3,'到花眠庭院找大田采药三次','小朋友总嫌药苦，想试试把晨露草熬成糖。','这点甜刚好。明天把第一瓶送去给桃桃。'],
    ['空着的窝','catch',1,'在战斗地图成功捕获一只宠物','昨晚多缝了一张小床。你觉得谁会喜欢？','它连尾巴都藏进毯子里了。'],
    ['拉钩','fish',2,'钓起两条鱼','我和小舟打了赌，看谁能教出更好的钓手。','好吧，我输了。你可比我钓得快多了。'],
    ['新星','lore',1,'找到一张岛屿手记','有个旅行家把记录藏在了浮台上。','你看，纸上这些亮点正好能连成一只猫。'],
    ['没有地址','talk18',1,'把面包香的信交给码头厨师小芹','信封上只有一条鱼和一只锅，帮我找找收信人。','她回了一锅鱼汤，邮包可装不下呀。'],
    ['再生的铁','salvage',1,'分解一件未装备的装备','把不用的装备拆开，里面有被打磨过的星砂。','这块矿晶还记得上一把剑的温度。'],
    ['阳台上的春天','brew',1,'在花眠庭院调制一瓶药水','院子里的草刚成熟，要不要试着调药？','第一次就能调出这么透亮的颜色，好手艺。'],
    ['第一次掌舵','clear',1,'完成一次战斗航程','先自己去走一段路，再来告诉我哪种风最舒服。','是回家的顺风吧？我也一样。'],
    ['借点火花','tech',3,'在战斗中施放三次职业战技','我的笔记只差三个实战样本了。','这条曲线和星轨刚好重叠！'],
    ['风筝线','talk6',1,'到蜂蜜集市问铁匠铜锤要线轴','我的线轴坏啦，能帮我去铁匠铺问问吗？','这次我们一定追得上云。'],
    ['一点余温','talk19',1,'给月轮星院的墨辰送面包','夜里风大，帮我把这袋烤面包送过去。','他把纸袋叠成了一只小船，真好看。'],
    ['和兔子跳舞','music',1,'找广场的青羽合奏一次','兔子不肯睡，能教我一首歌吗？','它们都睡着了，连我也有点困。'],
    ['船长的结','talk8',1,'向夏岚船长请教绳结','第七种绳结的最后一圈到底往哪绕？','啊，要从底下穿过去！'],
    ['失散的书页','chest',2,'打开两个战场宝箱','装订线断了，书页被风卷到了宝箱里。','找到了！最后一页写着待续。'],
    ['一小节海浪','talk3',1,'去码头听岩叔说潮声','我写歌卡在第二节，帮我带回一点别的声音。','是渔线绷紧的声音，好特别。'],
    ['酸甜交换','cook',1,'在码头找小芹料理渔获','要是苹果放进鱼汤里，会发生什么呢？','比想象中好喝！我把配方写在篮底了。'],
    ['守田人','kill',6,'击败六只怪物','怪物喜欢吃菜根，我可舍不得把地全围起来。','萝卜终于保住了，明年留一排给它们。'],
    ['一锅热汤','fish',1,'在码头钓上一条鱼','渔船快靠岸了，锅里还缺一条鱼。','快尝一口，正好能暖到指尖。'],
    ['逆风一步','perfect',1,'迎着攻击完成一次完美闪避','躲得太早就看不见破绽了，试着等一等。','对，就是这半步。下一招就轮到你了。']
  ];

  // A personal reply is unlocked with four hearts, usually on the first completed errand.
  const LETTERS=[
    ['广场上多了一扇窗','钟楼最顶层原本没有窗。我托铜锤凿了一扇。以后你往海那头去，也有人能看着你走到最后一座桥。',3,3],
    ['柜台下的糖罐','桃桃说樱桃露比糖还甜，今天竟自己排队来喝药了。瓶盖上的小兔子是她画的，说这个要留给你。',0,4],
    ['空床的主人','窝里的小家伙学会了一件事。每当门口传来脚步声，它就把自己的毯子往旁边让出一半。',3,4],
    ['没有上钩的鱼','今天遇上一条比小舟还大的鱼。我把线放了，没舍得拽。下回你来，咱们把饵少挂一点，只看它翻身。',1,4],
    ['星图里的一盏灯','在最旧的星图上，我找到一颗没人取名的星。它每晚从你回家的那条小径升起来。我想，叫它「归途」吧。',4,6],
    ['给远方的信','那封信原来约小芹回家吃饭。她熬了一大锅汤，喊了整条街的人来。我的邮包到现在还是海盐味。',0,3],
    ['带一把火走','给阿布做线轴时剩下些碎晶。这东西看着凉，在炉里却能烧到发白。下回换新武器，把它们也带过来。',4,9],
    ['开花的药瓶','你第一次调药用过的空瓶，我拿来扦插了。今晚第一朵花开的时候，连觅食的小蛾子都停了好久。',1,4],
    ['一张没画完的海图','我给船头添了一只小铃。响一声，水手们就知道风往哪吹。海图上还有几处空白，留给你回来补。',3,2],
    ['第九页的墨迹','你施展战技时，星光总会多拐一个弯。我画了八遍才发现，那道弯刚好避开了跟着你的伙伴。',1,5],
    ['风筝上天了','你看见天上那条红尾巴了吗？我把线轴多绕了三圈，它飞得比邮差的鸟还高！明天让你第一个放。',2,2],
    ['守夜人的面包','墨辰把空纸袋送回来了，折成了小船。我把它挂在烤炉旁边。今早出炉的第一批面包，分你一半。',0,5],
    ['兔子的梦','我照着新学的曲子唱了三遍。小兔子全睡了，我也睡了。醒来时脑袋枕着一团最软最软的白云。',3,3],
    ['第七个结','终于会打啦！我在桅杆上打了整整一排。船长说，明天给我上一课，叫作怎么把它们解开。',2,2],
    ['书页之间','失散的那两页我缝好了。合上书时掉出一张小纸条，上面只有一句话，「下个故事，要和朋友一起去。」',4,6],
    ['潮声的下一拍','岩叔收线时，海浪正巧拍在第一个音上。我把那一小节写进夜曲里了，傍晚回来时记得听听。',1,4],
    ['只有我们知道的配方','原来苹果真能煮进鱼汤。别告诉麦婶，我答应了把最甜的一筐留给她。咱们下回试试酸的。',0,4],
    ['靠东边的那一垄','怪物走后我又多种了一垄萝卜。菜牌上写着你的名字，不过桃桃说兔子不认字，已经吃了一半。',4,5],
    ['最后一勺汤','最后一锅汤我留了两碗，一碗给赶夜航的人，一碗给你。要是回来晚了，炉膛里还有炭。',2,3],
    ['把背后交给我','你闪开那一下时，鞋尖只挪了半寸。现在想想，我第一次学会这招，用了整整一个冬天。明晚换我来接招。',4,8]
  ];
  function readLetter(profile,id) {
    const q=profile.rpg.quest, r=profile.rpg;
    if(!LETTERS[id] || q.hearts[id]<4 || q.mail[id]) return false;
    const [, ,kind,amount]=LETTERS[id];
    if(kind===4) r.ore+=amount;
    else {
      if(r.items[kind]+amount>999) return false;
      r.items[kind]+=amount;
    }
    q.mail[id]=true;
    return true;
  }

  function today(date=new Date()) {
    return date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate();
  }
  const n=(v,max=9999)=>Number.isSafeInteger(v) && v>=0 && v<=max ? v : 0;
  function restore(raw) {
    const v=raw || {};
    const tasks={};
    for(const [key,t] of Object.entries(v.tasks || {})) {
      if(!/^(m|p|d|v)\d{1,2}$/.test(key) || !t) continue;
      tasks[key]={value:n(t.value),paid:!!t.paid,met:n(t.met,1048575)};
    }
    return {tasks,chapter:n(v.chapter,MAIN.length),day:n(v.day,99991231),
      mail:FOLKS.map((_,i)=>!!v.mail?.[i]),
      hearts:FOLKS.map((_,i)=>n(v.hearts?.[i],99)),greeted:n(v.greeted,1048575),
      done:n(v.done,999999),salt:n(v.salt,65536) || (Date.now()%65535)+1};
  }

  function refresh(profile,day=today()) {
    const q=profile.rpg.quest;
    if (q.day===day) return false;
    for (const key of Object.keys(q.tasks)) {
      if (/^[dv]/.test(key)) delete q.tasks[key];
    }
    q.day=day;
    q.greeted=0;
    return true;
  }

  function tasks(profile) {
    const q=profile.rpg.quest;
    const list=[];
    function add(id,owner,group,data,gold,xp,ore=0,prize=null) {
      const [name,type,target,desc,intro,outro]=data, t=q.tasks[id];
      let value=t?.value || 0;
      if(type==='story') value=Number(!!profile.records[target-1]?.stars);
      if(type==='lore' && profile.rpg.lore.some(Boolean)) value=target;
      const total=type==='story'?1:target;
      const status=!t?'offer':t.paid?'paid':value>=total?'ready':'active';
      list.push({id,owner,group,name,type,desc,intro,outro,total,gold,xp,ore,prize,value,status});
    }
    if(q.chapter<MAIN.length) {
      const [stage,title,intro,outro]=MAIN[q.chapter];
      const label=I.chapterCode?.(stage-1) || stage;
      add('m'+q.chapter,0,'主线',[title,'story',stage,'通过 '+label+'「'+I.STAGES[stage-1].name+'」',intro,outro],
        90+q.chapter*15,85+q.chapter*15,4+q.chapter,[3,2]);
    }
    let seed=(q.day^Math.imul(q.salt,7919))>>>0;
    function draw(pool) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return pool.splice(seed%pool.length,1)[0];
    }
    const pool=DAILY.slice();
    for(let i=0;i<3;i++) {
      const data=draw(pool);
      const field=['gear','kill','perfect','catch','chest','clear','ult','bell'].includes(data[1]);
      add('d'+i,0,'日常',data,field?58:36,field?55:35,1,[field?0:5,1]);
    }
    const people=FOLKS.map((_,i)=>i).slice(1);
    for(let i=0;i<5;i++) add('v'+i,draw(people),'偶遇',draw(pool),50,45,2,[4,1]);
    for(let i=1;i<PERSONAL.length;i++) {
      const difficult=['catch','perfect','kill','tech','clear','chest'].includes(PERSONAL[i][1]);
      add('p'+i,i,'支线',PERSONAL[i],difficult?95:65,70,3,difficult?[7,1]:[6,1]);
    }
    return list;
  }

  function accept(profile,id,owner) {
    const t=tasks(profile).find(x=>x.id===id);
    if (!t || t.owner!==owner || t.status!=='offer') return false;
    profile.rpg.quest.tasks[id]={value:0,paid:false,met:0};
    return true;
  }

  function track(profile,type,amount=1) {
    const q=profile.rpg.quest, ready=[];
    for (const t of tasks(profile)) {
      if(t.status!=='active' || t.type!==type) continue;
      const state=q.tasks[t.id];
      if(type==='meet') {
        if(state.met & (1<<amount)) continue;
        state.met|=1<<amount;
      }
      state.value=Math.min(t.total,state.value+(type==='meet'?1:amount));
      if(state.value===t.total) ready.push(t.name);
    }
    return ready;
  }

  function greet(profile,id) {
    const q=profile.rpg.quest;
    if (!(q.greeted & (1<<id))) {
      q.hearts[id]=Math.min(99,q.hearts[id]+1);
      q.greeted|=1<<id;
    }
    return [...track(profile,'meet',id),...track(profile,'talk'+id)];
  }

  function claim(profile,id,owner) {
    const t=tasks(profile).find(x=>x.id===id);
    if (!t || t.owner!==owner || t.status!=='ready') return null;
    const r=profile.rpg, q=r.quest;
    q.tasks[t.id].paid=true;
    q.done++;
    q.hearts[t.owner]=Math.min(99,q.hearts[t.owner]+3);
    const reward={...t,levels:I.RPG.experience(r,t.xp)};
    profile.coins+=t.gold;
    r.ore+=t.ore;
    if(t.prize) {
      const [index,count]=t.prize;
      const received=Math.min(999-r.items[index],count);
      r.items[index]+=received;
      reward.prize=[index,received];
      reward.rebate=Math.floor((count-received)*I.RPG.ITEMS[index][2]/2);
      profile.coins+=reward.rebate;
    }
    if(t.type==='story') {
      q.chapter++;
      if(q.chapter%4===0) {
        const area=I.STAGES[MAIN[q.chapter-1][0]-1].area;
        reward.gear=I.RPG.gearDrop(profile,area,profile.hero,'legend');
      }
    }
    return reward;
  }
  I.Quests={DISTRICTS,FOLKS,LETTERS,readLetter,MAIN,DAILY,PERSONAL,today,restore,refresh,tasks,track,accept,greet,claim};
})();
