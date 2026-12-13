> MÁU: chém trúng người -> tia máu bắn ở vết thương (sheet chính, random), vài giọt bay ra rơi xuống đất thành vết loang nằm lại ~8 giây rồi nhạt. Mật độ thấp (2-4 giọt, đòn nặng 4-6). Va kiếm / đỡ đòn chỉ có tia lửa. Bi (chó) không chảy máu. Code: BLOOD, bleed(), STAINS trong game.js.
Đính kèm cho tất cả: 1 = mau_nam_dung.png (nét vẽ + cỡ nhân vật trong game).

## M1. Tia máu bắn khi chém trúng (fx_blood) — 20 khung, 5×4
```
The attached image shows the art style and the size of the samurai in my 2D side-view game: anime-style cartoon art with clean dark outlines and flat cel shading. Use it ONLY for style and size; do NOT draw the samurai or any person.

Create a sprite sheet animation of a SHORT SPURT OF BLOOD from a sword cut, for a stylised anime action game (not gory, no flesh, no wound drawn, only the blood):
- frames 1-3: a small burst of dark red blood bursts out from one point at the centre-left of the cell
- frames 4-9: it sprays to the RIGHT as a short fan of 3-5 thin curved streaks and a few drops, slightly rising then curving down under gravity
- frames 10-16: the streaks break into separate drops that fall down and out of the spray
- frames 17-20: only a few small drops remain, shrinking and vanishing; frame 20 empty
Colours: deep crimson to dark red with a few brighter red highlights, thin dark outlines like the attached art, opaque flat colours, no glow, no blur, no transparency. Natural and irregular, not symmetric.
Size: at its biggest the spray is about as long as the samurai's forearm in the attached image.

SHEET LAYOUT: 5 columns x 4 rows = 20 equal cells, each cell about 2 times wider than tall; the burst point is at the same spot in every cell (about 30% from the left, at mid height). Same scale in every cell, nothing cut off at the cell edges, a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M2. Tia máu bắn — biến thể đòn nặng, vệt chéo (fx_blood2) — 20 khung, 5×4
```
The attached image shows the art style and the size of the samurai in my 2D side-view game: anime-style cartoon art with clean dark outlines and flat cel shading. Use it ONLY for style and size; do NOT draw the samurai or any person.

Create a sprite sheet animation of BLOOD THROWN OFF BY A HEAVY DIAGONAL SWORD SLASH, for a stylised anime action game (not gory, no flesh, no wound drawn, only the blood):
- frames 1-3: a thin diagonal line of blood appears along the path of the cut at the centre-left of the cell
- frames 4-9: the line is flung to the RIGHT as a long arc-shaped ribbon of blood that tears into several drops of different sizes
- frames 10-16: the drops fly on and fall in curves under gravity, the ribbon breaks up completely
- frames 17-20: a few small drops remain, shrinking and vanishing; frame 20 empty
Colours: deep crimson to dark red with a few brighter red highlights, thin dark outlines like the attached art, opaque flat colours, no glow, no blur, no transparency. Natural and irregular, not symmetric.
Size: at its biggest about as long as the samurai's whole arm in the attached image.

SHEET LAYOUT: 5 columns x 4 rows = 20 equal cells, each cell about 2 times wider than tall; the cut starts at the same spot in every cell (about 30% from the left, at mid height). Same scale in every cell, nothing cut off at the cell edges, a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M3. Giọt máu đang bay (blood_drop) — 8 hình tĩnh, 4×2
```
The attached image shows the art style of my 2D game: anime-style cartoon art with clean dark outlines and flat cel shading. Use it ONLY for style; do NOT draw the samurai or any person.

Create a sprite sheet of 8 different single DROPS OF BLOOD flying through the air, each one drawn on its own: a rounded head with a short tapered tail, the head pointing to the RIGHT (the direction of flight) and the tail trailing to the left. Make them all slightly different: some round, some stretched, one or two with a tiny separate droplet behind.
Colours: deep crimson to dark red with one small brighter highlight on the head, a thin dark outline like the attached art, opaque flat colours, no glow, no blur, no transparency.
All 8 drops the same size and centred in their cells.

SHEET LAYOUT: 4 columns x 2 rows = 8 equal square cells, one drop per cell, centred, with a generous empty margin. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M4. Vết máu trên đất (blood_splat) — 12 hình tĩnh, 4×3
```
The attached image shows the art style of my 2D side-view game: anime-style cartoon art with clean dark outlines and flat cel shading. Use it ONLY for style; do NOT draw the samurai, any person or the ground.

Create a sprite sheet of 12 different small SPLATS OF BLOOD lying flat on the ground, seen from the side and slightly above, so each splat is a flat, squashed shape (about 4 times wider than tall): an uneven little pool with ragged edges, some with 1-3 tiny separate droplets next to it. All 12 different shapes and sizes (from a single small drop mark to a small pool), natural and irregular, nothing symmetric.
Colours: dark red to deep crimson, slightly darker at the edges, a thin dark outline like the attached art, opaque flat colours, no glow, no blur, no transparency, no shadow.

SHEET LAYOUT: 4 columns x 3 rows = 12 equal cells, each cell about 3 times wider than tall, one splat per cell, centred, with a generous empty margin. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M5. Máu loang trên sông quanh xác ninja nước (fx_bloodwater, 6x4 = 24 khung) — đính kèm mau_xac_noi.png
(Nội dung prompt: xem tin nhắn trả lời; game tự làm trong suốt, tự cho loang theo xác trôi.)

## Máu dưới nước khi cá sấu ăn xác (ghép nhiều mảnh như sóng / bọt) — đính kèm 1 = mau_xac_noi.png, 2 = fx_blood.jpg. 30 khung, 6x5.

## M6. Đốm máu nhỏ nở trên mặt nước (fx_bwS1)
```
The FIRST attached image is a screenshot of my 2D side-view game: a samurai on a raft in a river, and the CORPSE of a ninja floating in the water at the bottom right. Use it ONLY for the art style, the water and the SIZE (sizes below are measured against that floating corpse). The SECOND attached image shows the colours of blood in my game; use it ONLY for the colours. Do NOT draw any person, corpse, raft, animal, object, water or scenery.

Create a sprite sheet animation of A SMALL BLOOM OF BLOOD on the river surface, for a stylised anime action game (not gory, only the blood).
HOW THE GAME USES IT: blood in my river behaves like water foam: it is never one big blob that pops up. Many small and big pieces of blood are born one after another, OVERLAP and MERGE, and together they build up into a big bloody patch; each piece then spreads, thins out and slowly dissolves. The game plays MANY copies of different sheets at the same time, at different places, sizes and mirrored, so this sheet is only ONE PIECE. It must look natural and irregular: organic uneven shapes, ragged soft edges, small separate blobs and specks around it, NO neat symmetric shapes, NO perfect circles, NO flower or star shapes, nothing that looks designed.
- frames 1-4: a tiny dark red dot appears on the surface (blood coming up from below)
- frames 5-14: it blooms outward into a small uneven patch with 2-3 soft lobes and a few separate specks next to it
- frames 15-24: it spreads a little wider and gets thinner and paler, breaking into a few smaller patches and specks
- frames 25-30: the last specks shrink and dissolve; frame 30 is empty
At its biggest it is about a QUARTER as long as the floating corpse in the first image.
MOTION: blood in water moves SLOWLY and softly. Each frame is almost the same as the previous one, the shapes only grow, drift and change by a few pixels per frame; nothing jumps or flickers.
COLOURS: dark crimson to deep red at the thick middle, lighter, duller red where it thins out at the edges; painted as OPAQUE flat colours with soft painterly edges, NO outlines, no glow, no blur, no see-through areas (the game itself makes it translucent and mixes it with the river). Where it thins out, show it as broken patches and specks of colour, not as fading transparency.
VIEW: side view, slightly from above: the blood lies FLAT on the river surface, so every shape is squashed (about 4 times wider than tall). The river surface is at the middle of the cell height; the blood is centred horizontally on it.
SHEET LAYOUT: 6 columns x 5 rows = 30 equal cells, each cell about 3 times wider than tall. All rows exactly the same height and all columns exactly the same width. Same spot and same scale in every cell, nothing cut off at the cell edges, a small empty margin around everything, and a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M7. Vệt máu nhỏ kéo dài (fx_bwS2)
```
The FIRST attached image is a screenshot of my 2D side-view game: a samurai on a raft in a river, and the CORPSE of a ninja floating in the water at the bottom right. Use it ONLY for the art style, the water and the SIZE (sizes below are measured against that floating corpse). The SECOND attached image shows the colours of blood in my game; use it ONLY for the colours. Do NOT draw any person, corpse, raft, animal, object, water or scenery.

Create a sprite sheet animation of A SMALL STREAK OF BLOOD drifting on the river surface, for a stylised anime action game (not gory, only the blood).
HOW THE GAME USES IT: blood in my river behaves like water foam: it is never one big blob that pops up. Many small and big pieces of blood are born one after another, OVERLAP and MERGE, and together they build up into a big bloody patch; each piece then spreads, thins out and slowly dissolves. The game plays MANY copies of different sheets at the same time, at different places, sizes and mirrored, so this sheet is only ONE PIECE. It must look natural and irregular: organic uneven shapes, ragged soft edges, small separate blobs and specks around it, NO neat symmetric shapes, NO perfect circles, NO flower or star shapes, nothing that looks designed.
- frames 1-4: a small dark red blob appears on the surface
- frames 5-14: it is pulled out sideways by the current into a thin, uneven streak with a thicker head on the right and a ragged, broken tail to the left, a few droplets along it
- frames 15-24: the streak stretches further, thins out and breaks into a row of small separate blobs
- frames 25-30: the blobs shrink and dissolve; frame 30 is empty
At its longest it is about a THIRD as long as the floating corpse in the first image and very thin.
MOTION: blood in water moves SLOWLY and softly. Each frame is almost the same as the previous one, the shapes only grow, drift and change by a few pixels per frame; nothing jumps or flickers.
COLOURS: dark crimson to deep red at the thick middle, lighter, duller red where it thins out at the edges; painted as OPAQUE flat colours with soft painterly edges, NO outlines, no glow, no blur, no see-through areas (the game itself makes it translucent and mixes it with the river). Where it thins out, show it as broken patches and specks of colour, not as fading transparency.
VIEW: side view, slightly from above: the blood lies FLAT on the river surface, so every shape is squashed (about 4 times wider than tall). The river surface is at the middle of the cell height; the blood is centred horizontally on it.
SHEET LAYOUT: 6 columns x 5 rows = 30 equal cells, each cell about 3 times wider than tall. All rows exactly the same height and all columns exactly the same width. Same spot and same scale in every cell, nothing cut off at the cell edges, a small empty margin around everything, and a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M8. Mảng máu vừa, cuộn mây (fx_bwM1)
```
The FIRST attached image is a screenshot of my 2D side-view game: a samurai on a raft in a river, and the CORPSE of a ninja floating in the water at the bottom right. Use it ONLY for the art style, the water and the SIZE (sizes below are measured against that floating corpse). The SECOND attached image shows the colours of blood in my game; use it ONLY for the colours. Do NOT draw any person, corpse, raft, animal, object, water or scenery.

Create a sprite sheet animation of A MEDIUM CLOUD OF BLOOD spreading on the river surface, for a stylised anime action game (not gory, only the blood).
HOW THE GAME USES IT: blood in my river behaves like water foam: it is never one big blob that pops up. Many small and big pieces of blood are born one after another, OVERLAP and MERGE, and together they build up into a big bloody patch; each piece then spreads, thins out and slowly dissolves. The game plays MANY copies of different sheets at the same time, at different places, sizes and mirrored, so this sheet is only ONE PIECE. It must look natural and irregular: organic uneven shapes, ragged soft edges, small separate blobs and specks around it, NO neat symmetric shapes, NO perfect circles, NO flower or star shapes, nothing that looks designed.
- frames 1-5: two or three small dark red blobs appear close together on the surface
- frames 6-14: they swell and MERGE into one cloud-like patch with soft rounded lobes, darkest where they joined, with smaller blobs and specks around the edges
- frames 15-24: the cloud spreads wider, the middle gets thinner and paler, it starts to tear into several separate patches
- frames 25-30: the patches thin out into specks and dissolve; frame 30 is empty
At its biggest it is about TWO THIRDS as long as the floating corpse in the first image.
MOTION: blood in water moves SLOWLY and softly. Each frame is almost the same as the previous one, the shapes only grow, drift and change by a few pixels per frame; nothing jumps or flickers.
COLOURS: dark crimson to deep red at the thick middle, lighter, duller red where it thins out at the edges; painted as OPAQUE flat colours with soft painterly edges, NO outlines, no glow, no blur, no see-through areas (the game itself makes it translucent and mixes it with the river). Where it thins out, show it as broken patches and specks of colour, not as fading transparency.
VIEW: side view, slightly from above: the blood lies FLAT on the river surface, so every shape is squashed (about 4 times wider than tall). The river surface is at the middle of the cell height; the blood is centred horizontally on it.
SHEET LAYOUT: 6 columns x 5 rows = 30 equal cells, each cell about 3 times wider than tall. All rows exactly the same height and all columns exactly the same width. Same spot and same scale in every cell, nothing cut off at the cell edges, a small empty margin around everything, and a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M9. Mảng máu vừa, có tua loang (fx_bwM2)
```
The FIRST attached image is a screenshot of my 2D side-view game: a samurai on a raft in a river, and the CORPSE of a ninja floating in the water at the bottom right. Use it ONLY for the art style, the water and the SIZE (sizes below are measured against that floating corpse). The SECOND attached image shows the colours of blood in my game; use it ONLY for the colours. Do NOT draw any person, corpse, raft, animal, object, water or scenery.

Create a sprite sheet animation of A MEDIUM PATCH OF BLOOD WITH TRAILING TENDRILS on the river surface, for a stylised anime action game (not gory, only the blood).
HOW THE GAME USES IT: blood in my river behaves like water foam: it is never one big blob that pops up. Many small and big pieces of blood are born one after another, OVERLAP and MERGE, and together they build up into a big bloody patch; each piece then spreads, thins out and slowly dissolves. The game plays MANY copies of different sheets at the same time, at different places, sizes and mirrored, so this sheet is only ONE PIECE. It must look natural and irregular: organic uneven shapes, ragged soft edges, small separate blobs and specks around it, NO neat symmetric shapes, NO perfect circles, NO flower or star shapes, nothing that looks designed.
- frames 1-5: a dark red blob appears on the surface with a smaller one next to it
- frames 6-14: they join and spread unevenly into a ragged patch; long thin tendrils of blood curl out from it to both sides, carried by the water
- frames 15-24: the tendrils drift, curl and break off into loose threads and specks, the main patch gets thinner and paler
- frames 25-30: everything breaks into specks and dissolves; frame 30 is empty
At its biggest (with the tendrils) it is about as long as the floating corpse in the first image.
MOTION: blood in water moves SLOWLY and softly. Each frame is almost the same as the previous one, the shapes only grow, drift and change by a few pixels per frame; nothing jumps or flickers.
COLOURS: dark crimson to deep red at the thick middle, lighter, duller red where it thins out at the edges; painted as OPAQUE flat colours with soft painterly edges, NO outlines, no glow, no blur, no see-through areas (the game itself makes it translucent and mixes it with the river). Where it thins out, show it as broken patches and specks of colour, not as fading transparency.
VIEW: side view, slightly from above: the blood lies FLAT on the river surface, so every shape is squashed (about 4 times wider than tall). The river surface is at the middle of the cell height; the blood is centred horizontally on it.
SHEET LAYOUT: 6 columns x 5 rows = 30 equal cells, each cell about 3 times wider than tall. All rows exactly the same height and all columns exactly the same width. Same spot and same scale in every cell, nothing cut off at the cell edges, a small empty margin around everything, and a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M10. Mảng máu to gộp từ nhiều mảng (fx_bwL1)
```
The FIRST attached image is a screenshot of my 2D side-view game: a samurai on a raft in a river, and the CORPSE of a ninja floating in the water at the bottom right. Use it ONLY for the art style, the water and the SIZE (sizes below are measured against that floating corpse). The SECOND attached image shows the colours of blood in my game; use it ONLY for the colours. Do NOT draw any person, corpse, raft, animal, object, water or scenery.

Create a sprite sheet animation of A LARGE POOL OF BLOOD on the river surface, built up from many blobs, for a stylised anime action game (not gory, only the blood).
HOW THE GAME USES IT: blood in my river behaves like water foam: it is never one big blob that pops up. Many small and big pieces of blood are born one after another, OVERLAP and MERGE, and together they build up into a big bloody patch; each piece then spreads, thins out and slowly dissolves. The game plays MANY copies of different sheets at the same time, at different places, sizes and mirrored, so this sheet is only ONE PIECE. It must look natural and irregular: organic uneven shapes, ragged soft edges, small separate blobs and specks around it, NO neat symmetric shapes, NO perfect circles, NO flower or star shapes, nothing that looks designed.
- frames 1-6: several small and medium dark red blobs appear one after another at different spots, a little apart
- frames 7-15: each one blooms, they grow into each other and MERGE into one large, uneven pool, darkest where they overlap, with gaps of water still showing inside it and many smaller blobs and specks around the edge
- frames 16-25: the pool spreads wider and gets thinner and paler, it tears apart into several islands of blood
- frames 26-30: the islands thin into specks and dissolve; frame 30 is empty
At its biggest it is about 1.5 times as long as the floating corpse in the first image.
MOTION: blood in water moves SLOWLY and softly. Each frame is almost the same as the previous one, the shapes only grow, drift and change by a few pixels per frame; nothing jumps or flickers.
COLOURS: dark crimson to deep red at the thick middle, lighter, duller red where it thins out at the edges; painted as OPAQUE flat colours with soft painterly edges, NO outlines, no glow, no blur, no see-through areas (the game itself makes it translucent and mixes it with the river). Where it thins out, show it as broken patches and specks of colour, not as fading transparency.
VIEW: side view, slightly from above: the blood lies FLAT on the river surface, so every shape is squashed (about 4 times wider than tall). The river surface is at the middle of the cell height; the blood is centred horizontally on it.
SHEET LAYOUT: 6 columns x 5 rows = 30 equal cells, each cell about 3 times wider than tall. All rows exactly the same height and all columns exactly the same width. Same spot and same scale in every cell, nothing cut off at the cell edges, a small empty margin around everything, and a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M11. Mảng máu to vỡ thành nhiều đảo (fx_bwL2)
```
The FIRST attached image is a screenshot of my 2D side-view game: a samurai on a raft in a river, and the CORPSE of a ninja floating in the water at the bottom right. Use it ONLY for the art style, the water and the SIZE (sizes below are measured against that floating corpse). The SECOND attached image shows the colours of blood in my game; use it ONLY for the colours. Do NOT draw any person, corpse, raft, animal, object, water or scenery.

Create a sprite sheet animation of A LARGE BLOOD SLICK that keeps getting fed and then breaks up, on the river surface, for a stylised anime action game (not gory, only the blood).
HOW THE GAME USES IT: blood in my river behaves like water foam: it is never one big blob that pops up. Many small and big pieces of blood are born one after another, OVERLAP and MERGE, and together they build up into a big bloody patch; each piece then spreads, thins out and slowly dissolves. The game plays MANY copies of different sheets at the same time, at different places, sizes and mirrored, so this sheet is only ONE PIECE. It must look natural and irregular: organic uneven shapes, ragged soft edges, small separate blobs and specks around it, NO neat symmetric shapes, NO perfect circles, NO flower or star shapes, nothing that looks designed.
- frames 1-5: a medium dark red patch appears, then new blobs keep welling up at its edges
- frames 6-14: the new blobs push it outward into a big, long, irregular slick with a dark thick core and paler ragged edges
- frames 15-25: the slick drifts and slowly breaks up into many separate islands of different sizes, the small ones fading first
- frames 26-30: the last islands thin into specks and dissolve; frame 30 is empty
At its biggest it is about 2 times as long as the floating corpse in the first image.
MOTION: blood in water moves SLOWLY and softly. Each frame is almost the same as the previous one, the shapes only grow, drift and change by a few pixels per frame; nothing jumps or flickers.
COLOURS: dark crimson to deep red at the thick middle, lighter, duller red where it thins out at the edges; painted as OPAQUE flat colours with soft painterly edges, NO outlines, no glow, no blur, no see-through areas (the game itself makes it translucent and mixes it with the river). Where it thins out, show it as broken patches and specks of colour, not as fading transparency.
VIEW: side view, slightly from above: the blood lies FLAT on the river surface, so every shape is squashed (about 4 times wider than tall). The river surface is at the middle of the cell height; the blood is centred horizontally on it.
SHEET LAYOUT: 6 columns x 5 rows = 30 equal cells, each cell about 3 times wider than tall. All rows exactly the same height and all columns exactly the same width. Same spot and same scale in every cell, nothing cut off at the cell edges, a small empty margin around everything, and a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M12. Máu cuộn lên từ dưới nước (fx_bwR1)
```
The FIRST attached image is a screenshot of my 2D side-view game: a samurai on a raft in a river, and the CORPSE of a ninja floating in the water at the bottom right. Use it ONLY for the art style, the water and the SIZE (sizes below are measured against that floating corpse). The SECOND attached image shows the colours of blood in my game; use it ONLY for the colours. Do NOT draw any person, corpse, raft, animal, object, water or scenery.

Create a sprite sheet animation of BLOOD BILLOWING UP FROM UNDER THE WATER to the surface, for a stylised anime action game (not gory, only the blood).
HOW THE GAME USES IT: blood in my river behaves like water foam: it is never one big blob that pops up. Many small and big pieces of blood are born one after another, OVERLAP and MERGE, and together they build up into a big bloody patch; each piece then spreads, thins out and slowly dissolves. The game plays MANY copies of different sheets at the same time, at different places, sizes and mirrored, so this sheet is only ONE PIECE. It must look natural and irregular: organic uneven shapes, ragged soft edges, small separate blobs and specks around it, NO neat symmetric shapes, NO perfect circles, NO flower or star shapes, nothing that looks designed.
- frames 1-6: a dark red cloud swells up from the bottom of the cell, rolling and billowing like smoke
- frames 7-14: it rises up to the surface level as a curling column of blood clouds of different sizes, small puffs breaking off around it
- frames 15-22: at the surface it spreads out flat to both sides into a patch, while the column below thins and breaks into loose puffs
- frames 23-30: the puffs and the surface patch thin out into specks and dissolve; frame 30 is empty
At its biggest it is about as wide as the floating corpse in the first image is long, and about as tall.
MOTION: blood in water moves SLOWLY and softly. Each frame is almost the same as the previous one, the shapes only grow, drift and change by a few pixels per frame; nothing jumps or flickers.
COLOURS: dark crimson to deep red at the thick middle, lighter, duller red where it thins out at the edges; painted as OPAQUE flat colours with soft painterly edges, NO outlines, no glow, no blur, no see-through areas (the game itself makes it translucent and mixes it with the river). Where it thins out, show it as broken patches and specks of colour, not as fading transparency.
VIEW: side view. The river surface is a horizontal level at about 30% from the TOP of the cell (do not draw it). Below that level the blood is UNDER the water: a billowing cloud seen from the side. Where it reaches the surface it spreads out flat along that level (squashed, much wider than tall).
SHEET LAYOUT: 6 columns x 5 rows = 30 equal cells, each cell about as wide as tall. All rows exactly the same height and all columns exactly the same width. Same spot and same scale in every cell, nothing cut off at the cell edges, a small empty margin around everything, and a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```

## M13. Chuỗi bụm máu nhỏ trồi lên (fx_bwR2)
```
The FIRST attached image is a screenshot of my 2D side-view game: a samurai on a raft in a river, and the CORPSE of a ninja floating in the water at the bottom right. Use it ONLY for the art style, the water and the SIZE (sizes below are measured against that floating corpse). The SECOND attached image shows the colours of blood in my game; use it ONLY for the colours. Do NOT draw any person, corpse, raft, animal, object, water or scenery.

Create a sprite sheet animation of A STREAM OF SMALL BLOOD PUFFS rising from under the water to the surface, for a stylised anime action game (not gory, only the blood).
HOW THE GAME USES IT: blood in my river behaves like water foam: it is never one big blob that pops up. Many small and big pieces of blood are born one after another, OVERLAP and MERGE, and together they build up into a big bloody patch; each piece then spreads, thins out and slowly dissolves. The game plays MANY copies of different sheets at the same time, at different places, sizes and mirrored, so this sheet is only ONE PIECE. It must look natural and irregular: organic uneven shapes, ragged soft edges, small separate blobs and specks around it, NO neat symmetric shapes, NO perfect circles, NO flower or star shapes, nothing that looks designed.
- frames 1-8: small dark red puffs of different sizes appear one after another near the bottom of the cell and rise, wobbling, each one leaving a thin trail
- frames 9-20: the puffs keep coming and reach the surface one by one; each one pops open there into a small flat patch, and the patches join into a bigger patch
- frames 21-30: no more new puffs; the trails and the surface patch thin out into specks and dissolve; frame 30 is empty
At its biggest it is about two thirds as wide as the floating corpse in the first image is long.
MOTION: blood in water moves SLOWLY and softly. Each frame is almost the same as the previous one, the shapes only grow, drift and change by a few pixels per frame; nothing jumps or flickers.
COLOURS: dark crimson to deep red at the thick middle, lighter, duller red where it thins out at the edges; painted as OPAQUE flat colours with soft painterly edges, NO outlines, no glow, no blur, no see-through areas (the game itself makes it translucent and mixes it with the river). Where it thins out, show it as broken patches and specks of colour, not as fading transparency.
VIEW: side view. The river surface is a horizontal level at about 30% from the TOP of the cell (do not draw it). Below that level the blood is UNDER the water, seen from the side. Where it reaches the surface it spreads out flat along that level (squashed, much wider than tall).
SHEET LAYOUT: 6 columns x 5 rows = 30 equal cells, each cell about as wide as tall. All rows exactly the same height and all columns exactly the same width. Same spot and same scale in every cell, nothing cut off at the cell edges, a small empty margin around everything, and a clear empty gap between the rows. Background: flat pure green #00FF00 everywhere, no gradient, no grid lines, no borders, no numbers, no labels, no text.
```
