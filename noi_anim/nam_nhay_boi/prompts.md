# Nam: nhảy xuống nước rồi bơi đi (chuyển tiếp ~0.4 giây)
Thay cho đoạn hiện tại: chạm nước vẫn giữ dáng nhảy, chìm xuống rồi đổi đột ngột sang sheet bơi (có bóng mờ).
Khung đầu = khung 16 sheet nhảy (hàng 3, khung thứ 4: sắp chạm đất, kiếm cầm tay). Khung cuối = khung 1 sheet bơi.
Không bấm hướng thì game nối tiếp bằng anim có sẵn bơi -> đứng bơi (namstop).

## C1. Rơi xuống nước -> bơi (nam_wfall, 4x3 = 12 khung, không lặp)
Đính kèm theo thứ tự: 1 = 1_nhay.png (sheet nhảy), 2 = 2_boi.jpg (sheet bơi).
```
The FIRST attached image is the JUMP sprite sheet of my 2D game hero, a chubby smiling samurai (short black hair, dark brown kimono with a small gold crest, gold-and-black belt, grey patterned hakama, sandals): he holds the drawn katana in his right hand pointing back and down while in the air. The SECOND attached image is his SWIMMING sprite sheet: body almost horizontal, facing right, arms paddling in front of him, legs kicking behind, the sheathed katana lying along his back. Use these two sheets as the EXACT reference for his design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE samurai: a grid of 4 columns x 3 rows = 12 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no droplets, no bubbles, no shadow, no ground, no motion lines, no text, no numbers, no UI.
Animation (plays once, QUICKLY): he drops feet-first into deep water, then turns into his swimming stroke.
- Frame 1: EXACTLY the 16th frame of the jump sheet (third row, fourth frame): falling, knees bent, katana in his right hand.
- Frames 2-4: his feet hit the water and he sinks straight down, upright: knees bend deeper, both arms lift up and out for balance, the coat and sleeves flare upward from the sudden stop.
- Frames 5-8: he slides the katana back into the scabbard at his belt, then pushes it around onto his back; at the same time he leans forward and his body starts to tilt from upright toward horizontal, legs swinging back behind him.
- Frames 9-12: his body is now almost horizontal, legs kicking behind, both arms reach forward into his first swimming stroke; frame 12 is EXACTLY frame 1 of the swimming sheet (first row, first frame) so it flows straight into it.
Every frame clearly different from the one before (big, clear steps in the posture, because the game plays these 12 frames in about 0.4 seconds). Draw the WHOLE body in every frame, legs and feet included, never cut or cropped (the game hides the part under water itself). Keep his HEAD at about the same place left-right in every frame; it moves down a little as he sinks and leans forward, but he does not travel across the cell, nothing cropped. Same size (same scale) in every frame as in the two sheets.
```
