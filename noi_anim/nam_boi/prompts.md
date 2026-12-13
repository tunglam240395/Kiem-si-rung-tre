# Nam: dáng chuyển giữa đứng bơi và bơi (ngắn, chạy nhanh ~0.3 giây)
Đính kèm theo thứ tự: 1 = 1_dung_boi.png (sheet đứng bơi), 2 = 2_boi.jpg (sheet bơi).

## S1. Đứng bơi chuyển sang bơi (nam_go, 4x3 = 12 khung, không lặp)
```
The FIRST attached image is the TREADING-WATER sprite sheet of my 2D game hero, a chubby smiling samurai (short black hair, dark brown kimono with a small gold crest, gold-and-black belt, grey patterned hakama, sandals): upright, legs bent, both arms sculling at his sides. The SECOND attached image is his SWIMMING sprite sheet: body almost horizontal, arms paddling in front of him, legs kicking behind, the sheathed katana lying along his back. Use these two sheets as the EXACT reference for his design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE samurai: a grid of 4 columns x 3 rows = 12 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once, VERY QUICKLY, it must feel like an instant push-off, not a slow change): he goes from treading water upright to swimming toward the right.
- Frame 1: EXACTLY frame 1 of the treading-water sheet.
- Frames 2-4: he leans forward hard, both arms swing forward, his legs push back in one strong kick.
- Frames 5-8: his body tips forward fast to almost horizontal, head and shoulders lowering to the swimming height, arms reaching out in front, legs stretching out behind.
- Frames 9-12: his first paddle stroke, legs kicking; frame 12 is EXACTLY frame 1 of the swimming sheet so it flows straight into it.
Every frame clearly different from the one before (big, clear steps in the posture, because the game plays these 12 frames in about 0.3 seconds). Draw the WHOLE body (the game hides the part under water itself). Keep his HEAD at about the same place in every frame (it only moves forward a little and lowers to the swimming height), he does not travel across the cell, nothing cropped. Same size (same scale) in every frame as in the two sheets.
```

## S2. Bơi chuyển sang đứng bơi (nam_stop, 4x3 = 12 khung, không lặp)
```
The FIRST attached image is the TREADING-WATER sprite sheet of my 2D game hero, a chubby smiling samurai (short black hair, dark brown kimono with a small gold crest, gold-and-black belt, grey patterned hakama, sandals): upright, legs bent, both arms sculling at his sides. The SECOND attached image is his SWIMMING sprite sheet: body almost horizontal, arms paddling in front of him, legs kicking behind, the sheathed katana lying along his back. Use these two sheets as the EXACT reference for his design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE samurai: a grid of 4 columns x 3 rows = 12 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once, VERY QUICKLY, a short brake, not a slow change): he stops swimming and comes up into treading water upright.
- Frame 1: EXACTLY frame 1 of the swimming sheet.
- Frames 2-4: he stops paddling, both arms sweep out wide and down to brake, the body still glides forward a little.
- Frames 5-8: he pulls his knees under him and his upper body swings UP to upright, head and shoulders rising to the treading height.
- Frames 9-12: arms settle into sculling at his sides, legs bent below, a small soft bob; frame 12 is EXACTLY frame 1 of the treading-water sheet so it flows straight into it.
Every frame clearly different from the one before (big, clear steps in the posture, because the game plays these 12 frames in about 0.3 seconds). Draw the WHOLE body including the legs (the game hides the part under water itself). Keep his HEAD at about the same place in every frame (it only rises to the treading height), he does not travel across the cell, nothing cropped (leave room below for the legs). Same size (same scale) in every frame as in the two sheets.
```
