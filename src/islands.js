(() => {
  'use strict';
  const I=globalThis.Isle;
  const {HEROES,AREAS,STAGES,MONSTERS}=I;
  HEROES.push(
    {id:'mage',name:'汐音',job:'潮汐法师',hp:108,color:'#3ce1ef',icon:11,move:'寒潮',detail:'星弹末击爆裂。寒潮冻结周围，星陨轰击前方。'},
    {id:'fist',name:'赤焰',job:'炎武拳师',hp:150,color:'#ff5945',icon:10,move:'烈火连拳',detail:'贴身快拳回魔。烈火连拳压制前方，升龙击腾空出招。'}
  );
  const TECH=[
    ['破空刃','挥出横穿前方敌人的远程剑气'],
    ['贯月矢','射出一道能贯穿正前方的重箭'],
    ['星陨','砸向身前约两个身位的范围'],
    ['升龙击','向上跃起，重击身边与空中的敌人']
  ];
  const chapterCode=i=>(STAGES[i].area+1)+'–'+(i-REGIONS[STAGES[i].area].first+1);
  AREAS.push('reef','frost','forge','brass','bamboo','cosmos');
  const ISLES=['风车丘陵','萤灯密林','鸣雷遗迹','珊瑚海岸','霜雪之国','地心熔炉','发条都城','听风竹境','漫天星海'];
  Object.assign(MONSTERS,{
    crab:{name:'盔壳蟹',sheet:'wild',row:0,hp:89,w:87,h:72,damage:14,speed:96,hint:'会横冲和钳击，注意跳过双向浪花。'},
    cub:{name:'雪球兽',sheet:'wild',row:1,hp:96,w:86,h:85,damage:15,speed:82,hint:'近身扑击，远处丢出下坠的雪球。'},
    newt:{name:'熔火蜥',sheet:'wild',row:2,hp:90,w:88,h:70,damage:15,speed:96,hint:'吐出一串火焰，跳到它背后。'},
    drone:{name:'巡时机',sheet:'wilds',row:0,hp:70,w:85,h:68,damage:14,speed:103,flying:true,hint:'俯冲和定点光束会交替出现。'},
    tanuki:{name:'竹林狸',sheet:'wilds',row:1,hp:105,w:85,h:83,damage:17,speed:117,hint:'近身棍击，远处掷出回旋竹叶。'},
    wisp:{name:'星夜灵',sheet:'wilds',row:2,hp:80,w:82,h:82,damage:16,speed:91,flying:true,hint:'会散射星弹和召唤落雷。'},
    shell:{name:'珊瑚螯王',sheet:'lords',row:0,hp:1940,w:251,h:220,damage:23,boss:true,hint:'浪涌会反弹，别急着落地。'},
    bear:{name:'极光白熊',sheet:'lords',row:1,hp:2380,w:249,h:217,damage:25,boss:true,hint:'雪崩前找空隙，跳过落地的震波。'},
    golem:{name:'熔核巨像',sheet:'lords',row:2,hp:2940,w:243,h:227,damage:26,boss:true,hint:'绕过连发火球，躲开脚下的熔岩。'},
    owl:{name:'守时金鸮',sheet:'titans',row:0,hp:3200,w:245,h:219,damage:25,boss:true,flying:true,hint:'找出旋转光束之间的安全区。'},
    panda:{name:'青竹宗师',sheet:'titans',row:1,hp:4000,w:238,h:218,damage:28,boss:true,hint:'竹叶会回旋，闪过突进再反击。'},
    void:{name:'蚀星骑士',sheet:'titans',row:2,hp:4940,w:258,h:232,damage:30,boss:true,hint:'星门会回放旧招，留意剑光和地面。'}
  });
  const GIANTS={
    furnace:{name:'熔日巨人',dungeon:'焚天锻炉',landscape:5,row:0,hp:60000,damage:82,
      moves:{impact:'裂地重拳 · 跳过震波',crater:'陨山飞坠 · 离开落点',kiln:'合炉 · 跳过岩浆'}},
    crescent:{name:'霜月巨人',dungeon:'寒月王庭',landscape:4,row:1,hp:64000,damage:78,
      moves:{eclipseIce:'月蚀冰幕 · 交替换道',pincer:'双月夹击 · 跳过低轨',frostHunt:'追魂冰枪 · 持续横移'}}
  };
  for(const [kind,def] of Object.entries(GIANTS)) {
    MONSTERS[kind]={...def,sheet:'giants',boss:true,giant:true,w:380,h:368,speed:175};
  }
  const notes=[
    '第一枚铜铃，是村长拿一壶苹果酒向铁匠换来的。','猪蹄印旁有行小字，山路很滑，请慢走。',
    '发光的并非萤火虫，是它们在交换昨夜的梦。','蝶后在水面写了两个月亮，怕旅人独自走夜路。',
    '石柱上有两个名字，一个叫柯伯，一个被雷劈掉了。','龙每隔百年醒来一次，只为替小岛拨准时间。',
    '船长把航线画在贝壳内侧，涨潮时它会自己发光。','瓶子里装着三个声音，分别是风、潮和孩子的笑声。',
    '螯王背上驮着一座城，原来它从未独自出游。','把热气呵在冰面上，就能看到一个很久以前的夏天。',
    '雪人有两只不同颜色的手套，都是村里的孩子送的。','大熊用身体挡住北风，怀里藏着一只睡着的鸟。',
    '火蜥蜴的脚印可以烤面包，前提是它肯停下来。','矿工每人带一只铃铛，黑暗里的伙伴便不会走散。',
    '熔核的心跳比钟声慢一拍，那一拍是让人休息的。','金鸮把时间分成很小的齿轮，让每个孩子都分到一枚。',
    '有人把一小时的午睡藏进分针，难怪夏天特别漫长。','金鸮掉下的第九片羽毛，正好能做钟楼的秒针。',
    '这里的风从海边吹来，竹叶上竟落着一点点盐。','青竹宗师最喜欢的兵器是筷子，每天要练三回。',
    '石柱上被雷劈掉的名字是青竹。他和柯伯曾是搭档。','星海里的路标会慢慢长大，最后变成新的浮岛。',
    '骑士把每封迷路的信收在盔甲里，难怪它那么重。','最后一封信写着，星星可以晚一点回家，灯会一直亮着。'
  ];
  const bossScales=[2.25,2.8,3.05,3.1,3.4,3.75,4.05,4.3,4.5];
  const bossLoot=[
    {rank:1,slots:[0,1]}, {rank:1,slots:[2,3]},
    {rank:2,slots:[2,3]}, {rank:2,slots:[0,1]},
    {rank:3,slots:[1]}, {rank:3,slots:[2,3]}, {rank:3,slots:[0]},
    {rank:4,slots:[2,3]}, {rank:4,slots:[0,1]}
  ];
  const REGIONS=[
    [1,'king',['sprout','pig','bee'],'风车转过麦田，红伞菇托你跃上山道。'],
    [7,'moth',['shroom','fawn'],'绕过荧光蘑菇，在树冠间避开月雷。'],
    [13,'dragon',['knight','lion'],'残破的浮桥上，听雷声穿过守钟石像。'],
    [20,'shell',['crab','jelly'],'抓住退潮时机换气，击碎水晶救出伙伴。'],
    [26,'bear',['cub','snowlet'],'冰道上反向刹车，赶在暴雪前传递灯火。'],
    [33,'golem',['newt','beetle'],'守住矿灯，靠近蓝晶泉散去熔炉热量。'],
    [40,'owl',['drone','hare'],'搭乘升降台，错开摆锤，点亮三道时环。'],
    [47,'panda',['tanuki','crane'],'借风柱连续起跳，守住山门再上竹峰。'],
    [54,'void',['wisp','whale'],'重力变轻，越过浮岛，打破三座星牢。']
  ].map(([level,boss,species,landscape],area)=>({
    area,name:ISLES[area],level,boss,bossScale:bossScales[area],bossLoot:bossLoot[area],species,landscape,first:area*5,count:5
  }));
  Object.assign(MONSTERS,{
    fawn:{name:'灯芽鹿',sheet:'gale',row:2,hp:67,w:74,h:78,damage:12,speed:119,hint:'低头后短跃，远处射出一盏萤灯。'},
    lion:{name:'石铃狮',sheet:'glade',row:1,hp:103,w:83,h:75,damage:15,speed:88,hint:'近处震地，远处踏出一道石浪。'},
    jelly:{name:'琉璃水母',sheet:'lagoon',row:0,hp:72,w:76,h:67,damage:14,speed:75,flying:true,hint:'水泡会向上浮。靠近时小心触手放电。'},
    snowlet:{name:'霜翎雏',sheet:'lagoon',row:2,hp:76,w:81,h:70,damage:14,speed:108,flying:true,hint:'俯冲后抛出会下坠的冰球。'},
    beetle:{name:'炭豆甲',sheet:'cinders',row:1,hp:108,w:82,h:68,damage:16,speed:82,hint:'顶角朝前时会猛冲，贴身会震地。'},
    hare:{name:'发条兔',sheet:'windup',row:0,hp:94,w:73,h:86,damage:16,speed:123,hint:'蹦跳后会射出回转的小齿轮。'},
    crane:{name:'竹羽雏',sheet:'windup',row:2,hp:83,w:79,h:73,damage:16,speed:112,flying:true,hint:'侧身时掷出风刃，收翅后会俯冲。'},
    whale:{name:'星沫鲸',sheet:'nebula',row:1,hp:111,w:94,h:77,damage:18,speed:82,flying:true,hint:'星泡浮空，靠近时会向下撞击。'}
  });
  // Adults retain their own family identity across combat, the field guide and save files.
  const adults={
    sprout:['繁花冻','grove',0,'低头后吐出三枚花籽，跳扑落地还有震波。'],
    pig:['金鬃獠猪','grove',1,'长牙冲到尽头时会跺地，绕到背后再打。'],
    shroom:['弦月贤菇','grove',2,'两道月雷会先后落下，第二道偏向身前。'],
    bee:['金枪胡蜂','gale',0,'五针扇射，俯冲距离更远。'],
    knight:['苍翎卫长','gale',1,'重拳后飞出双向冲击波。'],
    fawn:['照林角鹿','glade',0,'鹿角蓄光后冲刺，在原地留下延迟萤雷。'],
    lion:['鎏金镇狮','glade',2,'狮吼会朝两侧掀起石浪。'],
    crab:['珊瑚钳将','mantle',0,'挥钳时浪花会折返。越过它后留意身后。'],
    jelly:['珠冠水母','lagoon',1,'三团气泡先散开再上浮，贴近会连锁放电。'],
    cub:['冰铠角兽','mantle',1,'连抛三颗雪球，注意两侧的落点。'],
    snowlet:['霜翼夜枭','cinders',0,'俯冲途中撒下三颗冰雹。'],
    newt:['熔晶龙蜥','mantle',2,'喷火结束后，脚下会出现延迟喷发。'],
    beetle:['黑曜角甲','cinders',2,'冲锋的起点和终点会先后喷出岩浆。'],
    drone:['双炮巡时机','zenith',0,'齿轮从高低两路飞来，随后折返。'],
    hare:['擒纵机兔','windup',1,'跳到落点后反向射出齿轮。'],
    tanuki:['赤叶武狸','zenith',1,'双层回旋叶从头顶和腰间穿过。'],
    crane:['丹顶风鹤','nebula',0,'三片羽刃扫过，拉开距离从缝隙通过。'],
    wisp:['星冠灵使','zenith',2,'脚下会出现交替的星雷，别仓促折回。'],
    whale:['巡天巨鲸','nebula',2,'星泡飞过后会分裂，尽快离开泡群。']
  };
  for(const region of REGIONS) for(const kind of region.species) {
    const base=MONSTERS[kind], [name,sheet,row,hint]=adults[kind];
    base.family=kind;
    base.area=region.area;
    base.adult=kind+'Adult';
    MONSTERS[base.adult]={...base,name,sheet,row,hint,mature:true,
      w:Math.round(base.w*1.34),h:Math.round(base.h*1.32),speed:Math.round(base.speed*1.12),
      hp:Math.ceil(base.hp*1.65),damage:Math.ceil(base.damage*1.28)};
  }
  // Terrain motifs are placed in a fixed order. The upper route holds bells and alternate paths.
  // Width, height, gap, ledges (relative x, rise, width), spring position.
  const land={
    a:[1100,584,122,[[240,137,270],[605,258,280],[892,119,225]],431],
    b:[680,523,165,[[85,145,215],[385,252,265]]],
    c:[520,466,194,[[105,140,282]],393],
    d:[860,593,95,[[30,166,268],[334,277,240],[634,142,238]]],
    e:[712,542,212,[[20,118,226],[342,172,267]],330],
    f:[1240,608,110,[[110,139,230],[410,255,259],[725,355,238],[960,150,219]],620],
    g:[488,503,145,[[35,173,286]]],
    h:[950,550,205,[[224,151,253],[588,283,293]],446],
    i:[578,585,99,[[41,148,282],[324,264,249]]],
    j:[1060,485,155,[[150,160,231],[536,234,272],[820,119,203]]],
    k:[839,564,165,[[54,141,273],[462,243,263]],222],
    l:[480,523,197,[[25,122,231],[268,222,200]]],
    m:[1350,583,112,[[142,135,222],[431,270,265],[798,138,245],[1130,248,188]]],
    n:[693,491,91,[[205,207,300]],137],
    o:[884,609,126,[[62,154,222],[350,286,215],[609,147,252]],602]
  };
  const plans=[
    ['初见珊瑚湾','tide','海水涨落时跳出水面换气，水下能跳得更高。','abcedihka','025','012031002'],
    ['漂流瓶暗礁','rescue','击碎两座潮汐牢笼，救出被困的伙伴。','aigoecbkhd','147','0200123030'],
    ['潮珠宫殿','tide','深海王宫会涨潮。打败螯王，带回潮珠。','mkecfnbdhg','258','0230012010'],
    ['霜糖雪道','ice','冰面不容易停下。逆向移动可以快速刹车。','akgdohejba','136','0103021030'],
    ['雪原的灯火','relay','穿过三道灯环，赶在火光熄灭前抵达下一环。','ahbiegdckmf','268','00203102100'],
    ['极光冰巢','snow','避开冰雹的蓝色落区。暴雪来时，赶往青色避风口。','abnlcimgeodh','259','030210020310'],
    ['火种矿车道','vent','地缝泛红时避开喷发，别在正上方停留。','adgfncehbki','147','02030100210'],
    ['矿灯守夜人','siege','两处矿灯被围，清场后才能继续前进。','mibhoejldgfa','258','012032001230'],
    ['滚烫的心脏','heat','热量会持续积累，靠近蓝晶泉降温。','akcgojfbinehm','369','0310203201010'],
    ['摆锤回廊','clock','红色摆锤逼近时跳起或闪过，升降台能送你上高处。','mkbiehgnjodl','258','010302312030'],
    ['逆行的秒针','relay','让三道时环依次共鸣，完成接力可获得额外装备。','afgleckinjdbh','169','0210300231010'],
    ['第十三小时','clock','金鸮在等最后一声钟响，留意放射状齿轮。','ahcbmgfdljeko','269','0130123002100'],
    ['青竹听风','gust','青色风柱里能再次起跳。借风穿过竹林。','mbighoncdekl','148','030120103200'],
    ['竹影试炼','siege','守住两处山门，竹叶飞回时别急着追击。','aolcgfnbkjidmh','269','02130031020100'],
    ['拳师的茶席','gust','山顶的风更强。青竹宗师会用回旋叶封路。','akfgechbilojdn','37a','01302100231020'],
    ['陨星群岛','float','星海的重力变轻了。在空中调整落点。','ajlebmohgicnkd','159','01320213001020'],
    ['失落的星信','rescue','星信封在三座水晶牢笼里，打破它们。','mifhonbjkgcdehl','37b','020130021032010'],
    ['最后的归途','eclipse','避开紫色星门。蚀星骑士半血后会逆序回放你的脚步。','abknhoefigcdjmlh','26b','0210303210102300']
  ];

  const sideRoutes=[
    ['麦浪小径','beacon','跳上高台碰亮三枚风羽，集齐可获得装备。','aibdk','023','01201','稻草人总是朝东站着，好让早起的人第一个看见它的笑脸。'],
    ['风车磨坊','gust','青色风柱托住落脚点，在风里可以再次起跳。','mbidga','135','020121','磨坊的叶片转一圈，山下的面包就多鼓起一分。'],
    ['暮灯牧场','relay','触碰三道时环，接力成功可得额外装备。','akbidha','135','0121020','送信的孩子说，草地上的每盏灯都记得一个门牌号。'],
    ['流萤栈道','beacon','到高枝上点亮风羽，每一枚都能恢复魔力。','adgkbim','135','0101010','湖畔的萤火排成两行，一行送客，一行接人。'],
    ['鹿影水潭','rescue','绕过鹿角的灯火，打碎两座困住萤火虫的水晶。','abinodka','146','01001011','鹿角挂满了从湖上捞回来的月亮碎片。'],
    ['夜菇哨站','siege','清除两处蘑菇哨站的守卫，通向月影湖。','magdibhn','135','00110101','守夜人给每个树洞都放了毯子，第二天只剩一堆蘑菇。'],
    ['风哨断桥','gust','借上升气流重整跳跃，跨过长桥。','mhgcbekad','147','011010101','塔顶的风用三声长哨叫醒守钟人。'],
    ['积雨云台','storm','雷云会瞄准你的位置，红圈收紧前离开。','abdgjbnik','157','101101001','这片云爱收集亮闪闪的东西，连铁匠的新勺子也不放过。'],
    ['石狮关隘','siege','守住桥头和钟塔入口，小心石狮的地波。','akdihnelom','158','0101100101','雷雨前石狮会把爪子叠起来，捂住躲在下面的幼鸟。'],
    ['螺灯浅滩','beacon','沿高处拾取风羽，小心水母吐出的气泡。','aklnjbgohi','148','0101100101','船长听见灯塔在唱歌，凑近一看，原来是住在灯里的海螺。'],
    ['沉船鸣钟','siege','在甲板上击退两批守卫，小心折返的浪花。','ahbocijdgnk','258','11010010101','沉船的钟响了三次，才有第四只小船找到回港的方向。'],
    ['冻果林','rescue','雪球会落到身后，打破冰晶救出伙伴。','mhegbliack','148','0010110100','一枚热腾腾的红薯，让巡山人和白熊成了朋友。'],
    ['碎冰峡谷','snow','穿过冰雹落区，提前观察霜翼夜枭的俯冲。','akcinbdmghlo','259','011001001010','雪花飘落的那一刻，雪原上所有的灯一齐亮了。'],
    ['红铜索桥','relay','穿过三道光环，在甲虫冲锋后越过它。','ageblimohdck','259','100100110110','铁匠做了一把不会烫嘴的勺子，只可惜它一遇热就飞走。'],
    ['淬火深井','heat','靠近蓝晶泉降温，炼炉的热度会持续上升。','mgbankicfeold','269','0010110101100','矿道里最珍贵的东西，是等在出口的一碗热汤。'],
    ['错刻月台','rescue','打破水晶放出乘客，齿轮飞走后还会回来。','abnheglkocidm','269','0110100010110','月台的长椅只在整点露面，总有人在椅背上留下一朵花。'],
    ['午夜检修廊','siege','抢回钟楼的两处控制台，留意高低双炮。','majgobinkfehld','26a','01001101010111','修表师把钟拨慢了一分钟，好让孩子赶上末班车。'],
    ['空竹小径','beacon','从竹梢寻回三枚风羽，俯冲前先看丹顶风鹤收翅。','agbhmkinfodlej','269','10110010100110','劈开竹节，里面竟藏着去年夏天的一阵蝉鸣。'],
    ['踏风石桥','relay','踏过峡谷的三道时环，留意回旋叶归途。','mjbegdhnlcioak','37b','10010101101001','风吹过竹桥时，连桥下的水都跟着打起拍子。'],
    ['逆光航线','eclipse','紫色星门会在脚下打开，跑过星尘去找回信件。','amejcgknobfhidl','37b','110100110010011','失重的邮袋翻了个身，星星也想跟着去一趟风铃村。'],
    ['归钟前夜','siege','守住最后两盏归航灯，星泡分裂前离开。','mekajdnoflbhicg','36c','101101011010010','钟楼的倒影渐渐清晰，塔顶有盏灯一闪一闪地等着人。']
  ];

  function makeStage([name,mode,line,path,bellsAt,foes],area,part) {
    const {species,boss,first}=REGIONS[area];
    const index=first+part;
    const ground=[],shelves=[],bells=[],springs=[],chests=[],enemies=[],hazards=[],markers=[];
    let x=0,camp=0;
    for(let i=0;i<path.length;i++) {
      const [w,y,gap,ledges,spring]=land[path[i]];
      ground.push([x,y,w]);
      const local=ledges.map(([dx,h,len])=>[x+dx,y-h,len]);
      shelves.push(...local);
      if(spring) springs.push(x+spring);
      const high=local.reduce((a,b)=>a[1]<b[1]?a:b);
      if(bellsAt.includes(i.toString(16))) bells.push([high[0]+high[2]/2,high[1]-60]);
      else if(i%3===1 || i===path.length-1) chests.push([high[0]+high[2]/2,high[1]]);
      if(i===Math.floor(path.length/2)) camp=x+91;
      const kind=species[Number(foes[i])%species.length];
      enemies.push([kind,Math.round(x+w*(i===0 ? .71 : .57))]);
      if(i && w>800) enemies.push([species[Number(kind===species[0])],x+w-99]);
      if(i%3===2) enemies.push([species[(area+i)%species.length],high[0]+high[2]/2,high[1]]);
      if(i && i%2===1 && ['heat','snow','vent','eclipse','clock'].includes(mode)) hazards.push(x+w*.38);
      markers.push([x+w*.5,y]);
      x+=w+gap;
    }
    ground.push([x,584,1630]);
    const finish=part===4 ? {boss} :
      {finish:[[species[0],580],[species[1],772],[species[1],1085],[species[0],938]]};
    const deck=[['swift','guard','thunder'],['luck','ember','frost'],['guard','frost','swift'],
      ['thunder','guard','ember'],['frost','swift','luck'],['thunder','luck','guard']];
    return {name,area,line,ground,shelves,bells,chests,springs,camp,charms:deck[index%6],enemies,
      hazards,markers,mode,...finish};
  }
  // Keep stable references to the original six routes and the subsequent 18 islands for old saves.
  const originals=STAGES.splice(0);
  originals.push(...plans.map((plan,i)=>makeStage(plan,3+Math.floor(i/3),i%3*2)));
  const oldNotes=notes.splice(0),legacyStages=[];
  let next=0;
  for(const {area,first,count} of REGIONS) {
    for(let part=0;part<count;part++) {
      if(part===0 || part===4 || part===2 && area>=3) {
        const i=legacyStages.length;
        legacyStages.push(first+part);
        STAGES.push(originals[i]);
        notes.push(oldNotes[i]);
      } else {
        const plan=sideRoutes[next++];
        STAGES.push(makeStage(plan,area,part));
        notes.push(plan[6]);
      }
    }
  }
  for(const [index,stage] of STAGES.entries()) {
    const region=REGIONS[stage.area], part=index-region.first;
    stage.minLevel=region.level;
    stage.part=part;
    stage.kind=stage.boss?'首领':({beacon:'风羽',rescue:'救援',relay:'接力',siege:'据点',gust:'风柱',
      tide:'潮汐',ice:'冰道',snow:'风雪',vent:'喷发',heat:'熔炉',clock:'机关',float:'浮空',
      storm:'雷暴',eclipse:'星门'})[stage.mode] || (part?'探险':'初探');
    const populate=(group,guards=false)=>group.map(([original,...at],i)=>{
      const local=region.species;
      const kind=local.includes(original) ? original : local[1];
      const grown=part>0 && (guards ? i===0 || part>=2 && i===2 :
        part===4 ? i%3!==1 : part===3 ? i%2===1 : i%(part===1?5:3)===1);
      return [grown ? MONSTERS[kind].adult : kind,...at];
    });
    stage.enemies=populate(stage.enemies);
    if(stage.finish) stage.finish=populate(stage.finish,true);
  }
  Object.assign(I,{TECH,REGIONS,ISLES,chapterCode,notes,legacyStages,GIANTS});
})();
