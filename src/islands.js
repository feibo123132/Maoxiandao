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
  const CHAPTERS=['风铃初响','潮汐与雪','不眠熔炉','星海归途'];
  const chapterCode=i=>i<6? (Math.floor(i/2)+1)+'–'+(i%2+1) : (Math.floor((i-6)/3)+4)+'–'+(i%3+1);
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
  const regions=[
    ['crab','bee','shroom','knight','shell'],
    ['cub','knight','shroom','crab','bear'],
    ['newt','pig','cub','bee','golem'],
    ['drone','knight','newt','shroom','owl'],
    ['tanuki','sprout','bee','drone','panda'],
    ['wisp','tanuki','knight','drone','void']
  ];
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
    ['极光冰巢','snow','暴雪会落在红圈里，留意白熊的巨掌。','abnlcimgeodh','259','030210020310'],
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
    ['最后的归途','eclipse','踏过最后的星桥。蚀星骑士会在半血后唤醒星门。','abknhoefigcdjmlh','26b','0210303210102300']
  ];

  function makeStage([name,mode,line,path,bellsAt,foes],index) {
    const region=Math.floor(index/3), area=3+region, species=regions[region];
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
      const kind=species[Number(foes[i])];
      enemies.push([kind,Math.round(x+w*(i===0 ? .71 : .57))]);
      if(i && w>800) enemies.push([species[1+(region+i)%3],x+w-99]);
      if(i%3===2) enemies.push([species[region%2?0:2],high[0]+high[2]/2,high[1]]);
      if(i && i%2===1 && ['heat','snow','vent','eclipse','clock'].includes(mode)) hazards.push(x+w*.38);
      markers.push([x+w*.5,y]);
      x+=w+gap;
    }
    ground.push([x,584,1630]);
    const finish=index%3===2 ? {boss:species[4]} :
      {finish:[[species[0],580],[species[1],772],[species[2],1085],[species[0],938]]};
    const deck=[['swift','guard','thunder'],['luck','ember','frost'],['guard','frost','swift'],
      ['thunder','guard','ember'],['frost','swift','luck'],['thunder','luck','guard']];
    return {name,area,line,ground,shelves,bells,chests,springs,camp,charms:deck[index%6],enemies,
      hazards,markers,mode,...finish};
  }
  STAGES.push(...plans.map(makeStage));
  Object.assign(I,{TECH,CHAPTERS,ISLES,chapterCode,notes});
})();
