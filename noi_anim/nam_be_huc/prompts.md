# Nam trên bè bị cá sấu húc (đính kèm mau_nam_dung.png + chuan_ty_le_Nam.png)

Nam luôn quay mặt sang PHẢI (về phía cá sấu), bị bè hất nên lùi / ngã về phía sau (bên TRÁI). Game tự lật hình và tự đẩy Nam đi, nên vẽ tại chỗ.

## N1. Mất thăng bằng, lùi lại (samurai_stagger, 6x3 = 18 khung, không lặp)
```
The first attached image shows my 2D game hero, a samurai, in his IDLE GUARD stance (katana drawn, held in front of him). Use it as the EXACT reference for design, colors, outline style and size: same face, same hair, same dark kimono with gold crests, same white belt, same patterned hakama, same sandals, same katana.
PROPORTIONS (very important): the second attached image is the official size and proportion reference of the samurai. In EVERY frame he must have exactly these proportions: he is about 4 heads tall (top of hair to chin = 1 head), same head size, same face size, same body width, same leg length as the reference. Do not make the head bigger or smaller, do not make him taller, shorter, thinner or fatter in any frame. Draw him at the same scale in every cell.
Create a 2D game sprite sheet of this ONE samurai: a grid of 6 columns x 3 rows = 18 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame, his head and eyes always turned to the RIGHT (never looking back over his shoulder). Plain flat solid #00FF00 green background, no raft, no water, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): he is standing on a raft that is suddenly rammed from the right; the floor jolts under his feet and he LOSES HIS BALANCE and STAGGERS BACKWARD (to the LEFT), then catches himself.
- Frame 1: EXACTLY the idle guard pose of the first reference image.
- Frames 2-4: the jolt: his feet are knocked out a little, his upper body is thrown back, his knees buckle, surprised face, the katana swings up off guard.
- Frames 5-12: he staggers BACKWARD: 3 quick clumsy steps back to the left, his body leaning back, the free arm flung out wide to keep his balance, the sword arm out to the side, wobbling, eyes wide.
- Frames 13-18: he plants his feet, crouches low to steady himself and brings the katana back up into guard; frame 18 is EXACTLY the idle guard pose of the first reference image.
The soles of his feet always touch the same flat floor line (the same height in every cell), except a foot lifted while stepping. Keep him roughly IN PLACE in the cell (the game moves him back itself). Draw the WHOLE body, nothing cropped (leave room for the flailing arms and the sword).
```

## N2. Ngã khỏi mép bè xuống sông (samurai_raftfall, 6x4 = 24 khung, không lặp)
```
The first attached image shows my 2D game hero, a samurai, in his IDLE GUARD stance (katana drawn, held in front of him). Use it as the EXACT reference for design, colors, outline style and size: same face, same hair, same dark kimono with gold crests, same white belt, same patterned hakama, same sandals, same katana.
PROPORTIONS (very important): the second attached image is the official size and proportion reference of the samurai. In EVERY frame he must have exactly these proportions: he is about 4 heads tall (top of hair to chin = 1 head), same head size, same face size, same body width, same leg length as the reference. Do not make the head bigger or smaller, do not make him taller, shorter, thinner or fatter in any frame. Draw him at the same scale in every cell.
Create a 2D game sprite sheet of this ONE samurai: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame, his head and eyes always turned to the RIGHT (never looking back over his shoulder). Plain flat solid #00FF00 green background, no raft, no water, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): he is standing at the very edge of a raft when it is rammed from the right; he is thrown BACKWARD (to the LEFT) off the edge and falls into the river.
- Frame 1: EXACTLY the idle guard pose of the first reference image.
- Frames 2-5: the jolt: his upper body is thrown back, he hops back one step, his back heel finds nothing under it, shocked face, mouth open.
- Frames 6-11: he teeters on one foot, leaning back further and further, BOTH ARMS WINDMILLING wildly to keep his balance (the katana still in his right hand), the other leg kicking up in front of him.
- Frames 12-18: he loses it: he tips over backward and drops, body leaning back about 45 degrees, legs kicking up in front, arms thrown up above his head, hair and kimono sleeves flying UP from the fall, eyes squeezed shut, yelling.
- Frames 19-24: still dropping, he pulls his body more upright again to hit the water seat-first: knees bent up, arms up, the kimono and sleeves flying up; frame 24 = this falling pose, held.
Keep him roughly IN PLACE in the cell (the game moves him and drops him into the water itself, and draws the splash). Draw the WHOLE body, nothing cropped (leave room above for the raised arms and the sword).
```
