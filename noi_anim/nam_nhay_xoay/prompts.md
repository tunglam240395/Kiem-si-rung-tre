# Nam: xoay người giữa không trung khi đang nhảy mà đổi hướng (ngắn, chạy nhanh ~0.25 giây)
Đính kèm theo thứ tự: 1 = 1_nhay.png (sheet nhảy), 2 = 2_xoay_dat.png (sheet xoay người dưới đất, chỉ để tham chiếu cách xoay).

## J1. Xoay người khi đang nhảy (nam_jturn, 4x3 = 12 khung, không lặp)
```
The FIRST attached image is the JUMP sprite sheet of my 2D game hero, a chubby smiling samurai (short black hair, dark brown kimono with a small gold crest, gold-and-black belt, grey patterned hakama, sandals), katana in his right hand pointing back and down, knees tucked up in mid-air. The SECOND attached image is his TURN-AROUND sheet on the ground: he turns from facing right, through a front view, to facing left. Use these two sheets as the EXACT reference for his design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE samurai: a grid of 4 columns x 3 rows = 12 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Plain flat solid #00FF00 green background, no ground, no shadow, no dust, no motion lines, no text, no numbers, no UI.
Animation (plays once, VERY QUICKLY, a snappy twist in mid-air, not a slow spin): while in the air at the top of his jump, he turns his whole body around from facing RIGHT to facing LEFT.
- Frame 1: EXACTLY frame 10 of the jump sheet (second row, fourth frame): facing right, knees tucked, katana back.
- Frames 2-4: he twists his shoulders and hips toward the viewer, kimono sleeves and hem swinging out, the katana swinging round in front of him.
- Frames 5-8: front view in the middle of the turn (like the middle of the ground turn sheet), knees still tucked up, feet off the ground, kimono flaring.
- Frames 9-12: he finishes turning to face LEFT; frame 12 is EXACTLY frame 1 mirrored left-right (same tucked mid-air pose, facing left, katana pointing back and down behind him).
He stays in the air the whole time: knees tucked, feet never touching anything, no landing, no jumping. Every frame clearly different from the one before (big, clear steps, because the game plays these 12 frames in about 0.25 seconds). Keep his HEAD and body at the same place in every frame (he turns on the spot, he does not travel across the cell or move up/down), nothing cropped. Same size (same scale) in every frame as in the jump sheet.
```
