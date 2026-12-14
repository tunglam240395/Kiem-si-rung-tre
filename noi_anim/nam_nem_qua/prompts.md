# Nam ném quạ (thay anim qthrow cũ)
Cầm quạ, giữ nút chém: Q1 giơ quạ lên lấy đà, xong thì lặp Q2 (gồng giữ đà). Nhả nút chém: Q3 ném rất mạnh rồi về thế thủ.
Khung cuối Q1 = khung 1 Q2 = khung 1 Q3 (cùng một dáng gồng lấy đà). Khung cuối Q3 = khung 1 sheet thủ thế.
Quạ rời tay ở khung 6 của Q3: từ khung đó không vẽ quạ nữa (game tự vẽ con quạ bay đi).

## Q1. Giơ quạ lấy đà (nam_qwind, 4x3 = 12 khung, không lặp)
Đính kèm theo thứ tự: 1 = 1_cam_qua.png (sheet đứng cầm quạ), 2 = 2_thu_the.png (sheet thủ thế).
```
The FIRST attached image is a sprite sheet of my 2D game hero, a chubby smiling samurai (short black hair, dark brown kimono with a small gold crest, white belt, grey patterned hakama, sandals), standing and holding a DEAD CROW by its feet in his front hand (the crow hangs upside down, black-blue feathers, X eyes), his katana drawn in his back hand pointing down behind him. The SECOND attached image is his fighting-stance sheet (low wide stance, katana held in both hands in front). Use these two sheets as the EXACT reference for his design, the crow, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE samurai with the dead crow: a grid of 4 columns x 3 rows = 12 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no shadow, no ground, no motion lines, no text, no numbers, no UI.
Animation (plays once, like a baseball pitcher's wind-up, building power for a huge throw):
- Frame 1: EXACTLY frame 1 of the first sheet (standing, crow hanging from his front hand).
- Frames 2-5: he steps his front foot forward into a wide stance and starts to swing the crow back and up behind him, his body turning away (shoulders twisting back), weight shifting onto his back leg.
- Frames 6-9: the crow rises high over and behind his head, his throwing arm bends back fully, his chest opens toward the viewer, his back knee bends deep, his free hand with the katana stretches forward and low for balance; the crow's wings flop open from the swing.
- Frames 10-12: he settles into the fully coiled wind-up pose: crow held high behind his head, body leaning far back, front leg extended, a determined grin; frame 12 is the final held pose.
Every frame clearly different from the one before (big, clear steps, because the game plays these 12 frames in about 0.4 seconds). Draw the WHOLE body and the whole crow in every frame, never cut or cropped. Keep his FEET on the same ground line in every frame and his body around the same place in the cell (the crow may rise up to the top of the cell, nothing cropped). Same size (same scale) in every frame as in the two sheets.
```

## Q2. Gồng giữ đà (nam_qhold, 4x3 = 12 khung, LẶP)
Đính kèm theo thứ tự: 1 = sheet Q1 vừa vẽ, 2 = 1_cam_qua.png.
```
The FIRST attached image is a wind-up sprite sheet of my 2D game hero (a chubby smiling samurai holding a dead crow, katana in his other hand); its LAST frame is the fully coiled pose: crow held high behind his head, body leaning far back, front leg extended. The SECOND attached image shows the same samurai and crow standing. Use them as the EXACT reference for his design, the crow, colors, outline style, proportions and size.
Create a 2D game sprite sheet: a grid of 4 columns x 3 rows = 12 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no shadow, no ground, no motion lines, no text, no numbers, no UI.
Animation (a SEAMLESS LOOP, he holds the wind-up while charging power, ready to explode): every frame is the coiled pose of the LAST frame of the first sheet, frame 1 EXACTLY that frame. Over the loop his whole body trembles with tension: he sinks a little deeper and pulls the crow a little further back, then eases back, his shoulders and the crow shake slightly, the crow's limp wings and head sway, the coat sleeves and hakama flutter as if charged with energy, his grin tightens, eyes fixed forward. Small but clearly visible changes between frames; frame 12 flows smoothly back into frame 1.
Draw the WHOLE body and the whole crow in every frame, never cut or cropped. FEET stay exactly on the same ground line and in the same place in every frame. Same size (same scale) in every frame as in the reference.
```

## Q3. Ném thật mạnh (nam_qhurl, 4x4 = 16 khung, không lặp)
Đính kèm theo thứ tự: 1 = sheet Q1 vừa vẽ, 2 = 2_thu_the.png (sheet thủ thế).
```
The FIRST attached image is a wind-up sprite sheet of my 2D game hero (a chubby smiling samurai holding a dead crow, katana in his other hand); its LAST frame is the fully coiled pose: crow held high behind his head, body leaning far back, front leg extended. The SECOND attached image is his fighting-stance sheet (low wide stance, katana held in both hands in front). Use them as the EXACT reference for his design, the crow, colors, outline style, proportions and size.
Create a 2D game sprite sheet: a grid of 4 columns x 4 rows = 16 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no shadow, no ground, no motion lines, no speed lines, no text, no numbers, no UI.
Animation (plays once, an EXPLOSIVE, very powerful overhand throw, like a javelin thrower at full force):
- Frame 1: EXACTLY the last frame of the first sheet (coiled wind-up, crow high behind his head).
- Frames 2-5: he explodes forward: hips and shoulders whip around toward the right, his back foot drives off the ground, his throwing arm whips up and over his head, the crow is pulled forward over his shoulder, his face fierce and shouting.
- Frame 6: the moment of release: throwing arm fully stretched forward and up at shoulder height, hand open, the crow JUST leaving his fingertips in front of him.
- From frame 7 to frame 16 the crow is GONE: do NOT draw the crow at all (the game draws the flying crow itself).
- Frames 7-10: huge follow-through: his throwing arm swings down across his body, he lunges deep forward onto his front leg, his back leg lifts off behind him, the coat and sleeves whip forward from the force.
- Frames 11-16: he recovers: back foot comes down, he brings the katana in front with both hands and settles into his fighting stance; frame 16 is EXACTLY frame 1 of the second sheet (the fighting stance) so it flows straight into it.
Every frame clearly different from the one before (big, clear steps, because the game plays these 16 frames in about 0.5 seconds). Draw the WHOLE body in every frame, never cut or cropped. Keep his FEET on the same ground line, and keep his body around the same place in the cell (he lunges forward a little but nothing is cropped). Same size (same scale) in every frame as in the two sheets.
```

## Q4. Nối giơ quạ -> gồng giữ (nam_qbridge, 4x3 = 12 khung, không lặp)
Vì sao cần: khung cuối Q1 (quạ giơ cao trên đầu, người ngả ra sau) và khung 1 Q2 (quạ thõng sau vai, người đứng thẳng hơn) hoạ sĩ vẽ khác dáng nhau, game đang hoà chuyển 0.12s nên vẫn thấy hai hình chồng một chút. Sheet này nối thẳng hai dáng đó.
Đính kèm theo thứ tự: 1 = 3_qwind_khung_cuoi.png, 2 = 4_qhold_khung_dau.png.
```
The FIRST attached image is one frame of my 2D game hero, a chubby smiling samurai (short black hair, dark brown kimono with a small gold crest, white belt, grey patterned hakama, sandals) in a wide stance, holding a DEAD CROW high over his head in his back hand, body leaning back, katana in his front hand pointing forward and down. The SECOND attached image is the same samurai a moment later: same wide stance, the crow now lowered and hanging behind his shoulder, body more upright, ready to throw. Use these two images as the EXACT reference for his design, the crow, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE samurai with the dead crow: a grid of 4 columns x 3 rows = 12 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no shadow, no ground, no motion lines, no text, no numbers, no UI.
Animation (plays once, a smooth in-between from the first image to the second):
- Frame 1: EXACTLY the first attached image.
- Frames 2-11: the crow swings down from over his head to behind his shoulder in an even arc, his throwing arm bends and lowers, his body straightens up from leaning back, his feet stay planted, the crow's wings and head sway with the motion.
- Frame 12: EXACTLY the second attached image.
Each frame is a small even step between the two images (no extra poses, no overshoot). Draw the WHOLE body and the whole crow in every frame, never cut or cropped. FEET stay exactly on the same ground line and in the same place in every frame. Same size (same scale) in every frame as in the two images.
```
