# 《风铃岛》村庄背景图与原始提示词

当前游戏共使用 **5 张街道外景、3 张独立路面、8 张房屋室内背景**。下文列出实际使用的素材、容器规格、互动坐标及可直接复制的英文原文。提示词来自项目里的 [外景生成记录](ISLANDS.md) 和 [室内及路面生成记录](CHARACTERS.md)，原图由内置 imagegen 生成。尺寸以现有 WebP 实测为准，文档未记录随机种子、采样步数或引导强度。

## 交付规格

| 类别 | 现有文件尺寸 | 比例 | 格式 | 游戏中的绘制范围 |
| --- | --- | --- | --- | --- |
| 街道外景 | 2061 × 763 px | 约 2.70∶1 | 不透明 WebP | 取图上方至路缘，拉到 2160 × 538 的世界区域 |
| 独立路面 | 2172 × 724 px | 3∶1 | 不透明 WebP | 取原图 y=26 至 616 的全宽区域，拉到 2160 × 440，紧接外景底部 |
| 房屋室内 | 1672 × 941 px | 约 16∶9 | 不透明 WebP | 整图缩放到 1280 × 720 |

游戏自己叠加人物、宠物、传送门、门牌、货架交互、任务图标和粒子。生成图请保留干净的行走区，不要把这些交互元素绘入背景。架子、柜台、房门、宠物空窝等场景设施属于背景画。画面设计可以重做，直接替换时请保持导出文件名、像素尺寸和下面的互动落点。可以先生成同比例高分辨率原图，再裁切导出。

## 五张街道外景

正面、微俯视，房屋并排，门槛落在同一条水平路缘附近。原提示词要求底部约 23% 是连续、留空的路面。当前游戏会在下表注明的源图高度切开，并另接路面图。门不用把手或门牌精确对准单个像素，门洞中心尽量靠近表中的横坐标即可。

| 街区 | 外景图 | 路缘裁切高度（源图 y） | 接续路面 | 入口横坐标（世界坐标，括号内是原图像素） |
| --- | --- | ---: | --- | --- |
| 风铃广场 | [plaza.webp](plaza.webp) | 603 | [cobbles.webp](cobbles.webp) | 邮局 x=370（原图约 353） |
| 蜂蜜集市 | [bazaar.webp](bazaar.webp) | 603 | [cobbles.webp](cobbles.webp) | 超市 x=448（约 427），铁匠铺 x=1541（约 1470） |
| 花眠庭院 | [orchard.webp](orchard.webp) | 578 | [cobbles.webp](cobbles.webp) | 兔耳小屋 x=564（约 538），温室 x=1760（约 1679） |
| 落帆码头 | [pier.webp](pier.webp) | 603 | [boardwalk.webp](boardwalk.webp) | 食堂 x=1845（约 1760） |
| 月轮星院 | [academy.webp](academy.webp) | 585 | [moonlane.webp](moonlane.webp) | 书馆 x=455（约 434），观星台 x=1866（约 1780） |

`garden.webp` 和 `spire.webp` 是早期方案。当前花眠庭院和月轮星院分别使用 `orchard.webp` 和 `academy.webp`。实际映射见 [街区定义](../src/quests.js:4)，裁切和拼接见 [绘制逻辑](../src/town.js:226)。

### 风铃广场 · plaza.webp

[plaza.webp](plaza.webp) · 首张原创外景，记录未列参考图

```text
Use case: stylized-concept. Production painted background for a delightful polished side scrolling 2D fantasy action RPG. Super wide panoramic landscape about 2.7:1. A LEVEL STREET SIDE ELEVATION as in a theater stage for a horizontal walking character, slightly looking down. Beautiful intricate Korean web RPG cel-shaded hand illustration, whimsical chibi proportions, saturated sunlit jewel colors, soft vaporous bright clouds, strong clean line details, painterly dappled sunlight, clear silhouettes. Place FACADES directly facing the camera left to right in a row at middle depth. Eye level. The BOTTOM 23 percent of the entire canvas is a perfectly LEVEL continuous empty horizontal sunlit pedestrian lane of tiny honey warm stone setts from left to right in the foreground where small game characters will walk. Doors meet the lane at 77% of image height. Keep all scenery and all props above the lane. Buildings around 48 percent of full image height, several clustered facades. Distant sky and hills seen above between roofs. NO central perspective road receding into distance, no vanishing point, no stairs in the walkable foreground. No humans, animals, characters, words, letters or other text, no interface or branding, no borders. Full bleed. This is the sunny town green of Windchime Isle. In the center an iconic chubby ivory stone clock tower town hall with a teal conical roof, round golden clock face with simple golden ticks, hanging wind bells, honey double doors, rose vines. On the left, a magnificent gnarled oak with a tiny cozy red-tiled post office treehouse, red mailbox, colorful bunting and a little public wooden announcement board. On the right a turquoise fountain decorated with a carved winged bell and a round tiled blue house with a telescope. Window boxes of geraniums, grassy rocks, spring flowerbeds. Sky bridges far away between green peaks, a big white windmill. Spirited, peaceful morning aquamarine sky, sunlight.
```

### 蜂蜜集市 · bazaar.webp

[bazaar.webp](bazaar.webp) · 原参考图 [plaza.webp](plaza.webp)

```text
Use the supplied town square art as the continuity reference for color, empty street, the exact same viewpoint and proportions, aspect ratio 2.7:1. Draw a DIFFERENT street in the same town. Change the buildings and backdrop. No characters or creatures anywhere. Replace the town hall with the row of unique charming small shops. Left quarter is a very whimsical potion shop with a roof in the shape of a round purple potion bottle with cork, burgundy canvas awning and a little hanging flask symbol. Center a cozy sailcloth fruit stall full of vegetables and fruit crates. At right a low open blacksmith workshop with a distinctive red hot forge, anvil and crossed swords sign. Far right a bakery with a thatch roof and baskets of bread. The distant hills behind the houses have poplars and a distant stone bridge. Keep the entire foreground cobbled lane along the bottom, level and unobstructed, unoccupied. No signs with letters, no words. No people anywhere, empty street, no merchant. 2D horizontal chibi game hand painted background.
```

### 花眠庭院 · orchard.webp

[orchard.webp](orchard.webp) · 原参考图 [plaza.webp](plaza.webp)

```text
Continuity reference for the town in our 2D platformer RPG. SAME horizontal framing and street elevation, level paving, building scale, style and image proportions 2.7:1. Create a new district in this same floating town. A flat side scrolling street with pastel pink spring festival in bloom. Replace ALL the buildings from plaza with a pet rescue cottage shaped like a round white rabbit head with long ears, rose roof, little paw sign and carrot patch on left. Sunlit domed glass botanical greenhouse with beautiful copper frame festooned in white flowering vines and hanging bunches of dried herbs on right. Central flower garden and charming gate in a low white picket fence. Large pink cherry blossom trees framing both edges, distant green hills and castle in the sun. A swing on a tree. The lower 23% is a perfectly straight, flat horizontal pedestrian street of warm sunlit level cobbles, empty of objects and flowers, spanning left to right. No words, text, characters, people or animals.
```

### 落帆码头 · pier.webp

[pier.webp](pier.webp) · 原参考图 [plaza.webp](plaza.webp)

```text
This image is the continuity reference for the town square in our 2D game. Create another location in this same chibi RPG, same proportions and level sidewalk, same illustration style. Draw the fishing harbor of the same little floating fantasy town, 2.7:1 aspect ratio, afternoon golden hour. All buildings front-facing on a horizontal line. Remove the town hall clock tower, fountain and tree. On left quarter a fisherman's adorable turquoise and cream striped fish stall with sign in the shape of an orange fish, buckets of fish and small lobster pots. In the center a large open view over the turquoise sea at sunset beyond the short wooden dock fence, a small ivory sailboat and a distant little red and white striped lighthouse on a tiny island of rock, colorful whimsical flying islands with waterfalls in the sky catching warm orange light. To the right a big vermilion roof timber frame ship-shaped inn with golden anchor symbol on the roof, little shuttered windows, warm lanterns, fishing nets. The full bottom 23% foreground sidewalk is made of perfectly horizontal unobstructed wooden dock planks, from edge to edge. No characters anywhere. No written words, no text or labels. Horizontal 2D anime RPG game background, cheerful and tranquil and sweet.
```

### 月轮星院 · academy.webp

[academy.webp](academy.webp) · 原参考图 [plaza.webp](plaza.webp)

```text
Use the town square art as the style and composition reference for the town in our 2D platformer. Create a new district with DIFFERENT buildings in the same exact hand illustrated chibi style, 2.7:1 aspect ratio, horizontal side scrolling street. This is a very dreamy blue night time scene under the stars, a school of stargazing, magic books and gentle learning. Viewpoint perfectly frontal level. On the left a whimsical gorgeous ivy-clad academy building with indigo tiled conical dormer roofs and a library book symbol hanging outside. On the right a whimsical observatory with a large brass and blue dome and a giant telescope at an angle. Middle of image opens to a view of a sculpted gold celestial globe and a low balustrade overlooking a sea of luminous clouds under a deep violet sky full of twinkling stars, crescent moon, distant mountain peaks, tiny shooting stars. Warm lighting shines from homey windows and suspended lanterns. Wisteria and purple flowerbeds, bright teal ivy foliage. The lower 23% is a perfectly straight level unobstructed featureless horizontal pedestrian street of blue moonlit cobbles. No letters or words, no humans or characters or creatures anywhere.
```

## 三张独立路面

独立路面从边到边铺满，视线微微向下。让材质的大小、明暗和透视与外景路缘对应。画面中只保留连续地面及其投影，避免栏杆、海面、台阶、前景花盆和强烈的纵深透视。路面纹理尽量安静，避免压住人物轮廓。

| 路面 | 素材 | 使用区域 |
| --- | --- | --- |
| 日间石板路 | [cobbles.webp](cobbles.webp) | 风铃广场、蜂蜜集市、花眠庭院 |
| 港口木栈道 | [boardwalk.webp](boardwalk.webp) | 落帆码头 |
| 蓝色月光石板路 | [moonlane.webp](moonlane.webp) | 月轮星院 |

### 日间石板路 · cobbles.webp

[cobbles.webp](cobbles.webp) · 原参考图 [plaza.webp](plaza.webp)

```text
Use case: style-transfer
Asset type: large painted ground plane texture for our fantasy village game. Aspect ratio 3:1 ultra wide panorama.
Use only the very bottom foreground pavement of the supplied image as art direction. Enlarge and extend this street ground surface to cover the ENTIRE image from corner to corner. We need just an uninterrupted sheet of ground for the player to walk across, hand-painted in warm and bright stylized anime fantasy RPG style. NO buildings, no shop, no sky, no horizon, no vertical surfaces or stairs, no plants, rocks, objects, or characters, no UI, no letters. The image must be perfectly full bleed solid flooring. Elevated view looking down on a perfectly flat, broad street. Horizontal lines completely parallel to frame. Gentle foreshortening, small surface details. Ground gently darker on the sides. 
The sunlit golden peach cobblestone street of this picture, small rounded worn rectangular stones, many subtly varying warm ivory, terracotta and cream colors, fine neat sandy seams, tidy offset horizontal rows. About 70 little stones across the width, 38 rows deep. Adorable scattered highlights and dappled leafy shadows are cast by unseen trees on the left and right sides, the center is open and sunny. Rich detailed smooth hand painting, absolutely no grass or curbs.
Elegant and high detail but understated and evenly lit enough for character readability. Seamless uninterrupted ground across the full width.
```

### 港口木栈道 · boardwalk.webp

[boardwalk.webp](boardwalk.webp) · 原参考图 [pier.webp](pier.webp)

```text
Use case: style-transfer
Asset type: large painted ground plane texture for our fantasy village game. Aspect ratio 3:1 ultra wide panorama.
Use only the very bottom foreground pavement of the supplied image as art direction. Enlarge and extend this street ground surface to cover the ENTIRE image from corner to corner. We need just an uninterrupted sheet of ground for the player to walk across, hand-painted in warm and bright stylized anime fantasy RPG style. NO buildings, no shop, no sky, no horizon, no vertical surfaces or stairs, no plants, rocks, objects, or characters, no UI, no letters. The image must be perfectly full bleed solid flooring. Elevated view looking down on a perfectly flat, broad street. Horizontal lines completely parallel to frame. Gentle foreshortening, small surface details. Ground gently darker on the sides. 
The ground in the very front of the reference image is a rustic amber pier. Only the floorboards. Horizontal golden chestnut wood planks and glowing late sunset diagonal bands of honey light. 24 fine rows of long planks with a few pairs of nails in perspective like the reference. Delicate wood grain, subtle wear, warm orange reflections. No railing or sea.
Elegant and high detail but understated and evenly lit enough for character readability. Seamless uninterrupted ground across the full width.
```

### 蓝色月光石板路 · moonlane.webp

[moonlane.webp](moonlane.webp) · 原参考图 [academy.webp](academy.webp)

```text
Use case: style-transfer
Asset type: large painted ground plane texture for our fantasy village game. Aspect ratio 3:1 ultra wide panorama.
Use only the very bottom foreground pavement of the supplied image as art direction. Enlarge and extend this street ground surface to cover the ENTIRE image from corner to corner. We need just an uninterrupted sheet of ground for the player to walk across, hand-painted in warm and bright stylized anime fantasy RPG style. NO buildings, no shop, no sky, no horizon, no vertical surfaces or stairs, no plants, rocks, objects, or characters, no UI, no letters. The image must be perfectly full bleed solid flooring. Elevated view looking down on a perfectly flat, broad street. Horizontal lines completely parallel to frame. Gentle foreshortening, small surface details. Ground gently darker on the sides. 
The very bottom of this reference contains a quiet street at night. Small blue cobbles in the starry moonlight. Delicate indigo shades with violet shadows of unseen branches at the far corners, lightly speckled powder-blue highlights in the center. 70 stones across and about 38 rows deep, neat little rounded rectangular blue slate cobblestones in staggered horizontal rows across the whole image. No foreign objects.
Elegant and high detail but understated and evenly lit enough for character readability. Seamless uninterrupted ground across the full width.
```

## 八张房屋室内背景

原提示词让背景墙约占画面上方 55%，下方约 45% 是从左到右连续留空的地板。镜头正对后墙、轻微俯视。大型家具和货架尽量排在后墙，地板细节比墙面安静。**下表坐标均以游戏内部的 1280 × 720 为准**，输入给生成工具前可转换为相对位置，或者先在草图上打点。

| 房屋 | 素材 | 可行走区上沿 y | 店主落脚点 (x, y) | 交互设施中心 x |
| --- | --- | ---: | --- | --- |
| 风铃邮局 | [postoffice.webp](postoffice.webp) | 428 | (708, 446) | 邮路 x=112，居民名册 x=1122 |
| 蜂蜜超市 | [mart.webp](mart.webp) | 428 | (630, 446) | 药剂 x=236，食物 x=953，捕捉 x=1168 |
| 铜锤铁匠铺 | [smithy.webp](smithy.webp) | 430 | (467, 448) | 锻造 x=286，强化 x=1107 |
| 兔耳小屋 | [nursery.webp](nursery.webp) | 453 | (450, 471) | 伙伴图鉴 x=1107，后门 x=640 |
| 花眠温室 | [greenhouse.webp](greenhouse.webp) | 418 | (519, 436) | 调制 x=746 |
| 海风食堂 | [tavern.webp](tavern.webp) | 431 | (524, 449) | 料理 x=147，食物 x=938 |
| 月光书馆 | [library.webp](library.webp) | 416 | (817, 434) | 岛屿收藏 x=326，冒险手册 x=1068 |
| 月轮观星台 | [observatory.webp](observatory.webp) | 445 | (810, 463) | 星海裂隙 x=1017 |

- 室内常规出口标记位于 (640, 618)，地面需要留空。角色行走的下限位于 y=624。
- 兔耳小屋还在 (640, 453) 叠加后门交互。宠物会绘在空窝上，窝底锚点依次为 (130, 412)、(297, 398)、(972, 397)、(1190, 436)。生成图里请留空窝。
- 如果你希望重排柜台、门洞或宠物窝，可以在新图上标出位置，再同步调整 [游戏中的房屋配置](../src/town.js:14)。

### 风铃邮局 · postoffice.webp

[postoffice.webp](postoffice.webp) · 原参考图 [plaza.webp](plaza.webp)

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside the village treehouse post office. A heartwarming whimsical red and turquoise postal theme. Polished wooden wall of neat tiny mail pigeonholes with sealed cream envelopes tucked inside. Low countertop at center with folded parcels and stamps, arched windows with red awnings and flower boxes, brass bells and little wall clock, large circular envelope motif. A glowing red post box on one side, a cork board of illustrated map fragments on the other. Honey wooden floorboards with a single simple small painted envelope pattern in the center.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### 蜂蜜超市 · mart.webp

[mart.webp](mart.webp) · 原参考图 [bazaar.webp](bazaar.webp)

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Interior of a bustling-looking cozy medieval village supermarket in a purple potion shop. Back wall divided into three distinct shopping stalls. At left shelves full of distinct big luminous round glass potions, ruby red, blue and orange. At center checkout counter of honey wood with a brass balance and a small brass bell, beams and an amber round arched window above. At right shelves with baskets, loaves of bread, apples, and small catching nets for collecting island pets. Mint green and cream scalloped awnings, sunny vining plants, lively red accents, sunlit golden wooden floorboards.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### 铜锤铁匠铺 · smithy.webp

[smithy.webp](smithy.webp) · 原参考图 [bazaar.webp](bazaar.webp)

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside a volcanic red tile blacksmith workshop. Rustic timber trusses, stone forge with a roaring orange-hot fire set near middle of back wall, giant black anvil at the left and bright crystal ore bins at far left. Gleaming bright silver swords and shields displayed along right wall. Copper pipes, blue window light in contrast to bright fire and lanterns. Broad, empty warm stone tiled workshop floor.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### 兔耳小屋 · nursery.webp

[nursery.webp](nursery.webp) · 原参考图 [orchard.webp](orchard.webp)

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Cozy fantasy pet adoption lodge inside the pink bunny-shaped house. Round architecture, arched wood beams, lush daylight, pastel cream, coral, pink and mint palette. Alcoves full of small unoccupied pet beds, carrot and bunny motifs and decorative paw prints, little heart bunting garlands, woven baskets of food and straw, round wall window showing sailing clouds and cherry blossoms, a pet climbing frame along far right back wall. Warm open light wood floor.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### 花眠温室 · greenhouse.webp

[greenhouse.webp](greenhouse.webp) · 原参考图 [orchard.webp](orchard.webp)

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside a glass-domed botanical herb garden and alchemy conservatory. Arched gold filigree beams supporting glass wall, clear bright blue sky and blossoms beyond the glass. Plants, unusual medicinal herbs grouped by color, hanging bell flowers, a small waterfall nestled within greenery, herbs drying over an alchemy station of copper pots and jars at the back. Broad sunny cream and pale mint tiled floor.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### 海风食堂 · tavern.webp

[tavern.webp](tavern.webp) · 原参考图 [pier.webp](pier.webp)

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside a friendly seaside fish restaurant with a panoramic view of glowing sunset through its large windows. Old sailing ship wood and blue touches, nautical decor, hanging fish and cooking pans, brass instruments, ship wheel, nautical ropes. Glowing stove at left, a serving bar with sea bream and steaming soups. Wide clear polished oak planked floor, with glints of sunset on it.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### 月光书馆 · library.webp

[library.webp](library.webp) · 原参考图 [academy.webp](academy.webp)

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside a gorgeous fantasy library filled with tall, richly carved wooden bookshelves, a rolling ladder, scrolls, and warm reading lights. Blue drapery, golden stars and glowing candles. A tall stained glass window with a bright moon behind it at center. A few fluttering spellbooks in midair near the shelves. Wide bare polished walnut floor with one flat, dark teal woven rug and gold border at center.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### 月轮观星台 · observatory.webp

[observatory.webp](observatory.webp) · 原参考图 [academy.webp](academy.webp)

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside the village hilltop observatory. A spectacular panoramic arched opening over the starry sky and violet mountains beyond, ornate crescent moon, swirling milky way, richly detailed giant brass telescope to the right, mechanical astrolabe on a pedestal left, beautiful hanging golden planet mobile at the top, star maps, magical amethysts and blue and amber starlight. Wide clear glossy midnight-blue tiled floor patterned with fine gold concentric celestial rings.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

## 交给其他生成工具时

可以在原提示词里替换关于画风、饱和度、装饰密度和光影的描述。建议先用一张新的风铃广场定画风，再用它作其余外景的风格参考。内景参考对应的新外景，路面参考新外景靠下的地面。下面这段是可选的新画风描述，与上面的原始提示词分开使用。

```text
Hand-painted fantasy environment with a clear hierarchy of shapes. Give each scene one architectural focal point and a restrained, location-specific palette. Use layered warm and cool lighting, broad quiet surfaces, and material detail clustered around doors, windows and counters. Keep the foreground floor calm and readable at gameplay scale.
```
