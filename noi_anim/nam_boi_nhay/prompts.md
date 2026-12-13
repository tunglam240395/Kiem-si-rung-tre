# Nam: bật từ dưới nước lên nhảy (ngắn, chạy nhanh ~0.3 giây)
Thay cho cú nhún và đổi sheet đột ngột hiện tại (dáng bơi -> dáng nhảy). Bấm nhảy lúc đang đứng bơi dùng B1, lúc đang bơi dùng B2.
Khung cuối của cả 2 sheet = khung 2 của sheet nhảy (đã rời mặt nước, chân co, kiếm cầm tay) để nối thẳng vào sheet nhảy.

## B1. Đứng bơi bật lên nhảy (nam_wjump, 4x3 = 12 khung, không lặp)
Đính kèm theo thứ tự: 1 = 1_dung_boi.png (sheet đứng bơi), 2 = 3_nhay.png (sheet nhảy).
```
The FIRST attached image is the TREADING-WATER sprite sheet of my 2D game hero, a chubby smiling samurai (short black hair, dark brown kimono with a small gold crest, gold-and-black belt, grey patterned hakama, sandals): upright, legs bent, both arms sculling at his sides, katana sheathed at his belt. The SECOND attached image is his JUMP sprite sheet: he holds the drawn katana in his right hand pointing back and down, knees tucked up in mid-air. Use these two sheets as the EXACT reference for his design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE samurai: a grid of 4 columns x 3 rows = 12 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no droplets, no shadow, no ground, no motion lines, no text, no numbers, no UI.
Animation (plays once, VERY QUICKLY, an explosive burst up out of the water, not a slow climb): he goes from treading water to leaping up into his jump.
- Frame 1: EXACTLY frame 1 of the treading-water sheet.
- Frames 2-4: he sinks a little to gather power: knees bend deeper, both arms sweep down hard at his sides, shoulders drop, his body starts to turn to a side view facing right.
- Frames 5-8: he bursts upward: legs kick down and straighten, arms swing up, his body stretches tall; his right hand grabs the katana at his belt and draws it out.
- Frames 9-12: he rises into the air, knees tucking up, katana now in his right hand pointing back and down; frame 12 is EXACTLY frame 2 of the jump sheet (first row, second frame) so it flows straight into it.
Every frame clearly different from the one before (big, clear steps in the posture, because the game plays these 12 frames in about 0.3 seconds). Draw the WHOLE body in every frame, legs and feet included, never cut or cropped (the game hides the part under water itself). Keep his HEAD at about the same place left-right in every frame; he may move up a little as he rises, but he does not travel across the cell, nothing cropped. Same size (same scale) in every frame as in the two sheets.
```

## B2. Đang bơi bật lên nhảy (nam_wjump2, 4x3 = 12 khung, không lặp)
Đính kèm theo thứ tự: 1 = 2_boi.jpg (sheet bơi), 2 = 3_nhay.png (sheet nhảy).
```
The FIRST attached image is the SWIMMING sprite sheet of my 2D game hero, a chubby smiling samurai (short black hair, dark brown kimono with a small gold crest, gold-and-black belt, grey patterned hakama, sandals): body almost horizontal, facing right, arms paddling in front of him, legs kicking behind, the sheathed katana lying along his back. The SECOND attached image is his JUMP sprite sheet: he holds the drawn katana in his right hand pointing back and down, knees tucked up in mid-air. Use these two sheets as the EXACT reference for his design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE samurai: a grid of 4 columns x 3 rows = 12 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no droplets, no shadow, no ground, no motion lines, no text, no numbers, no UI.
Animation (plays once, VERY QUICKLY, like a dolphin leap: he uses his swimming speed to spring forward and up out of the water): he goes from swimming to leaping up into his jump.
- Frame 1: EXACTLY frame 1 of the swimming sheet.
- Frames 2-4: he pulls both arms down and back in one strong stroke, his head and shoulders lift, his legs swing down under him.
- Frames 5-8: his body swings up from horizontal to upright, legs kicking down hard, he springs up and forward; his right hand reaches back, grabs the katana and draws it.
- Frames 9-12: he rises into the air, knees tucking up, katana now in his right hand pointing back and down; frame 12 is EXACTLY frame 2 of the jump sheet (first row, second frame) so it flows straight into it.
Every frame clearly different from the one before (big, clear steps in the posture, because the game plays these 12 frames in about 0.3 seconds). Draw the WHOLE body in every frame, legs and feet included, never cut or cropped (the game hides the part under water itself). Keep his HEAD at about the same place left-right in every frame; he may move up a little as he rises, but he does not travel across the cell, nothing cropped. Same size (same scale) in every frame as in the two sheets.
```
