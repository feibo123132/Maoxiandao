# 风铃岛 · 角色与村庄美术记录

角色和村庄素材由内置 imagegen 生成，使用项目内的原创设定和已有图集作为参考。文件名链接指向当前目录下实际打包的 WebP。下面逐项保留最终使用的生成提示和输入顺序。

独立头像只用于界面，在战斗中会眨眼，并随受击和出招切换表情。街道、室内和战斗中的每个动作都以完整人物绘制。新手使用练习装，普通武器使用新手混搭图集。进阶外观按较高品质的武器或护甲选择，传奇武器与传奇护甲同时穿戴时启用传奇整套。旧图集中带 `-alt` 的混搭图集保留第一张参考图的服装，采用第二张参考图的武器。指定部位仍有装备配色。

[图集坐标](../src/art.js) · [逐帧定位](../src/attire.js) · [角色绘制](../src/wardrobe.js) · [实机换装检查](../tests/wardrobe.cjs)

## 头像与装备栏图标

### [expressions.webp](expressions.webp)

使用 [heroes.webp](heroes.webp)、[duo.webp](duo.webp) 作为参考。透明背景。

```text
Use case: identity-preserve
Asset type: transparent modular head sprites for our original chibi action RPG, composited onto animated bodies by the game. Use the four original player identities from the two attached design sheets, no other character.
Primary request: a precise square atlas of 16 isolated illustrated character head icons. EXACTLY four aligned columns and four aligned rows at even spacing with clear gutters, all the same size, all turned THREE QUARTERS TOWARD THE RIGHT EDGE OF THE IMAGE (nose points to viewer's right, more hair and one ear visible on the left). Draw the head alone, hair & face from crown to chin with NOTHING below chin. Hairstyles have compact silhouettes. No neck, no shoulders, no collar, absolutely no torso, scarves, hands, weapons, borders, frames or effects. Transparent background. No shadow. All outlines complete with generous clear margin. No texts.
Columns repeat identically each row, in this order:
1. teal-eyed boy tousled chestnut brown hair, no goggles or hat
2. violet-eyed elf girl with pointed ear, violet hair tied high, small purple ponytail trailing left, simple lavender ribbon
3. turquoise-eyed girl with dark teal bob and small braid at side, plain little navy blue floppy witch hat
4. amber-eyed martial artist boy with spiky black hair, simple red headband.
ROW 1: relaxed small confident smile and bright open eyes. ROW 2: fierce determined open-mouthed attacking expression, energetic eyebrows. ROW 3: squeezed shut eyes and a small hurt grimace. ROW 4: just like first row, soft relaxed smile with closed eyes for blinking.
Style: polished hand drawn colorful fantasy JRPG chibi sprites, oversized glossy jewel anime eyes, neat dark brown outer ink lines, warm reflected light, crisp shapes, expressive, high contrast cel shading with luminous highlights as references. No background whatsoever. Preserve column identities!
```

### [arsenal.webp](arsenal.webp)

从文字描述生成。透明背景。

```text
Use case: stylized-concept
Asset type: transparent modular equipment sprite atlas for a colorful chibi fantasy JRPG.
Design an EXACT 4-column 6-row grid of 24 individual RPG weapon sprites. Portrait canvas 2:3. Transparent background. Absolutely no boxes, borders, gridlines, text, labels, numbers, effects, hands, characters, or shadows. Keep each weapon fully visible, centered in its own equally-sized grid cell, no overlap at all. Same scale all rows, 12% clear gutters. Highly polished and crisp with dark warm brown outline, hand-painted cel shaded anime icons, jewel-like highlights, thick chunky silhouettes readable at 48 px, cozy vibrant fantasy mobile RPG. All blades and staves vertical straight up, straight on side view.
Column 1: single short sword pointing straight up, blade, crossguard, hilt below guard, pommel at bottom.
Column 2: single tall strung bow vertical, profile curvature ')' with straight taut bowstring on LEFT, grip centered at RIGHT, no arrows.
Column 3: single magical rod upright, tip on top, stick down.
Column 4: one closed-fist combat glove seen from side, punching horizontally to the RIGHT, wrist on left, knuckles right.
Rows should show dramatic progression in shape and quality. Row 1: extremely simple wooden practice shortsword, simple bent branch bow, a crooked shepherd's walking stick, plain wrapped cloth fist. Row 2: plain grey steel and dark leather with no gems. Row 3: elegant green forest hunter weapons, leaf motifs, brass and jade. Row 4: blue crystal ice weapons, silver and sapphire blades and wings. Row 5: amethyst moon violet weapons with crescent motifs, curved gold florid details. Row 6: legendary gold sun weapons with fiery red jewels and ivory wing flourishes, heroic and larger. All 6 rows have exactly 4 items, columns remain in same positions. No pairs. The shafts of all staffs are straight. Transparent image.
```

### [raiment.webp](raiment.webp)

从文字描述生成。透明背景。

```text
Use case: stylized-concept
Asset type: isolated paper doll clothing body graphics for chibi characters in a side-on JRPG. A transparent 2:3 portrait sheet. Precisely 4 columns by 6 rows, 24 chibi tunic sprites with consistent short broad proportions. Every single item fully visible, centered with a clean gap on all sides, each one in its own equally-sized invisible square cell. No text, absolutely no borders or grid. No background, no shadow.
Each cell shows ONE short vest belted over a shirt with an integrated short flared peplum or short skirt hem ending just below the belt. No long coats. No arms, NO people, no mannequin, no legs, no heads, no hands, no boots, no accessories beside it. Compact and chunky. Three-quarter view facing RIGHT as if being worn by a standing chibi adventurer with a giant head. A round collar at the top and tiny cap sleeves. Dark sepia ink outline, saturated hand-painted anime cel shading with bright highlights, high-quality sweet fantasy RPG item art. Designed to read well at 42 px.
Class-specific columns, same in each row. First column masculine boy swordsman vest, small neckerchief and belt. Second column feminine elf archer short dress, small shoulder wrap. Third column feminine wizard short tunic with flared skirt hem. Fourth column boy martial artist sleeveless wrapped gi with sash. 
From top to bottom, each row is a worn quality tier, different silhouette, material and color. 1st row simple cheap cream linen novice garments with dark brown belt and tiny class accents in teal / lilac / navy / red, plain edges, no ornament. 2nd row plain russet leather apprentice armor. 3rd row elegant forest-green and ivory leaf trim. 4th row blue sapphire and silver shiny armor. 5th row luxurious violet velvet, amethyst and gold celestial details. 6th row magnificent red, ivory and gold legendary sun-themed royal armor, angel wing shoulders, gold studs. Exactly six rows. Equally spaced, no clipping, no glow outside of outfits. Transparent.
```

### [outfitter.webp](outfitter.webp)

从文字描述生成。透明背景。

```text
Use case: stylized-concept
Transparent sprite sheet of RPG gear for the animated chibi character. 24 ISOLATED cutouts on a COMPLETELY TRANSPARENT BACKGROUND, transparent negative space around each item, no shading or background whatsoever. Portrait 2:3, six aligned rows and four aligned columns, large even gutters. 4 x 6 grid, with no boxes, text, badges or borders. Cute polished hand drawn anime JRPG icon art with crisp dark brown stroke and punchy cel-shading, glossy highlights. Every row has the same contents, horizontally facing to the RIGHT.
Column 1 single chunky ankle boot, foot pointing to the right. No pair.
Column 2 single little clenched gloved fist in a gripping pose, viewed from the side, fingers facing viewer, thumb up.
Column 3 a single jeweled brooch charm, no chain, centrally composed.
Column 4 a flowing long scarf fabric tail fluttering horizontally from the right end towards the left, in a gentle S shape, thin attachment end on the right, broad free end on the left.
Rows use the same colors across all four items. Top to bottom, 6 rows. 1. Plain dull tan brown cloth novice boot, brown fingerless gloves, copper disk, worn orange scarf. 2. Russet leather with iron details. 3. Sage leaf green with leaf accents and brass. 4. Sapphire blue and silver winter snowflake motifs. 5. Violet with gold celestial motifs. 6. Elaborate legendary radiant heroic ivory, bright red, gold and wing motifs. Left to right every row always reads one boot / one gripping hand / one brooch / one flowing scarf. Clearly separated, transparent air around each item, no touching the edges, even spacing. No characters, no visible background, nothing else.
```

## 可进入的房屋

### [mart.webp](mart.webp)

使用 [bazaar.webp](bazaar.webp) 作为参考。不透明背景。

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Interior of a bustling-looking cozy medieval village supermarket in a purple potion shop. Back wall divided into three distinct shopping stalls. At left shelves full of distinct big luminous round glass potions, ruby red, blue and orange. At center checkout counter of honey wood with a brass balance and a small brass bell, beams and an amber round arched window above. At right shelves with baskets, loaves of bread, apples, and small catching nets for collecting island pets. Mint green and cream scalloped awnings, sunny vining plants, lively red accents, sunlit golden wooden floorboards.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### [smithy.webp](smithy.webp)

使用 [bazaar.webp](bazaar.webp) 作为参考。不透明背景。

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside a volcanic red tile blacksmith workshop. Rustic timber trusses, stone forge with a roaring orange-hot fire set near middle of back wall, giant black anvil at the left and bright crystal ore bins at far left. Gleaming bright silver swords and shields displayed along right wall. Copper pipes, blue window light in contrast to bright fire and lanterns. Broad, empty warm stone tiled workshop floor.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### [postoffice.webp](postoffice.webp)

使用 [plaza.webp](plaza.webp) 作为参考。不透明背景。

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside the village treehouse post office. A heartwarming whimsical red and turquoise postal theme. Polished wooden wall of neat tiny mail pigeonholes with sealed cream envelopes tucked inside. Low countertop at center with folded parcels and stamps, arched windows with red awnings and flower boxes, brass bells and little wall clock, large circular envelope motif. A glowing red post box on one side, a cork board of illustrated map fragments on the other. Honey wooden floorboards with a single simple small painted envelope pattern in the center.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### [nursery.webp](nursery.webp)

使用 [orchard.webp](orchard.webp) 作为参考。不透明背景。

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Cozy fantasy pet adoption lodge inside the pink bunny-shaped house. Round architecture, arched wood beams, lush daylight, pastel cream, coral, pink and mint palette. Alcoves full of small unoccupied pet beds, carrot and bunny motifs and decorative paw prints, little heart bunting garlands, woven baskets of food and straw, round wall window showing sailing clouds and cherry blossoms, a pet climbing frame along far right back wall. Warm open light wood floor.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### [greenhouse.webp](greenhouse.webp)

使用 [orchard.webp](orchard.webp) 作为参考。不透明背景。

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside a glass-domed botanical herb garden and alchemy conservatory. Arched gold filigree beams supporting glass wall, clear bright blue sky and blossoms beyond the glass. Plants, unusual medicinal herbs grouped by color, hanging bell flowers, a small waterfall nestled within greenery, herbs drying over an alchemy station of copper pots and jars at the back. Broad sunny cream and pale mint tiled floor.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### [tavern.webp](tavern.webp)

使用 [pier.webp](pier.webp) 作为参考。不透明背景。

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside a friendly seaside fish restaurant with a panoramic view of glowing sunset through its large windows. Old sailing ship wood and blue touches, nautical decor, hanging fish and cooking pans, brass instruments, ship wheel, nautical ropes. Glowing stove at left, a serving bar with sea bream and steaming soups. Wide clear polished oak planked floor, with glints of sunset on it.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### [library.webp](library.webp)

使用 [academy.webp](academy.webp) 作为参考。不透明背景。

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside a gorgeous fantasy library filled with tall, richly carved wooden bookshelves, a rolling ladder, scrolls, and warm reading lights. Blue drapery, golden stars and glowing candles. A tall stained glass window with a bright moon behind it at center. A few fluttering spellbooks in midair near the shelves. Wide bare polished walnut floor with one flat, dark teal woven rug and gold border at center.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

### [observatory.webp](observatory.webp)

使用 [academy.webp](academy.webp) 作为参考。不透明背景。

```text
Use case: stylized-concept
Asset type: one production environment background for an interactive walkable 2D fantasy village RPG interior.
Reference: the provided image shows the exterior of our game's village. Match its hand-painted colorful anime illustration quality, cheerful miniature scale, expressive forms and warm detailed sunlit finish. Change to a wide landscape 16:9 view INSIDE one specific building. Depict only the interior, whole canvas, no UI, no borders. 
Inside the village hilltop observatory. A spectacular panoramic arched opening over the starry sky and violet mountains beyond, ornate crescent moon, swirling milky way, richly detailed giant brass telescope to the right, mechanical astrolabe on a pedestal left, beautiful hanging golden planet mobile at the top, star maps, magical amethysts and blue and amber starlight. Wide clear glossy midnight-blue tiled floor patterned with fine gold concentric celestial rings.
Composition mandatory for gameplay: full width front elevation of a cutaway room, camera straight-on and slightly elevated, facing the back wall. A gently foreshortened view of the whole floor. Approximate full room width 11 times one character height. The back wall with its charming contents occupies the TOP 55% of the image. Make a very broad completely vacant walkable floor with dappled light and soft shadows over the entire BOTTOM 45% of the picture from edge to edge. All merchandise, furniture and decorations confined to the back wall in the upper 55%. No desk or objects in foreground, clear all the way to all lower corners. Keep floor detail quiet compared to wall. Visual rhythm, fairy tale charm, crisp beautiful polished fine detail. No humans, no people, no characters, no creatures, no letters, no text, no logos or labels. No signs with writing. Nothing in the lower part except flat floor.
```

## 街道路面

### [cobbles.webp](cobbles.webp)

使用 [plaza.webp](plaza.webp) 作为参考。不透明背景。

```text
Use case: style-transfer
Asset type: large painted ground plane texture for our fantasy village game. Aspect ratio 3:1 ultra wide panorama.
Use only the very bottom foreground pavement of the supplied image as art direction. Enlarge and extend this street ground surface to cover the ENTIRE image from corner to corner. We need just an uninterrupted sheet of ground for the player to walk across, hand-painted in warm and bright stylized anime fantasy RPG style. NO buildings, no shop, no sky, no horizon, no vertical surfaces or stairs, no plants, rocks, objects, or characters, no UI, no letters. The image must be perfectly full bleed solid flooring. Elevated view looking down on a perfectly flat, broad street. Horizontal lines completely parallel to frame. Gentle foreshortening, small surface details. Ground gently darker on the sides. 
The sunlit golden peach cobblestone street of this picture, small rounded worn rectangular stones, many subtly varying warm ivory, terracotta and cream colors, fine neat sandy seams, tidy offset horizontal rows. About 70 little stones across the width, 38 rows deep. Adorable scattered highlights and dappled leafy shadows are cast by unseen trees on the left and right sides, the center is open and sunny. Rich detailed smooth hand painting, absolutely no grass or curbs.
Elegant and high detail but understated and evenly lit enough for character readability. Seamless uninterrupted ground across the full width.
```

### [boardwalk.webp](boardwalk.webp)

使用 [pier.webp](pier.webp) 作为参考。不透明背景。

```text
Use case: style-transfer
Asset type: large painted ground plane texture for our fantasy village game. Aspect ratio 3:1 ultra wide panorama.
Use only the very bottom foreground pavement of the supplied image as art direction. Enlarge and extend this street ground surface to cover the ENTIRE image from corner to corner. We need just an uninterrupted sheet of ground for the player to walk across, hand-painted in warm and bright stylized anime fantasy RPG style. NO buildings, no shop, no sky, no horizon, no vertical surfaces or stairs, no plants, rocks, objects, or characters, no UI, no letters. The image must be perfectly full bleed solid flooring. Elevated view looking down on a perfectly flat, broad street. Horizontal lines completely parallel to frame. Gentle foreshortening, small surface details. Ground gently darker on the sides. 
The ground in the very front of the reference image is a rustic amber pier. Only the floorboards. Horizontal golden chestnut wood planks and glowing late sunset diagonal bands of honey light. 24 fine rows of long planks with a few pairs of nails in perspective like the reference. Delicate wood grain, subtle wear, warm orange reflections. No railing or sea.
Elegant and high detail but understated and evenly lit enough for character readability. Seamless uninterrupted ground across the full width.
```

### [moonlane.webp](moonlane.webp)

使用 [academy.webp](academy.webp) 作为参考。不透明背景。

```text
Use case: style-transfer
Asset type: large painted ground plane texture for our fantasy village game. Aspect ratio 3:1 ultra wide panorama.
Use only the very bottom foreground pavement of the supplied image as art direction. Enlarge and extend this street ground surface to cover the ENTIRE image from corner to corner. We need just an uninterrupted sheet of ground for the player to walk across, hand-painted in warm and bright stylized anime fantasy RPG style. NO buildings, no shop, no sky, no horizon, no vertical surfaces or stairs, no plants, rocks, objects, or characters, no UI, no letters. The image must be perfectly full bleed solid flooring. Elevated view looking down on a perfectly flat, broad street. Horizontal lines completely parallel to frame. Gentle foreshortening, small surface details. Ground gently darker on the sides. 
The very bottom of this reference contains a quiet street at night. Small blue cobbles in the starry moonlight. Delicate indigo shades with violet shadows of unseen branches at the far corners, lightly speckled powder-blue highlights in the center. 70 stones across and about 38 rows deep, neat little rounded rectangular blue slate cobblestones in staggered horizontal rows across the whole image. No foreign objects.
Elegant and high detail but understated and evenly lit enough for character readability. Seamless uninterrupted ground across the full width.
```

## 新手动作

### [voyager.webp](voyager.webp)

使用 [sword.webp](sword.webp) 作为参考。透明背景。

```text
Use case: identity-preserve, controlled edit of the provided self-owned RPG sprite sheet.
Please edit ONLY the costume and weapon of the supplied animation. This is NOT a design sheet or poster. Exact production 2D game sprites. Keep the character identity, face, head size, rightward direction, silhouette, gravity and anatomical connection of each of the original 16 full-body poses and their order EXACTLY. All sixteen frames of ONE character wearing the SAME beginner outfit in every cell. Trace the original face and figure contours very closely. Charming, dynamic and clean hand-drawn painterly Japanese fantasy chibi illustration, dark brown tapered linework, subtle reflected light, soft cel-shaded clothing folds, tidy vivid highlights. Every entire person MUST be a unified fluid hand-drawn figure from hair to toe. The neck disappears into a soft collar, sleeves connect to the body, warm contact shadows on cloth under the face, natural small yet expressive hands grip the weapon correctly, asymmetrical stance, slight variation of foreshortened feet. Keep visual polish and appeal of source.
The same turquoise-eyed boy swordsman with the exact same tousled chestnut hair, small smile and face of the idle pose. REMOVE the goggles. Replace the long red ornate scarf with a small simple brick-orange kerchief loosely wrapped at his neck with short flowing ends behind, responding to each movement. Give him a plain faded pine-teal open vest over cotton cream rolled sleeves with visible natural folds, small brown gloves, a single slim brown belt, dark navy knee shorts, brown simple cuffed ankle boots. His sword is an ordinary wooden training shortsword with a plain short crossguard and dark wrapped grip instead of gold and gem. Keep this same sword orientation and anatomically natural closed hand on the grip in every pose. In the all-important idle stance (first cell of second row), preserve that slight lean, relaxed lowered arms and elbow, bent back wrist and blade pointing DIAGONALLY DOWN LEFT behind the boy, chin slightly raised, 3/4 stance facing RIGHT, foreshortened boots in perspective with one foot a little forward.
CRITICAL LAYOUT: precise square 4x4 grid on actual transparent background, FOUR columns of FOUR rows totaling 16 separate full-body drawings, facing frame RIGHT, no grid lines at all. Preserve generous clear transparent gutters between all cells and at the page edges even if you must reduce figure scale by 9 percent to fit. Absolutely NO cropping of any hair/weapon/foot. Consistent character scale. Row 1: four DISTINCT consecutive locomotion poses matching the original run and walk cycle. Row 2: (1) calm upright natural idle standing, weight on one foot with other a bit ahead, open eyes and gentle smile, (2) low crouch, (3) jumping forward, (4) falling. Row 3: overhead windup, forward downslash, straight forward thrust, crouched sword sweep. Row 4: horizontal forward dash, knocked slightly backwards with eyes shut, special skill pose, victory pose. Strictly one pose per cell. NO effects or floor or cast shadows or graphic design or text/numbers. Fully transparent background.
```

### [forester.webp](forester.webp)

使用 [archer.webp](archer.webp) 作为参考。透明背景。

```text
Use case: identity-preserve, controlled edit of the provided self-owned RPG sprite sheet.
Please edit ONLY the costume and weapon of the supplied animation. This is NOT a design sheet or poster. Exact production 2D game sprites. Keep the character identity, face, head size, rightward direction, silhouette, gravity and anatomical connection of each of the original 16 full-body poses and their order EXACTLY. All sixteen frames of ONE character wearing the SAME beginner outfit in every cell. Trace the original face and figure contours very closely. Charming, dynamic and clean hand-drawn painterly Japanese fantasy chibi illustration, dark brown tapered linework, subtle reflected light, soft cel-shaded clothing folds, tidy vivid highlights. Every entire person MUST be a unified fluid hand-drawn figure from hair to toe. The neck disappears into a soft collar, sleeves connect to the body, warm contact shadows on cloth under the face, natural small yet expressive hands grip the weapon correctly, asymmetrical stance, slight variation of foreshortened feet. Keep visual polish and appeal of source.
The same violet-haired elf girl archer with pointed ear, expressive violet eyes, high ponytail streaming behind her. She wears a simple short cream traveling tunic with a muted moss-green hooded shoulder cape in plain fabric, tiny ochre belt, dark plum leggings and plain brown walking boots. Replace the decorative feathers in her hair by a tied plain lilac ribbon. Remove jewels and gold accents. Give her a simple curved walnut wooden bow, naturally grasped in her hand exactly as in reference, brown linen string, no gems. Her standing pose at the left of the second row should be faithfully preserved including the weight shift in the hips, open eyes and relaxed arms and how her bow is held at her side.
CRITICAL LAYOUT: precise square 4x4 grid on actual transparent background, FOUR columns of FOUR rows totaling 16 separate full-body drawings, facing frame RIGHT, no grid lines at all. Preserve generous clear transparent gutters between all cells and at the page edges even if you must reduce figure scale by 9 percent to fit. Absolutely NO cropping of any hair/weapon/foot. Consistent character scale. Row 1: four DISTINCT consecutive locomotion poses matching the original run and walk cycle. Row 2: (1) calm upright natural idle standing, weight on one foot with other a bit ahead, open eyes and gentle smile, (2) low crouch, (3) jumping forward, (4) falling. Row 3: readying bow, nocking arrow, drawing arrow back, releasing arrow. Row 4: horizontal forward dash, knocked slightly backwards with eyes shut, special skill pose, victory pose. Strictly one pose per cell. NO effects or floor or cast shadows or graphic design or text/numbers. Fully transparent background.
```

### [tidecaller.webp](tidecaller.webp)

使用 [mage.webp](mage.webp) 作为参考。透明背景。

```text
Use case: identity-preserve, controlled edit of the provided self-owned RPG sprite sheet.
Please edit ONLY the costume and weapon of the supplied animation. This is NOT a design sheet or poster. Exact production 2D game sprites. Keep the character identity, face, head size, rightward direction, silhouette, gravity and anatomical connection of each of the original 16 full-body poses and their order EXACTLY. All sixteen frames of ONE character wearing the SAME beginner outfit in every cell. Trace the original face and figure contours very closely. Charming, dynamic and clean hand-drawn painterly Japanese fantasy chibi illustration, dark brown tapered linework, subtle reflected light, soft cel-shaded clothing folds, tidy vivid highlights. Every entire person MUST be a unified fluid hand-drawn figure from hair to toe. The neck disappears into a soft collar, sleeves connect to the body, warm contact shadows on cloth under the face, natural small yet expressive hands grip the weapon correctly, asymmetrical stance, slight variation of foreshortened feet. Keep visual polish and appeal of source.
The same little magician girl with teal blue waves of hair, bright blue-green eyes and the SAME silhouette, including her curved hat. Simple soft plain indigo cotton witch's hat with a plain teal band and no ornament. Plain navy cropped cape, cream and sea-blue travel tunic with long airy sleeves and a simple brown belt, brown leather walking boots. A small hand-carved crooked WOODEN wand with a leaf bud, replacing the gold staff with the huge crystal. No jewels or metallic embroidery. Preserve the body lean, clothing folds, body weight and natural grip and gestures of the reference faithfully.
CRITICAL LAYOUT: precise square 4x4 grid on actual transparent background, FOUR columns of FOUR rows totaling 16 separate full-body drawings, facing frame RIGHT, no grid lines at all. Preserve generous clear transparent gutters between all cells and at the page edges even if you must reduce figure scale by 9 percent to fit. Absolutely NO cropping of any hair/weapon/foot. Consistent character scale. Row 1: four DISTINCT consecutive locomotion poses matching the original run and walk cycle. Row 2: (1) calm upright natural idle standing, weight on one foot with other a bit ahead, open eyes and gentle smile, (2) low crouch, (3) jumping forward, (4) falling. Row 3: winding up the wand, lunging wand forward, wand raised up high, crouching with wand forward. Row 4: horizontal forward dash, knocked slightly backwards with eyes shut, special skill pose, victory pose. Strictly one pose per cell. NO effects or floor or cast shadows or graphic design or text/numbers. Fully transparent background.
```

### [disciple.webp](disciple.webp)

使用 [fist.webp](fist.webp) 作为参考。透明背景。

```text
Use case: identity-preserve, controlled edit of the provided self-owned RPG sprite sheet.
Please edit ONLY the costume and weapon of the supplied animation. This is NOT a design sheet or poster. Exact production 2D game sprites. Keep the character identity, face, head size, rightward direction, silhouette, gravity and anatomical connection of each of the original 16 full-body poses and their order EXACTLY. All sixteen frames of ONE character wearing the SAME beginner outfit in every cell. Trace the original face and figure contours very closely. Charming, dynamic and clean hand-drawn painterly Japanese fantasy chibi illustration, dark brown tapered linework, subtle reflected light, soft cel-shaded clothing folds, tidy vivid highlights. Every entire person MUST be a unified fluid hand-drawn figure from hair to toe. The neck disappears into a soft collar, sleeves connect to the body, warm contact shadows on cloth under the face, natural small yet expressive hands grip the weapon correctly, asymmetrical stance, slight variation of foreshortened feet. Keep visual polish and appeal of source.
The exact same boy with black tousled hair, amber eyes and simple plain red cotton headband blowing left. His chest is dressed in a plain sleeveless muted russet Chinese martial arts top with cream cloth toggle knots and simple dark brown belt, dark baggy pants, simple brown fabric kung fu boots. Bare fingers and off-white cloth hand wraps over his knuckles and wrists, no metal fists. NO golden trim, no embroidery or gems. Preserve his body weight and natural hands in exactly the original martial arts stance.
CRITICAL LAYOUT: precise square 4x4 grid on actual transparent background, FOUR columns of FOUR rows totaling 16 separate full-body drawings, facing frame RIGHT, no grid lines at all. Preserve generous clear transparent gutters between all cells and at the page edges even if you must reduce figure scale by 9 percent to fit. Absolutely NO cropping of any hair/weapon/foot. Consistent character scale. Row 1: four DISTINCT consecutive locomotion poses matching the original run and walk cycle. Row 2: (1) calm upright natural idle standing, weight on one foot with other a bit ahead, open eyes and gentle smile, (2) low crouch, (3) jumping forward, (4) falling. Row 3: wide defensive stance, straight extended right punch, big uppercut overhead, deep crouched ground slam. Row 4: horizontal forward dash, knocked slightly backwards with eyes shut, special skill pose, victory pose. Strictly one pose per cell. NO effects or floor or cast shadows or graphic design or text/numbers. Fully transparent background.
```

## 武器与衣装混搭

### [voyager-alt.webp](voyager-alt.webp)

使用 [voyager.webp](voyager.webp)、[sword.webp](sword.webp) 作为参考。透明背景。

```text
Use case: precise edit, game sprite variation. Two references from our own game. The FIRST attached image is the absolute master to edit. Make one change ONLY to the FIRST image, the weapon in the character's hand, in ALL frames. The SECOND attached image is the reference for the held weapon ONLY. Copy only that held weapon design onto every pose in the first sheet. The new weapon is a short, straight, bright beveled silver-steel blade, compact winged gold cross guard centered on a bright sky blue gemstone, dark wrapped grip. NOT wood. It must have the IDENTICAL length, direction and grip angle as in the first image.
Keep the exact FIRST image costume, face, hair, headgear, accessories, body proportions, boots and pose, shading and drawing style in every single cell, preserve identity and do not change clothes. Fit the grip in the hand naturally and keep the fingers visible exactly as the first image. Keep those deliciously detailed hand-drawn fantasy JRPG chibi contours, graceful natural movement, contact shadows, cloth folds and the entire character as one unified drawing, from top of head to toes, at a consistent scale and in the exact same positions. In particular the first cell of row two is the calm natural standing idle pose, eyes open with the weapon relaxed at the side.
EXACT 4x4 atlas, sixteen consistent full body figures all facing RIGHT on true transparent background in the EXACT same 16 poses and same order. Row one has four different walk/run poses. Row two is standing idle, crouching, jumping and falling. Row three is the four different attack poses in reference. Row four is dash, hit stun, skill, victory. No glow, no effects, no floor, no shadow on ground or background. Each figure fully isolated with generous transparent space from neighbors, entire character including every weapon tip visible in frame and uncropped. No text. Do not include any other characters or any references or extra objects.
```

### [sword-alt.webp](sword-alt.webp)

使用 [sword.webp](sword.webp)、[voyager.webp](voyager.webp) 作为参考。透明背景。

```text
Use case: precise edit, game sprite variation. Two references from our own game. The FIRST attached image is the absolute master to edit. Make one change ONLY to the FIRST image, the weapon in the character's hand, in ALL frames. The SECOND attached image is the reference for the held weapon ONLY. Copy only that held weapon design onto every pose in the first sheet. The new weapon is a simple ordinary brown wooden training shortsword with small wooden crossguard and dark wrapped handle instead of a gold hilt or any gem.
Keep the exact FIRST image costume, face, hair, headgear, accessories, body proportions, boots and pose, shading and drawing style in every single cell, preserve identity and do not change clothes. Fit the grip in the hand naturally and keep the fingers visible exactly as the first image. Keep those deliciously detailed hand-drawn fantasy JRPG chibi contours, graceful natural movement, contact shadows, cloth folds and the entire character as one unified drawing, from top of head to toes, at a consistent scale and in the exact same positions. In particular the first cell of row two is the calm natural standing idle pose, eyes open with the weapon relaxed at the side.
EXACT 4x4 atlas, sixteen consistent full body figures all facing RIGHT on true transparent background in the EXACT same 16 poses and same order. Row one has four different walk/run poses. Row two is standing idle, crouching, jumping and falling. Row three is the four different attack poses in reference. Row four is dash, hit stun, skill, victory. No glow, no effects, no floor, no shadow on ground or background. Each figure fully isolated with generous transparent space from neighbors, entire character including every weapon tip visible in frame and uncropped. No text. Do not include any other characters or any references or extra objects.
```

### [forester-alt.webp](forester-alt.webp)

使用 [forester.webp](forester.webp)、[archer.webp](archer.webp) 作为参考。透明背景。

```text
Use case: precise edit, game sprite variation. Two references from our own game. The FIRST attached image is the absolute master to edit. Make one change ONLY to the FIRST image, the weapon in the character's hand, in ALL frames. The SECOND attached image is the reference for the held weapon ONLY. Copy only that held weapon design onto every pose in the first sheet. The new weapon is a gold gracefully curved shortbow over a little violet gemstone with wooden grip and thin brown string.
Keep the exact FIRST image costume, face, hair, headgear, accessories, body proportions, boots and pose, shading and drawing style in every single cell, preserve identity and do not change clothes. Fit the grip in the hand naturally and keep the fingers visible exactly as the first image. Keep those deliciously detailed hand-drawn fantasy JRPG chibi contours, graceful natural movement, contact shadows, cloth folds and the entire character as one unified drawing, from top of head to toes, at a consistent scale and in the exact same positions. In particular the first cell of row two is the calm natural standing idle pose, eyes open with the weapon relaxed at the side.
EXACT 4x4 atlas, sixteen consistent full body figures all facing RIGHT on true transparent background in the EXACT same 16 poses and same order. Row one has four different walk/run poses. Row two is standing idle, crouching, jumping and falling. Row three is the four different attack poses in reference. Row four is dash, hit stun, skill, victory. No glow, no effects, no floor, no shadow on ground or background. Each figure fully isolated with generous transparent space from neighbors, entire character including every weapon tip visible in frame and uncropped. No text. Do not include any other characters or any references or extra objects.
```

### [archer-alt.webp](archer-alt.webp)

使用 [archer.webp](archer.webp)、[forester.webp](forester.webp) 作为参考。透明背景。

```text
Use case: precise edit, game sprite variation. Two references from our own game. The FIRST attached image is the absolute master to edit. Make one change ONLY to the FIRST image, the weapon in the character's hand, in ALL frames. The SECOND attached image is the reference for the held weapon ONLY. Copy only that held weapon design onto every pose in the first sheet. The new weapon is a simple brown walnut wood bow with leather grip and fine bowstring in place of any gold or jewels.
Keep the exact FIRST image costume, face, hair, headgear, accessories, body proportions, boots and pose, shading and drawing style in every single cell, preserve identity and do not change clothes. Fit the grip in the hand naturally and keep the fingers visible exactly as the first image. Keep those deliciously detailed hand-drawn fantasy JRPG chibi contours, graceful natural movement, contact shadows, cloth folds and the entire character as one unified drawing, from top of head to toes, at a consistent scale and in the exact same positions. In particular the first cell of row two is the calm natural standing idle pose, eyes open with the weapon relaxed at the side.
EXACT 4x4 atlas, sixteen consistent full body figures all facing RIGHT on true transparent background in the EXACT same 16 poses and same order. Row one has four different walk/run poses. Row two is standing idle, crouching, jumping and falling. Row three is the four different attack poses in reference. Row four is dash, hit stun, skill, victory. No glow, no effects, no floor, no shadow on ground or background. Each figure fully isolated with generous transparent space from neighbors, entire character including every weapon tip visible in frame and uncropped. No text. Do not include any other characters or any references or extra objects.
```

### [tidecaller-alt.webp](tidecaller-alt.webp)

使用 [tidecaller.webp](tidecaller.webp)、[mage.webp](mage.webp) 作为参考。透明背景。

```text
Use case: precise edit, game sprite variation. Two references from our own game. The FIRST attached image is the absolute master to edit. Make one change ONLY to the FIRST image, the weapon in the character's hand, in ALL frames. The SECOND attached image is the reference for the held weapon ONLY. Copy only that held weapon design onto every pose in the first sheet. The new weapon is a short brown wand with a faceted bright blue crystal held in a small gilded crescent finial.
Keep the exact FIRST image costume, face, hair, headgear, accessories, body proportions, boots and pose, shading and drawing style in every single cell, preserve identity and do not change clothes. Fit the grip in the hand naturally and keep the fingers visible exactly as the first image. Keep those deliciously detailed hand-drawn fantasy JRPG chibi contours, graceful natural movement, contact shadows, cloth folds and the entire character as one unified drawing, from top of head to toes, at a consistent scale and in the exact same positions. In particular the first cell of row two is the calm natural standing idle pose, eyes open with the weapon relaxed at the side.
EXACT 4x4 atlas, sixteen consistent full body figures all facing RIGHT on true transparent background in the EXACT same 16 poses and same order. Row one has four different walk/run poses. Row two is standing idle, crouching, jumping and falling. Row three is the four different attack poses in reference. Row four is dash, hit stun, skill, victory. No glow, no effects, no floor, no shadow on ground or background. Each figure fully isolated with generous transparent space from neighbors, entire character including every weapon tip visible in frame and uncropped. No text. Do not include any other characters or any references or extra objects.
```

### [mage-alt.webp](mage-alt.webp)

使用 [mage.webp](mage.webp)、[tidecaller.webp](tidecaller.webp) 作为参考。透明背景。

```text
Use case: precise edit, game sprite variation. Two references from our own game. The FIRST attached image is the absolute master to edit. Make one change ONLY to the FIRST image, the weapon in the character's hand, in ALL frames. The SECOND attached image is the reference for the held weapon ONLY. Copy only that held weapon design onto every pose in the first sheet. The new weapon is a crooked little natural twig wand with a sprouting small green leaf at the tip, no gem or gold on the wand itself.
Keep the exact FIRST image costume, face, hair, headgear, accessories, body proportions, boots and pose, shading and drawing style in every single cell, preserve identity and do not change clothes. Fit the grip in the hand naturally and keep the fingers visible exactly as the first image. Keep those deliciously detailed hand-drawn fantasy JRPG chibi contours, graceful natural movement, contact shadows, cloth folds and the entire character as one unified drawing, from top of head to toes, at a consistent scale and in the exact same positions. In particular the first cell of row two is the calm natural standing idle pose, eyes open with the weapon relaxed at the side.
EXACT 4x4 atlas, sixteen consistent full body figures all facing RIGHT on true transparent background in the EXACT same 16 poses and same order. Row one has four different walk/run poses. Row two is standing idle, crouching, jumping and falling. Row three is the four different attack poses in reference. Row four is dash, hit stun, skill, victory. No glow, no effects, no floor, no shadow on ground or background. Each figure fully isolated with generous transparent space from neighbors, entire character including every weapon tip visible in frame and uncropped. No text. Do not include any other characters or any references or extra objects.
```

### [disciple-alt.webp](disciple-alt.webp)

使用 [disciple.webp](disciple.webp)、[fist.webp](fist.webp) 作为参考。透明背景。

```text
Use case: precise edit, game sprite variation. Two references from our own game. The FIRST attached image is the absolute master to edit. Make one change ONLY to the FIRST image, the weapon in the character's hand, in ALL frames. The SECOND attached image is the reference for the held weapon ONLY. Copy only that held weapon design onto every pose in the first sheet. The new weapon is a pair of bright red leather kung fu gauntlets with small golden dragon details at the cuffs.
Keep the exact FIRST image costume, face, hair, headgear, accessories, body proportions, boots and pose, shading and drawing style in every single cell, preserve identity and do not change clothes. Fit the grip in the hand naturally and keep the fingers visible exactly as the first image. Keep those deliciously detailed hand-drawn fantasy JRPG chibi contours, graceful natural movement, contact shadows, cloth folds and the entire character as one unified drawing, from top of head to toes, at a consistent scale and in the exact same positions. In particular the first cell of row two is the calm natural standing idle pose, eyes open with the weapon relaxed at the side.
EXACT 4x4 atlas, sixteen consistent full body figures all facing RIGHT on true transparent background in the EXACT same 16 poses and same order. Row one has four different walk/run poses. Row two is standing idle, crouching, jumping and falling. Row three is the four different attack poses in reference. Row four is dash, hit stun, skill, victory. No glow, no effects, no floor, no shadow on ground or background. Each figure fully isolated with generous transparent space from neighbors, entire character including every weapon tip visible in frame and uncropped. No text. Do not include any other characters or any references or extra objects.
```

### [fist-alt.webp](fist-alt.webp)

使用 [fist.webp](fist.webp)、[disciple.webp](disciple.webp) 作为参考。透明背景。

```text
Use case: precise edit, game sprite variation. Two references from our own game. The FIRST attached image is the absolute master to edit. Make one change ONLY to the FIRST image, the weapon in the character's hand, in ALL frames. The SECOND attached image is the reference for the held weapon ONLY. Copy only that held weapon design onto every pose in the first sheet. The new weapon is a pair of simple cream white linen bandages wrapped firmly around the knuckles and wrists, fingers showing, NO metal gauntlets or golden ornaments on the fists.
Keep the exact FIRST image costume, face, hair, headgear, accessories, body proportions, boots and pose, shading and drawing style in every single cell, preserve identity and do not change clothes. Fit the grip in the hand naturally and keep the fingers visible exactly as the first image. Keep those deliciously detailed hand-drawn fantasy JRPG chibi contours, graceful natural movement, contact shadows, cloth folds and the entire character as one unified drawing, from top of head to toes, at a consistent scale and in the exact same positions. In particular the first cell of row two is the calm natural standing idle pose, eyes open with the weapon relaxed at the side.
EXACT 4x4 atlas, sixteen consistent full body figures all facing RIGHT on true transparent background in the EXACT same 16 poses and same order. Row one has four different walk/run poses. Row two is standing idle, crouching, jumping and falling. Row three is the four different attack poses in reference. Row four is dash, hit stun, skill, victory. No glow, no effects, no floor, no shadow on ground or background. Each figure fully isolated with generous transparent space from neighbors, entire character including every weapon tip visible in frame and uncropped. No text. Do not include any other characters or any references or extra objects.
```

## 传奇套装

### [sunblade.webp](sunblade.webp)

使用 [sword.webp](sword.webp) 作为参考。透明背景。

```text
Use case: high fidelity costume edit for the legendary equipment set of our own hand-painted fantasy game. EDIT the sourced original sprite sheet, keep all 16 original poses in the exact same positions and scale, same rhythm, same gestures, same face and expressions, same body proportions. Make only this premium costume change on the character in ALL frames. same tousled shiny chestnut hair, brave teal eyes, gold-rimmed aviator goggles. Keep a naturally wrapped vermilion scarf with elegant gold embroidered sun marks blowing behind him. A deep bottle green velvet swordsman's jacket with an ivory collar and gorgeous golden wing trim, cream silk rolled sleeves, dark navy shorts, small brown belts, beautiful golden-brown leather adventurer boots with pale wing motifs. A gleaming silver-white SHORT SWORD held the same as reference with a modest golden winged crossguard, one ruby in the center and a warm golden edge on the blade. Important: idle pose stays natural, held down and behind him, blade DIAGONALLY DOWN-LEFT behind the body, away from the boots. Keep that little jaunty lean and perfectly matching foreshortened feet.
Design principle: refined and beautiful, a luminous celebratory fantasy version, small tasteful gilded accessories, maintain the original silhouette and natural flowing cloth, NO spikes, NO heavy armor or robot shape. Very high detail polished painterly anime fantasy JRPG game sprites, vivid warm colors, crisp dark brown inked outer line, charming expressive natural faces, anatomy and fingers, glossy hair, believable body weight, neck subtly hidden by the collar, slight lean, lovely fold shadows. Every single figure is a unified fluid full body drawing. Preserve the original identity, all sixteen frames MUST WEAR THE SAME LEGENDARY COSTUME. Nothing glows outside body silhouette.
Square 4 by 4 sprite atlas precise registration. Row one: same four locomotion poses. Row two begins with the calm natural standing idle full body turned to viewer's RIGHT with gentle smile, crouching, jumping, falling. Row three 4 attacks exactly like source. Row four horizontal dash, knocked back, casting skill, victory. Exactly 16 isolated characters facing right on a completely TRANSPARENT background. Adequate clear gaps between all figures and page edges. All tips of weapons, boots, hair and clothes fully visible, no intersection and no cropping. No additional elements, NO ground, no shadows, no particles or effects, no labels or lines.
```


## 四职业装备进阶

本轮以游戏原有动作为参考，通过内置 imagegen 新绘制 16 套整身装备动作和 2 张法师、拳师跑步图集。最终使用的 WebP 和生成提示如下。

### [sword-fine.webp](sword-fine.webp)

参考同职业的 [sword.webp](sword.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for sword, keep this EXACT pose atlas and likeness. Wardrobe: olive boiled leather brigandine over cream roll sleeves, short ochre scarf, plain split knee guards and a long slim bronze leaf sword with simple D knuckle guard. Face and hair of the same person (brown swept hair, teal eyes, orange neck scarf). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [sword-rare.webp](sword-rare.webp)

参考同职业的 [sword.webp](sword.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for sword, keep this EXACT pose atlas and likeness. Wardrobe: silver-blue articulated breastplate and two stepped pauldrons over a dark teal tunic, half-length navy shoulder cape, tall ridged greaves, extended ice-blue straight sword with wide crossguard. Face and hair of the same person (brown swept hair, teal eyes, orange neck scarf). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [sword-epic.webp](sword-epic.webp)

参考同职业的 [sword.webp](sword.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for sword, keep this EXACT pose atlas and likeness. Wardrobe: black-violet officer plate with a dramatically asymmetrical protective pauldron, large flowing wine split cloak and heavy fauld, a broad obsidian cleaver with a forked silhouette at tip and a lilac inset. Face and hair of the same person (brown swept hair, teal eyes, orange neck scarf). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [sword-legend.webp](sword-legend.webp)

参考同职业的 [sword.webp](sword.webp)，保留 16 个动作的姿势。

```text
Edit the supplied 4-by-4 animation sprite atlas for an original action RPG. Same exact face, head, hair, handedness, posture and the same 16 animations in the same order and SAME positions. Paint a genuine legendary redesign: chestnut hair, teal eyes, royal sky-sail corsair with a truly large imperial sunsteel greatsword: one enormous opaque brilliant ivory-gold symmetrical blade, swept layered feather-shaped crossguard with large ruby, sculpted gold lion-mane pauldrons, silver-ivory articulated breastplate and matching flexible armored knee boots, flowing long scarlet split commander cloak decorated with golden sunbursts, distinctive bronze aviator goggles and recognizable orange neck scarf. Redesign all frames consistently from head to toe. Keep a clear view of the original face; keep both hands and wrists natural and attached and exactly gripping the correct parts of the weapon. Subjects face right. Never trace a rigid figure: coat tails and sash respond to each pose. Gear can be large but all subjects must fit within their own cell of the 4 columns and 4 rows, clear gutters, no overlap. First row retains all four run frames. Second row idle, crouch, jump, fall. Last 2 rows attacks, dodge, impact, cast, victory as shown in reference. Same hand painted anime fantasy game art, polished subtle shading, clear readable silhouette in grayscale. Transparent background and gutters, no lettering, scenery, cast shadows, streaks, particles or added objects. Do not resize the heads, bodies, positions or pose relations. Only replace clothing and weapon shapes.
```

### [archer-fine.webp](archer-fine.webp)

参考同职业的 [archer.webp](archer.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for archer, keep this EXACT pose atlas and likeness. Wardrobe: pine-green forester short split leather coat and light olive hood resting on shoulders, slim cork-handled longbow with leaf-shaped horn tips, simple leather ankle wrappings and twig hairpin. Face and hair of the same person (violet sweeping ponytail, prominent elf ear, purple eyes). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [archer-rare.webp](archer-rare.webp)

参考同职业的 [archer.webp](archer.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for archer, keep this EXACT pose atlas and likeness. Wardrobe: white-blue feathered mantle and swept waist tails, wing-shaped outer silver bracers and tall riding boots, much larger clean silver recurve with winged tips and distinct round sapphire riser. Face and hair of the same person (violet sweeping ponytail, prominent elf ear, purple eyes). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [archer-epic.webp](archer-epic.webp)

参考同职业的 [archer.webp](archer.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for archer, keep this EXACT pose atlas and likeness. Wardrobe: large lilac half-cloak with scalloped trailing feathers, deep purple shaped cuirass with crescent shoulder guards, double crescent black bow with horns and an amethyst near the grip. Face and hair of the same person (violet sweeping ponytail, prominent elf ear, purple eyes). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [archer-legend.webp](archer-legend.webp)

参考同职业的 [archer.webp](archer.webp)，保留 16 个动作的姿势。

```text
Edit the supplied 4-by-4 animation sprite atlas for an original action RPG. Same exact face, head, hair, handedness, posture and the same 16 animations in the same order and SAME positions. Paint a genuine legendary redesign: purple hair and eyes pointed ears, celestial archer in a white-gold and deep crimson royal archery coat with two long flowing veil panels, large warm-gold wing-shaped archery bow limb silhouettes with elongated tapered white feathers integrated in bow itself, octagonal red gem at riser and visible taut bowstring, golden vambraces and tall embossed riding boots, sculptural wing hairpiece. Redesign all frames consistently from head to toe. Keep a clear view of the original face; keep both hands and wrists natural and attached and exactly gripping the correct parts of the weapon. Subjects face right. Never trace a rigid figure: coat tails and sash respond to each pose. Gear can be large but all subjects must fit within their own cell of the 4 columns and 4 rows, clear gutters, no overlap. First row retains all four run frames. Second row idle, crouch, jump, fall. Last 2 rows attacks, dodge, impact, cast, victory as shown in reference. Same hand painted anime fantasy game art, polished subtle shading, clear readable silhouette in grayscale. Transparent background and gutters, no lettering, scenery, cast shadows, streaks, particles or added objects. Do not resize the heads, bodies, positions or pose relations. Only replace clothing and weapon shapes.
```

### [mage-fine.webp](mage-fine.webp)

参考同职业的 [mage.webp](mage.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for mage, keep this EXACT pose atlas and likeness. Wardrobe: tightly folded sea-green felt witch cap with small straight brim and sprig clasp, belted scholar short coat with asymmetrical hem, resin lantern staff with flask-shaped core and four thin bronze ribs. Face and hair of the same person (short dark teal curled hair, bright turquoise eyes). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [mage-rare.webp](mage-rare.webp)

参考同职业的 [mage.webp](mage.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for mage, keep this EXACT pose atlas and likeness. Wardrobe: ivory-edged wide royal-blue witch hat with a fin-like folded point and crescent clasp, long sapphire coat split into flowing tails, four-point silver compass staff around faceted turquoise crystal. Face and hair of the same person (short dark teal curled hair, bright turquoise eyes). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [mage-epic.webp](mage-epic.webp)

参考同职业的 [mage.webp](mage.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for mage, keep this EXACT pose atlas and likeness. Wardrobe: dramatic dark violet witch hat with one high peaked brim like a wave, embroidered mantle with long layered petal tails, protective collar and moon buckles, large eclipsed ring staff with two crescent prongs and violet floating stone held inside the physical ring. Face and hair of the same person (short dark teal curled hair, bright turquoise eyes). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [mage-legend.webp](mage-legend.webp)

参考同职业的 [mage.webp](mage.webp)，保留 16 个动作的姿势。

```text
Edit the supplied 4-by-4 animation sprite atlas for an original action RPG. Same exact face, head, hair, handedness, posture and the same 16 animations in the same order and SAME positions. Paint a genuine legendary redesign: dark teal curls, vivid turquoise eyes, archmage in deep midnight and white gold, great wide star-shaped witch hat rim and a sculptural bright coronet of pointed rays on the crown of the hat, layered midnight blue and ivory royal robes with long sweeping outer coat tails and celestial gold embroidery, much grander wide many-petaled physical orrery staff rim holding bright ruby eight-point star and pipe shaft, cuffs and boots with gold motifs, no glowing effects outside clothes. Redesign all frames consistently from head to toe. Keep a clear view of the original face; keep both hands and wrists natural and attached and exactly gripping the correct parts of the weapon. Subjects face right. Never trace a rigid figure: coat tails and sash respond to each pose. Gear can be large but all subjects must fit within their own cell of the 4 columns and 4 rows, clear gutters, no overlap. First row retains all four run frames. Second row idle, crouch, jump, fall. Last 2 rows attacks, dodge, impact, cast, victory as shown in reference. Same hand painted anime fantasy game art, polished subtle shading, clear readable silhouette in grayscale. Transparent background and gutters, no lettering, scenery, cast shadows, streaks, particles or added objects. Do not resize the heads, bodies, positions or pose relations. Only replace clothing and weapon shapes.
```

### [fist-fine.webp](fist-fine.webp)

参考同职业的 [fist.webp](fist.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for fist, keep this EXACT pose atlas and likeness. Wardrobe: ochre monk vest with narrow side slits and shoulder seam, thick oxblood leather boxing mitts with brass thumb cuff, dark brown wrapped ankles. Face and hair of the same person (spiky dark hair, amber eyes, red headband). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [fist-rare.webp](fist-rare.webp)

参考同职业的 [fist.webp](fist.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for fist, keep this EXACT pose atlas and likeness. Wardrobe: scarlet and charcoal sleeveless martial coat over a silver scale shoulder guard, long split belt sash and layered hem, big crimson-and-steel gauntlets with squared knuckle bars and segmented steel forearm cuff. Face and hair of the same person (spiky dark hair, amber eyes, red headband). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [fist-epic.webp](fist-epic.webp)

参考同职业的 [fist.webp](fist.webp)，保留 16 个动作的姿势。

```text
Precision edit for an original 2D game: the input is an already working 4x4 character animation sprite atlas. Redraw the equipment for fist, keep this EXACT pose atlas and likeness. Wardrobe: black-plum martial armor over flowing crimson split coat and heavy belt crest, one angular raised shoulder guard, coal-black lion-head gauntlets with sculpted jaws, ruby eyes, and flared wrist plates. Face and hair of the same person (spiky dark hair, amber eyes, red headband). Push the NEW equipment shapes, materials and silhouette described here in every one of the 16 poses. Use the same highly polished chibi anime game painting, shading and outline. Full-body figures already drawn together so the fingers grip the weapon naturally; clothing follows elbows, shoulders, knees and body when moving. Do not join any independent limbs. Keep joint positions, scale, facing, foot locations, expression, bends, pose and relative movement of the 16 figures EXACTLY from input. Precisely preserve their positions on the square sheet. Keep the first row's run cycle: do not replace with still or repeat the same pose. Preserve which hand holds the weapon and its direction. 4 equally sized columns and 4 rows, ordered exactly as reference, with CLEAR gutters. All boots, cloth and weapon tips kept within each cell. Trim oversized gear to fit inside existing cell dimensions. True transparent background and gutters, with no dropped shadows, text, frame, stage, effect clouds, speed lines, glow outside weapon, or extra objects. Image is for runtime animation, nearly pixel-aligned to reference. The new ranks must be recognizable by shapes when viewed in grayscale.
```

### [fist-legend.webp](fist-legend.webp)

参考同职业的 [fist.webp](fist.webp)，保留 16 个动作的姿势。

```text
Edit the supplied 4-by-4 animation sprite atlas for an original action RPG. Same exact face, head, hair, handedness, posture and the same 16 animations in the same order and SAME positions. Paint a genuine legendary redesign: spiky black hair, red ribbon headband, amber eyes, gold and scarlet commander kung fu garb with distinct wide ivory shoulder caps and trailing two-sided sash, ornate layered hem, two huge sculpted lion head gauntlets in polished carved gold with clearly visible compressed ivory knuckles and ruby eye, shin guards engraved with ruyi curls and gold-plated footwear, flexible dynamic posture. Redesign all frames consistently from head to toe. Keep a clear view of the original face; keep both hands and wrists natural and attached and exactly gripping the correct parts of the weapon. Subjects face right. Never trace a rigid figure: coat tails and sash respond to each pose. Gear can be large but all subjects must fit within their own cell of the 4 columns and 4 rows, clear gutters, no overlap. First row retains all four run frames. Second row idle, crouch, jump, fall. Last 2 rows attacks, dodge, impact, cast, victory as shown in reference. Same hand painted anime fantasy game art, polished subtle shading, clear readable silhouette in grayscale. Transparent background and gutters, no lettering, scenery, cast shadows, streaks, particles or added objects. Do not resize the heads, bodies, positions or pose relations. Only replace clothing and weapon shapes.
```

### [mage-steps.webp](mage-steps.webp)

首先参考 [mage-run.webp](mage-run.webp) 的步伐，再按优秀、精良、史诗、传奇依次参考同职业的四张进阶动作图集。

```text
Make a production square 4 column 4 row transparent RUN sprite atlas for the ORIGINAL chibi teal-haired turquoise-eyed witch. Input 1 is the exact run-cycle pose and facial reference (for stride only); repeat its long stride, narrow tucked passing stance, long opposite stride, narrow tucked alternate passing stance on EVERY new row. Dramatic alternation in legs crucial. Output four rows, exactly four frames per row. Input 2 standing/action sheet is wardrobe for row 1 (excellent short green hat, layered coat, lantern wand), input 3 wardrobe for row 2 (fine silver and sapphire robe, blue hat with fin-like tip, compass wand), input 4 wardrobe for row 3 (epic violet hat with eclipse clasp, four layered hems and eclipse moon wand), input 5 wardrobe for row 4 (legendary gold coronet on large navy hat and gold radiant orrery staff, ivory and midnight royal robes). Reproduce outfits closely including hair, wand and hat profiles, one outfit per row. Every figure facing RIGHT, body size stable, center body on each cell with boots fully visible and ample transparent gutters. On frames 1 and 3 legs dramatically extended forward/back, on 2 and 4 the feet near one another vertically under hips with one sole down and visible bent knee. Arms visibly pump, one hand securely holds the short wand along the whole cycle. Fully drawn illustration, same anatomy, consistent head and face, no seams or isolated body pieces. No overlapping cells, text, scenery, shadows, glow, particles or speed lines.
```

### [fist-steps.webp](fist-steps.webp)

首先参考 [fist-run.webp](fist-run.webp) 的步伐，再按优秀、精良、史诗、传奇依次参考同职业的四张进阶动作图集。

```text
Make a production square 4 column 4 row transparent RUN sprite atlas for the ORIGINAL chibi amber-eyed black-haired martial artist character. Input 1 is the exact run-cycle pose and facial reference (for stride only); repeat its long stride, narrow tucked passing stance, long opposite stride, narrow tucked alternate passing stance on EVERY new row. Dramatic alternation in legs crucial for leg readability. Output four rows, exactly four frames per row. Input 2 standing/action sheet is wardrobe for row 1 (excellent leather vest with simple brass cuff gloves), input 3 wardrobe for row 2 (fine silver shoulder armor and steel plated ruby gauntlets), input 4 wardrobe for row 3 (epic coal and plum plated lion head gauntlets and long crimson coat), input 5 wardrobe for row 4 (legendary gold lion gauntlets, ivory shoulder caps and crimson royal sash). Reproduce attached outfits very closely, including hair and headband. Every figure facing RIGHT, body size stable, center body on each cell with both feet fully visible and ample transparent 14px gutters. On frames 1 and 3 legs dramatically extended forward/back, on 2 and 4 the feet near one another vertically under hips with one sole down and visible bent knee. Arms and gauntlets visibly pump, center torso balanced. Fully drawn illustration, same anatomy, consistent head and face, no seams or isolated body pieces. No overlapping cells, text, scenery, shadow, glow or speed lines.
```

拳师跑步图集的首行使用了进一步的局部重绘。第一张参考为上一步的输出，第二张为 [fist-fine.webp](fist-fine.webp)。

```text
Surgical edit: ONLY the top row of the first PNG. Keep all four poses and their exact positions intact. The first row is now wearing the wrong gear. Every one of its four running poses must wear the bright OCHRE GOLD short sleeveless vest with four frog button ties, and the visibly ROUND OXBLOOD RED boxing mitts with thick brass cuffs as shown in the second reference. Cover both hands of each of the four poses in actual large solid red mitts, no white wraps and no fingers visible. Brown leggings and wrapped boots match image 2. DO NOT touch the bottom three rows at all. Keep image 1's frame registration, positions, foot spread and step cadence. Same original face and hair and same actual alpha transparent background. Exactly 4x4 square, no text, no borders, no effects.
```

### [dawnbow.webp](dawnbow.webp)

使用 [archer.webp](archer.webp) 作为参考。透明背景。

```text
Use case: high fidelity costume edit for the legendary equipment set of our own hand-painted fantasy game. EDIT the sourced original sprite sheet, keep all 16 original poses in the exact same positions and scale, same rhythm, same gestures, same face and expressions, same body proportions. Make only this premium costume change on the character in ALL frames. same vivid violet high flowing ponytail, pointed ears and bright purple eyes. A dainty gold and white winged hair barrette with a tiny ruby, elegant rose-ivory archer's tunic with dark plum insets, embroidered antique gold lines, brilliant red shoulder cape with warm ivory lining fluttering behind her. Dark leggings, warm honey-colored leather boots with gold wing clasps. An ornate delicately sculpted GOLD WINGED BOW with inlaid ruby and slender taut string, correctly gripped with the same action of the fingers as reference. Keep pose and natural weight shift exactly.
Design principle: refined and beautiful, a luminous celebratory fantasy version, small tasteful gilded accessories, maintain the original silhouette and natural flowing cloth, NO spikes, NO heavy armor or robot shape. Very high detail polished painterly anime fantasy JRPG game sprites, vivid warm colors, crisp dark brown inked outer line, charming expressive natural faces, anatomy and fingers, glossy hair, believable body weight, neck subtly hidden by the collar, slight lean, lovely fold shadows. Every single figure is a unified fluid full body drawing. Preserve the original identity, all sixteen frames MUST WEAR THE SAME LEGENDARY COSTUME. Nothing glows outside body silhouette.
Square 4 by 4 sprite atlas precise registration. Row one: same four locomotion poses. Row two begins with the calm natural standing idle full body turned to viewer's RIGHT with gentle smile, crouching, jumping, falling. Row three 4 attacks exactly like source. Row four horizontal dash, knocked back, casting skill, victory. Exactly 16 isolated characters facing right on a completely TRANSPARENT background. Adequate clear gaps between all figures and page edges. All tips of weapons, boots, hair and clothes fully visible, no intersection and no cropping. No additional elements, NO ground, no shadows, no particles or effects, no labels or lines.
```

### [starwand.webp](starwand.webp)

使用 [mage.webp](mage.webp) 作为参考。透明背景。

```text
Use case: high fidelity costume edit for the legendary equipment set of our own hand-painted fantasy game. EDIT the sourced original sprite sheet, keep all 16 original poses in the exact same positions and scale, same rhythm, same gestures, same face and expressions, same body proportions. Make only this premium costume change on the character in ALL frames. same dark teal hair and turquoise bright eyes, her large crooked hat a beautiful shade of sapphire with gold edging, a single tiny ruby, white wing hair clip and a crescent moon brooch. Midnight blue magician's robe embroidered with fancy gold stars, ivory fur collar, crimson cape lining, ivory silk panel and small dark gold-trim ankle boots. An ornamented golden wand with dazzling red crystal nested in a gold winged sunburst. Small wand held EXACTLY as reference. Elegant, powerful and adorable.
Design principle: refined and beautiful, a luminous celebratory fantasy version, small tasteful gilded accessories, maintain the original silhouette and natural flowing cloth, NO spikes, NO heavy armor or robot shape. Very high detail polished painterly anime fantasy JRPG game sprites, vivid warm colors, crisp dark brown inked outer line, charming expressive natural faces, anatomy and fingers, glossy hair, believable body weight, neck subtly hidden by the collar, slight lean, lovely fold shadows. Every single figure is a unified fluid full body drawing. Preserve the original identity, all sixteen frames MUST WEAR THE SAME LEGENDARY COSTUME. Nothing glows outside body silhouette.
Square 4 by 4 sprite atlas precise registration. Row one: same four locomotion poses. Row two begins with the calm natural standing idle full body turned to viewer's RIGHT with gentle smile, crouching, jumping, falling. Row three 4 attacks exactly like source. Row four horizontal dash, knocked back, casting skill, victory. Exactly 16 isolated characters facing right on a completely TRANSPARENT background. Adequate clear gaps between all figures and page edges. All tips of weapons, boots, hair and clothes fully visible, no intersection and no cropping. No additional elements, NO ground, no shadows, no particles or effects, no labels or lines.
```

### [firehand.webp](firehand.webp)

使用 [fist.webp](fist.webp) 作为参考。透明背景。

```text
Use case: high fidelity costume edit for the legendary equipment set of our own hand-painted fantasy game. EDIT the sourced original sprite sheet, keep all 16 original poses in the exact same positions and scale, same rhythm, same gestures, same face and expressions, same body proportions. Make only this premium costume change on the character in ALL frames. same spiky black hair, bright amber eyes, billowing red headband now featuring an antique gold sun insignia. Rich red and ivory Chinese kung fu top with glossy gold embroidered phoenix flowing patterns on crimson, dark pants, warm brown kung fu boots with golden details, a pair of scarlet leather gauntlets with gold beast faces and ivory wings inlaid on their cuffs, powerful fists still the SAME SIZE as the reference. No bulky armor. Keep gesture, weight and foot position exactly.
Design principle: refined and beautiful, a luminous celebratory fantasy version, small tasteful gilded accessories, maintain the original silhouette and natural flowing cloth, NO spikes, NO heavy armor or robot shape. Very high detail polished painterly anime fantasy JRPG game sprites, vivid warm colors, crisp dark brown inked outer line, charming expressive natural faces, anatomy and fingers, glossy hair, believable body weight, neck subtly hidden by the collar, slight lean, lovely fold shadows. Every single figure is a unified fluid full body drawing. Preserve the original identity, all sixteen frames MUST WEAR THE SAME LEGENDARY COSTUME. Nothing glows outside body silhouette.
Square 4 by 4 sprite atlas precise registration. Row one: same four locomotion poses. Row two begins with the calm natural standing idle full body turned to viewer's RIGHT with gentle smile, crouching, jumping, falling. Row three 4 attacks exactly like source. Row four horizontal dash, knocked back, casting skill, victory. Exactly 16 isolated characters facing right on a completely TRANSPARENT background. Adequate clear gaps between all figures and page edges. All tips of weapons, boots, hair and clothes fully visible, no intersection and no cropping. No additional elements, NO ground, no shadows, no particles or effects, no labels or lines.
```

## 首领移动与优秀拳套

以下素材用内置 ImageGen 生成。三个首领图集各有三行，每行包含同一个首领的四帧移动动作。落盘时按每行的可见边界校准脚底和缩放。拳套图集有四帧跑步和十二帧其他姿势，跑步行单独生成后装入同一张图集。

| 成品 | 参考 | 每行的动作 |
| --- | --- | --- |
| [boss-walk.webp](boss-walk.webp) | [boss.webp](boss.webp) | 橡果大王交替抬蹄，幻月蝶后拍翼，风暴苍龙伏低收翼步行 |
| [lords-walk.webp](lords-walk.webp) | [lords.webp](lords.webp) | 珊瑚螯王交替抬蟹足，极光白熊迈动四爪，熔核巨像迈腿摆臂 |
| [titans-walk.webp](titans-walk.webp) | [titans.webp](titans.webp) | 守时金鸮拍动机械翅，青竹宗师持杖迈步，蚀星骑士持剑走动 |
| [fist-leaf.webp](fist-leaf.webp) | [fist-fine.webp](fist-fine.webp)、[arsenal.webp](arsenal.webp)、[fist-steps.webp](fist-steps.webp) | 绿叶拳套的四帧跑步、站立到下落、四种攻击、冲刺到庆祝 |

### 首领步态提示词

```text
Draw a NEW crisp regular 4 COLUMN by 3 ROW atlas on true transparent alpha, exactly 12 full-body sprites with wide clear transparent gutters, no cropping. The first column of the input is the visual model for each row, match the original faces, chunky chibi shape, gold detail, proportions and painted cel-shaded outline style very faithfully. Same scale and consistent three-quarter view facing screen LEFT like the originals. Each row is a SINGLE continuous four-frame walk or wingbeat cycle of one character. For walkers: frame 1 near legs forward and far legs back, frame 2 passing position with one planted and opposite leg tucked and lifted, frame 3 reverse the near-far step, frame 4 reverse passing position. Offset the legs in depth so successive frames visibly differ. Keep the body on-model, similar height and aligned horizontal anchor, one planted foot at the same baseline. Full bodies and all limbs inside the cells. Clear alpha only. No idle, attacks, rearing, roar, projectiles, magic glows, trails, detached bits, UI, text, backdrop or shadows.
```

### 绿叶拳套提示词

```text
Replace the brown boxing gloves on BOTH hands with fitted green and gold leaf bracers from row three column four of the equipment atlas, anatomically worn, with bold green silhouette and gold leaf emblems visible. Keep Chiyan's brown-gold vest, red headband, dark hair, eyes, face, boots, pants and chibi proportions close to the source. Keep all full-body pose silhouettes and sequence. Draw entire head, hands and feet safely inside each cell on true alpha with clear gutters, no effects or text.

For the dedicated running strip, copy the first row of the run reference: long stride with legs stretched forward and back, tight tucked passing pose, alternate long stride, alternate tight passing pose. Preserve head height, leg silhouettes and the shape of the limbs. Replace both gloves with the green fitted leather gauntlets with ornate gold leaf emblems, bright green leaf-shaped cuffs and exposed fingers. Exactly four right-facing sprites arranged left to right in one single row on a wide transparent canvas.
```

## 巨人秘境

内置 ImageGen 生成的透明图集保存为 `assets/giants.webp`（1254 × 1254）。每位巨人占两行，依次为待机、蓄力、攻击、破绽和四帧行走。`src/art.js` 记录每帧裁剪范围。

```text
Use case: stylized-concept. Production sprite atlas, SQUARE 4 columns x 4 rows EXACT regular equal grid on true transparent background. Exactly SIXTEEN full-body game sprites. No lines or text or numbers. Each sprite must fit inside its own square with a generous clear margin on all sides, feet at same baseline, never touch another cell. Gorgeous hand painted 2D side scrolling chibi fantasy action RPG, clean very dark outlines, rich painterly cel shading, small readable forms, warm reflective highlights. Two huge fierce original armored humanoid giant bosses, chunky proportions, small head, huge fists, thick legs, 3/4 side view ALL facing toward the LEFT. Full body including feet in every cell. No scenery, no shadow, no ground or effects, no weapons.
TOP TWO ROWS show the same character, a massive fiery ancient obsidian furnace giant, charcoal basalt knight with bright orange molten fissures, two brass horns on black helmet, blazing orange round chest core, colossal squared stone gauntlets and boots trimmed with antique gold.
ROW 1 poses from left to right: standing idle guard; both massive fists lifted overhead winding up to smash; crouched lunging with fists smashed onto ground; kneeling exhausted.
ROW 2 WALK CYCLE same furnace giant walking LEFT: long stride near leg forward, passing step leg bent raised and arms swinging, long stride far leg forward, opposite passing step.
BOTTOM TWO ROWS show a second character, a towering regal celestial frost giant in ornate white silver and deep sapphire plate armor with cyan glowing eyes, high crescent moon crown, bright cyan diamond chest gem, long flowing white beard and dark indigo cape, enormous blue crystal gauntlets, boots.
ROW 3 poses from left to right: standing idle guard; raising both arms summoning; lunging casting with both palms extended forward toward left; kneeling exhausted.
ROW 4 WALK CYCLE same frost giant walking LEFT: long stride near leg forward, passing step leg bent raised and arms swinging, long stride far leg forward, opposite passing step. Strong consistency, same outfit across all eight poses per giant, equal size grid 4 by 4.
```
