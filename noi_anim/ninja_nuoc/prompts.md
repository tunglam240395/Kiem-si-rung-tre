# Ninja nước + Nam chém khi bơi
Ninja nước (W1–W6): đính kèm mau_ninja_nuoc.jpg.
Nam chém khi bơi (N1): đính kèm 1) mau_nam_boi_dung.png, 2) chuan_ty_le_Nam.png.
Vẽ cả người, kể cả phần dưới nước, và KHÔNG vẽ nước: game tự cắt phần chìm, tự vẽ mặt nước, sóng và té nước.
Nam chém từ bè / cầu tàu: dùng đòn chém xuống (slashd) có sẵn, không cần vẽ thêm.

## W1. Bơi đứng tại chỗ (nn_idle, 6x5 = 30 khung, lặp)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 5 rows = 30 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground, no text, no numbers, no UI.
Animation: a seamless LOOP of the ninja TREADING WATER in place, upright, ready to fight: legs slowly kicking (scissor kicks) below, his free left arm sculling calmly at waist height, his right hand holding the short sword ready in front of his chest, blade pointing forward. Eyes on the enemy to the right. His head and shoulders bob up and down very slightly, the red sash ends float and sway softly as if in water. Frame 30 must flow back into frame 1.
Draw the WHOLE body including the legs (the game will hide the part under water itself). The water surface will be at his chest: keep his CHEST at the same height in every cell (only the tiny bob), same horizontal position, nothing cropped.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W2. Bơi ngang (nn_swim, 6x5 = 30 khung, lặp)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 5 rows = 30 frames, equal-size cells (cells wider than tall, about 3:2), read left-to-right, top-to-bottom. Side view, the ninja swims toward the RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground, no text, no numbers, no UI.
Animation: a seamless LOOP of the ninja SWIMMING FAST and low like a predator: body almost horizontal, head and upper back just at the surface level, strong powerful front-crawl strokes with his LEFT arm, his RIGHT hand keeps the short sword pressed along his forearm (blade backward) so it never gets in the way, legs doing a fast flutter kick behind, the red sash ends trailing behind him. Head stays low and forward, eyes looking ahead. Frame 30 must flow back into frame 1.
Draw the WHOLE body (the game will hide the part under water itself). Keep his body centered in the cell: the HEAD and UPPER BACK stay at the same height in every cell, he does not travel across the cell (the game moves him itself), nothing cropped.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W3. Chém trong nước (nn_attack, 6x4 = 24 khung, không lặp)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells wider than tall, about 3:2), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame; his enemy is to the RIGHT. Plain flat solid #00FF00 green background, no water, no splashes, no slash trail, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): frames 1-3 treading water upright, sword ready in front of his chest. Frames 4-8: he sinks a little, coils his body and pulls the sword back over his left shoulder, legs kicking hard to push up. Frames 9-12: he SURGES UP out of the water to the waist and lunges forward, swinging the short sword in a fast wide HORIZONTAL slash from left to right in front of him, arm fully extended at the end. Frames 13-16: follow-through, body twisted, sword pointing right and down. Frames 17-24: he drops back down to chest height and returns smoothly to the same treading-water ready pose as frame 1 (frame 24 = frame 1 pose).
Draw the WHOLE body including the legs (the game will hide the part under water itself). He stays at the same horizontal position in the cell; only the up-and-down surge changes his height. Nothing cropped: the whole body and the sword always fit inside the cell.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W4. Trồi lên khỏi nước — lúc xuất hiện (nn_rise, 6x3 = 18 khung, không lặp)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 3 rows = 18 frames, equal-size cells (cells taller than wide, about 3:4), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): he rises from deep under water to the surface. Frames 1-4: he is low in the cell, body upright and tucked, rising fast with a strong kick, sword held close to his chest, the red sash ends streaming downward. Frames 5-10: he shoots upward to the top position, head and shoulders and chest high, arms opening, shaking his head once. Frames 11-18: he settles into the treading-water ready pose: chest at the surface height, sword ready in front of his chest, legs kicking (frame 18 = the same pose as a treading-water loop).
Draw the WHOLE body (the game will hide the part under water itself). He stays at the same horizontal position in the cell; frames 1-4 are drawn LOWER in the cell, the final pose has his chest about one third from the top of the cell. Nothing cropped.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W5. Trúng đòn trong nước (nn_hurt, 4x4 = 16 khung, không lặp)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 4 columns x 4 rows = 16 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame; the attacker is to the RIGHT. Plain flat solid #00FF00 green background, no water, no splashes, no blood, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): frame 1 treading water upright, sword ready. Frames 2-5: a hit lands on his chest, his head snaps back, his body jerks backward (to the LEFT) and tilts back, arms flung out, he sinks a little lower. Frames 6-12: he recovers, kicks back up, shakes his head, pulls the sword back in front of his chest. Frames 13-16: back to the same treading-water ready pose as frame 1.
Draw the WHOLE body including the legs (the game will hide the part under water itself). Keep him at the same horizontal position in the cell (the game pushes him back itself); his chest stays near the same height except the small sink. Nothing cropped.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W6. Chết — xác nổi trên sông (nn_death, 6x4 = 24 khung, không lặp)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells wider than tall, about 2:1), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in frame 1; the attacker is to the RIGHT. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): frame 1 treading water upright, sword ready. Frames 2-4: a slash hits him, his head snaps back, a short comic-style blood splash with a few red droplets (cel-shaded, bold, not realistic gore), the sword slips out of his hand and falls away out of the cell. Frames 5-10: he goes limp, his body slowly tips FORWARD (toward the right) and falls flat onto the water. Frames 11-18: he settles FLOATING FACE DOWN, completely horizontal: back, back of the head and the backs of his legs on top, arms hanging loosely down at his sides, the red sash ends spreading out and drifting. Frames 19-24: exactly the same still floating body (only the sash ends drift very slightly).
IMPORTANT for the floating frames: the body is lying perfectly horizontal at ONE fixed height in the cell (the game puts the water surface along his back and bobs him itself). Keep him horizontally centered in the cell. Nothing cropped: the whole lying body fits inside the cell.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## N1. Nam chém khi bơi (samurai_swimslash, 6x4 = 24 khung, không lặp)
```
The first attached image shows my 2D game hero, a samurai, TREADING WATER (the upright swimming pose). Use it as the EXACT reference for design, colors, outline style and size: same face, same hair, same dark kimono with gold crests, same patterned hakama, same sandals, same katana in its sheath at his left hip.
PROPORTIONS (very important): the second attached image is the official size and proportion reference of the samurai. In EVERY frame he must have exactly these proportions: he is about 4 heads tall (top of hair to chin = 1 head), same head size, same face size, same body width, same leg length as the reference. Do not make the head bigger or smaller, do not make him taller, shorter, thinner or fatter in any frame. Draw him at the same scale in every cell.
Create a 2D game sprite sheet of this ONE samurai: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells wider than tall, about 3:2), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame; his enemy is to the RIGHT. Plain flat solid #00FF00 green background, no water, no splashes, no slash trail, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): frames 1-2 treading water exactly like the first reference image (sword sheathed). Frames 3-6: his right hand grabs the katana hilt, left hand holds the sheath, legs kick hard and he rises a little out of the water. Frames 7-10: a fast DRAW-AND-CUT: he pulls the katana out of the sheath and in the same motion swings it in a wide HORIZONTAL slash from left to right across the front of his chest, arm fully extended forward at the end, determined face. Frames 11-14: follow-through, blade pointing right, body twisted. Frames 15-20: he brings the blade back and slides the katana back into the sheath at his hip. Frames 21-24: he sinks back to the same treading-water pose as frame 1 (frame 24 = frame 1 pose).
Draw the WHOLE body including the legs (the game will hide the part under water itself). The water surface will be at his chest: keep his chest near the same height in every cell (only the small rise), same horizontal position, nothing cropped: the whole body and the katana always fit inside the cell.
```

# Đợt 2: ninja nước nhảy lên bè chiến đấu (đính kèm mau_ninja_nuoc.jpg)

## W7. Nhảy từ nước lên bè (nn_jumpup, 6x4 = 24 khung)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells taller than wide, about 3:4), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no raft, no shadow, no ground line, no text, no numbers, no UI, no other characters.
Animation (plays once): he LEAPS OUT OF THE WATER up onto a raft. Frames 1-4: treading water upright, sword ready in front of his chest, then he sinks a little and coils (gathering power). Frames 5-8: he EXPLODES upward, body stretched straight up, arms swinging up, legs kicking, the red sash ends streaming down. Frames 9-14: in the air he tucks his knees to his chest and does ONE fast forward somersault, sword held safely along his forearm. Frames 15-18: he untucks, legs reaching down for the landing, arms out for balance. Frames 19-21: he LANDS on his feet in a deep crouch, one hand touching the floor. Frames 22-24: he rises into the fighting guard stance of the reference image (frame 24 = the guard pose).
Draw the WHOLE body in every frame. Keep him horizontally CENTERED in every cell (the game moves him sideways and upward itself). Frames 1-4 are drawn LOW in the cell, the airborne frames higher, and from frame 19 his feet are on one ground line near the bottom of the cell. Nothing cropped.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W8. Đứng thủ thế trên bè (nn_stand, 6x5 = 30 khung, lặp)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 5 rows = 30 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no raft, no shadow, no ground line, no text, no numbers, no UI, no other characters.
Animation: a seamless LOOP of the ninja standing in the low fighting GUARD STANCE of the reference image, slightly dripping wet: breathing in and out, shoulders rising and falling, knees bouncing very slightly, the sword hand making small ready movements, the free hand open like a claw, the red sash ends swaying a little. A few small water drops fall from his arms and sash ends (tiny, light blue, simple). Eyes always on the enemy to the right. Frame 30 must flow back into frame 1.
Keep him IN PLACE (the game moves him itself): feet always on the same ground line near the bottom of the cell, same horizontal position, nothing cropped.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W9. Chạy trên bè (nn_run, 6x4 = 24 khung, lặp)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells wider than tall, about 4:3), read left-to-right, top-to-bottom. Side view, the ninja runs toward the RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no raft, no shadow, no ground line, no text, no numbers, no UI, no other characters.
Animation: a seamless LOOP of a fast, low ninja RUN: body leaning forward, sword held low and back in his right hand (blade pointing backward), the free arm swinging, quick light steps, the red sash ends flying behind him. Exactly 2 full steps (left foot, right foot) in the 24 frames; frame 24 must flow back into frame 1.
Keep him IN PLACE (running on the spot, the game moves him itself): feet touch the same ground line near the bottom of the cell, same horizontal position, nothing cropped.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W10. Chém trên bè (nn_slash, 6x4 = 24 khung)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells wider than tall, about 3:2), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame; his enemy is to the RIGHT. Plain flat solid #00FF00 green background, no water, no splashes, no raft, no shadow, no ground line, no text, no numbers, no UI, no other characters. No slash trail.
Animation (plays once): frames 1-2 guard stance of the reference image. Frames 3-8: wind-up: he steps back a little, twists his body and raises the short sword high over his left shoulder. Frames 9-12: a fast LUNGING DIAGONAL SLASH from high left to low right: a big step forward with the front foot, the arm fully extended at the end, the blade pointing forward and down. Frames 13-16: follow-through, body low and twisted. Frames 17-24: he pulls the front foot back and returns smoothly to the guard stance (frame 24 = frame 1 pose).
Feet always on the same ground line near the bottom of the cell; his back foot stays at the same horizontal position in every frame (only the lunge step moves forward and back). Nothing cropped: the whole body and the sword always fit inside the cell.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W11. Trúng đòn khi đứng (nn_shurt, 4x4 = 16 khung)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 4 columns x 4 rows = 16 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame; the attacker is to the RIGHT. Plain flat solid #00FF00 green background, no water, no splashes, no raft, no shadow, no ground line, no text, no numbers, no UI, no other characters. No blood.
Animation (plays once): frame 1 guard stance of the reference image. Frames 2-5: a hit lands on his chest: his head snaps back, his upper body bends backward, arms flung out, one foot slides back. Frames 6-12: he catches his balance, shakes his head, brings the sword back in front of him. Frames 13-16: back to the same guard stance as frame 1.
Keep him IN PLACE (the game moves him itself): feet always on the same ground line near the bottom of the cell, same horizontal position, nothing cropped.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

## W12. Chết trên bè: văng ngã khỏi bè xuống sông (nn_sdeath, 6x4 = 24 khung)
```
The attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells about square), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in frame 1; the attacker is to the RIGHT. Plain flat solid #00FF00 green background, no water, no splashes, no raft, no shadow, no ground line, no text, no numbers, no UI, no other characters.
Animation (plays once): frame 1 guard stance of the reference image. Frames 2-4: a slash hits his chest, his head snaps back, a short comic-style blood splash with a few red droplets (cel-shaded, bold, not realistic gore), the sword flies out of his hand and out of the cell. Frames 5-10: he staggers BACKWARD (to the LEFT) two steps, arms flailing, losing balance. Frames 11-16: his feet leave the ground and he falls backward through the air, body tilting, then twisting around in the air. Frames 17-24: still falling, he turns so he is FACE DOWN and almost horizontal, arms and legs loose, ready to hit the water flat on his belly (frame 24 = horizontal face-down body, the same position as a body floating face down).
IMPORTANT: keep him horizontally CENTERED in every cell (the game moves him off the raft and down into the river itself). Frames 1-10: feet on the same ground line near the bottom of the cell; frames 11-24: the falling body drawn at the middle height of the cell. Nothing cropped.
Same character size in every frame, exactly the size and proportions of the reference (same head size, same body length).
```

# Đợt 3: anim trung gian của ninja nước (đính kèm theo thứ tự: mau_ninja_nuoc.jpg → wninja_idle.jpg (sheet bơi đứng W1) → wninja_swim.jpg (sheet bơi W2))
Khung đầu / khung cuối phải trùng đúng khung 1 của sheet bơi đứng / bơi, game ghép khớp vị trí và cỡ.

## W13. Bơi đứng chuyển sang bơi (nn_go, 3x6 = 18 khung, không lặp)
```
The FIRST attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size. The SECOND attached image is his TREADING-WATER sprite sheet (upright, sword ready in front of his chest) and the THIRD his SWIMMING sprite sheet (body almost horizontal, front crawl, sword pressed along his right forearm). Keep exactly the same size and look as these two sheets.
Create a 2D game sprite sheet of this ONE ninja: a grid of 3 columns x 6 rows = 18 frames, equal-size cells (cells wider than tall, about 3:2), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): the ninja goes from treading water upright to swimming off fast toward the right, a smooth continuous change of posture.
- Frame 1: EXACTLY frame 1 of the treading-water sheet.
- Frames 2-6: he leans forward, turns the short sword back along his right forearm (blade backward), his free left arm reaches forward, his legs start a strong kick behind.
- Frames 7-12: his body tips forward to almost horizontal, head and upper back sinking to the surface level, the left arm pulls through the first big crawl stroke, the red sash ends start to trail behind.
- Frames 13-18: the legs go into a fast flutter kick, the body stretches out; frame 18 is EXACTLY frame 1 of the swimming sheet so it flows straight into it.
Draw the WHOLE body (the game hides the part under water itself). Keep his HEAD at about the same place in every frame (it only moves forward a little and lowers to the swimming height), he does not travel across the cell, nothing cropped. Same size (same scale) in every frame as in the two sheets.
```

## W14. Bơi chuyển sang bơi đứng (nn_stop, 3x6 = 18 khung, không lặp)
```
The FIRST attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size. The SECOND attached image is his TREADING-WATER sprite sheet (upright, sword ready in front of his chest) and the THIRD his SWIMMING sprite sheet (body almost horizontal, front crawl, sword pressed along his right forearm). Keep exactly the same size and look as these two sheets.
Create a 2D game sprite sheet of this ONE ninja: a grid of 3 columns x 6 rows = 18 frames, equal-size cells (cells wider than tall, about 3:2), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): the ninja stops swimming and comes up into treading water upright, ready to fight, like braking in the water.
- Frame 1: EXACTLY frame 1 of the swimming sheet.
- Frames 2-6: he stops the crawl stroke, the body still glides forward a little, his left arm sweeps out wide to brake.
- Frames 7-12: he pulls his knees under him, his upper body swings UP to upright, head and shoulders rising above the surface level, the legs start scissor kicks below, the red sash ends float down.
- Frames 13-18: he turns the short sword forward and brings it up in front of his chest, the left arm sculls at waist height, a small soft bob; frame 18 is EXACTLY frame 1 of the treading-water sheet so it flows straight into it.
Draw the WHOLE body including the legs (the game hides the part under water itself). Keep his HEAD at about the same place in every frame (it only rises to the treading height), he does not travel across the cell, nothing cropped (leave room below for the legs). Same size (same scale) in every frame as in the two sheets.
```

## W15. Xoay người dưới nước, từ quay PHẢI sang quay TRÁI (nn_turn, 3x6 = 18 khung, không lặp)
```
The FIRST attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size. The SECOND attached image is his TREADING-WATER sprite sheet (upright, sword ready in front of his chest): he is ALWAYS treading water upright, exactly like in that sheet. Keep exactly the same size and look.
Create a 2D game sprite sheet of this ONE ninja: a grid of 3 columns x 6 rows = 18 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): treading water upright, the ninja TURNS AROUND IN PLACE from facing RIGHT to facing LEFT, turning TOWARD THE VIEWER (his chest and face come round to the front in the middle of the turn).
- Frame 1: EXACTLY frame 1 of the treading-water sheet, facing RIGHT.
- Frames 2-6: his head turns first toward us, the shoulders follow, his free left arm sweeps the water to push the turn, the legs kick to the side, the sword stays ready in front of him.
- Frames 7-12: the middle of the turn: he faces the viewer (front view of the masked face and bare chest), the sword held across in front of him, the red sash ends swinging round.
- Frames 13-17: he keeps turning until he faces LEFT, the legs settle into scissor kicks.
- Frame 18: EXACTLY frame 1 of the treading-water sheet but MIRRORED, facing LEFT (the sword in the hand toward the left, ready in front of his chest).
The motion is smooth and continuous. Draw the WHOLE body including the legs (the game hides the part under water itself: the water surface is at his chest). Keep his CHEST at the same height and the same place in every frame, nothing cropped. Same size (same scale) in every frame as in the treading-water sheet.
```

## W16. Chết ngửa mặt (nn_death2, 6x4 = 24 khung, không lặp)
Đính kèm: mau_ninja_nuoc.jpg -> wninja_idle.jpg -> wninja_death.jpg
```
The FIRST attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size. The SECOND attached image is his TREADING-WATER sprite sheet (upright, sword ready in front of his chest). The THIRD is his existing death sheet (he falls forward and floats FACE DOWN): this new death must look DIFFERENT from it.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells wider than tall, about 3:2), read left-to-right, top-to-bottom. Side view, at the start he FACES RIGHT. Plain flat solid #00FF00 green background, no water, no splashes, no blood, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): he is slashed across the chest from the right and dies falling BACKWARD, ending floating FACE UP.
- Frame 1: EXACTLY frame 1 of the treading-water sheet.
- Frames 2-6: the hit snaps his head and chest back, his arms fly up and out, the short sword slips out of his hand and tumbles away to the left (it stays inside the cell, then is gone from frame 8 on, it sank).
- Frames 7-12: he arches back and tips over backward to the left, his legs swing up in front, the red sash ends whip up.
- Frames 13-18: he lands lying on his back, body horizontal, head to the LEFT, feet to the right, face and chest turned UP to the sky, arms spread out to the sides, the sash ends spread loosely.
- Frames 19-24: he floats limp on his back, almost still: only a very small rise and fall of the body, fingers and sash ends drifting a little. Frame 24 is almost the same as frame 19.
The water surface is at his CHEST height in frame 1 (do not draw it): when he lies on his back his chest, face and knees are at that same height. Draw the WHOLE body (the game hides the part under water itself). His chest stays near the same place in the cell, he does not travel across the cell, nothing cropped. Same size (same scale) in every frame as in the treading-water sheet.
```

## W17. Chết chìm (nn_death3, 6x4 = 24 khung, không lặp)
Đính kèm: mau_ninja_nuoc.jpg -> wninja_idle.jpg -> wninja_death.jpg
```
The FIRST attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size. The SECOND attached image is his TREADING-WATER sprite sheet (upright, sword ready in front of his chest). The THIRD is his existing death sheet (he falls forward and floats FACE DOWN): this new death must look DIFFERENT from it.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells TALLER than wide, about 2:3, with lots of empty room at the BOTTOM), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT. Plain flat solid #00FF00 green background, no water, no bubbles, no blood, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): he is stabbed in the stomach and SINKS straight down under the water.
- Frame 1: EXACTLY frame 1 of the treading-water sheet, placed in the UPPER part of the cell.
- Frames 2-7: he doubles over, both hands clutch his stomach, the short sword drops from his hand and falls straight down (it keeps falling below him and leaves the bottom of the cell by frame 10), his head bows forward.
- Frames 8-16: his legs stop kicking and hang limp, the whole body goes slack and slowly moves DOWN the cell, slightly curled, head bowed, the red sash ends float UP above him.
- Frames 17-22: he keeps sinking slowly, his body tilts limp, one arm drifts up above his head, the hand last.
- Frames 23-24: he is deep at the bottom part of the cell, small slow drift, the arm still up.
IMPORTANT: the water surface is at his CHEST height in frame 1 (do not draw it). He sinks straight DOWN (no sideways travel): by frame 12 his hood is below that height, by frame 18 even his raised hand is below it. Draw the WHOLE body in every frame (the game hides and tints the part under water itself), nothing cropped. Same size (same scale) in every frame as in the treading-water sheet.
```

## W18. Chết xoay người, nổi nghiêng duỗi người (nn_death4, 6x4 = 24 khung, không lặp)
Đính kèm: mau_ninja_nuoc.jpg -> wninja_idle.jpg -> wninja_death.jpg
```
The FIRST attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size. The SECOND attached image is his TREADING-WATER sprite sheet (upright, sword ready in front of his chest). The THIRD is his existing death sheet (he falls forward and floats FACE DOWN): this new death must look DIFFERENT from it.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells wider than tall, about 3:2), read left-to-right, top-to-bottom. Side view, at the start he FACES RIGHT. Plain flat solid #00FF00 green background, no water, no splashes, no blood, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): a strong slash to the shoulder SPINS him around, and he collapses sideways, ending floating ON HIS SIDE like a dead body: stretched out and completely limp.
- Frame 1: EXACTLY frame 1 of the treading-water sheet.
- Frames 2-5: the hit jerks his right shoulder back, the short sword flies out of his hand up and away to the right (it leaves the cell by frame 6).
- Frames 6-11: the blow spins him round TOWARD THE VIEWER and past, a full half turn, arms flung loose, the red sash ends swirling around him, his legs going limp.
- Frames 12-16: he slumps and topples sideways to the right, his upper body falling onto the water.
- Frames 17-20: he lies on his side, body horizontal and STRETCHED OUT, head to the RIGHT, legs straight and loose (NOT bent, NOT drawn up), feet slightly lower than the hips as if sinking a little, both arms hanging limp and heavy down into the water, the head lolling down, the side of his masked face visible, eyes closed. No muscle tension anywhere, like a lifeless body drifting.
- Frames 21-24: he floats limp on his side, almost still: only a very small rise and fall, the sash ends and fingers drifting a little. The legs stay straight and loose. Frame 24 is almost the same as frame 21.
The water surface is at his CHEST height in frame 1 (do not draw it): when he lies on his side, his shoulder, hip and the side of his head are at that same height; the hanging arms and the feet are a little below it. Draw the WHOLE body (the game hides the part under water itself). His chest stays near the same place in the cell, he does not travel across the cell, nothing cropped. Same size (same scale) in every frame as in the treading-water sheet.
```

## W19. Đang đứng trên bè bị chém, ngã văng xuống nước rồi trồi lên bơi đứng (nn_raftfall, 6x4 = 24 khung, không lặp)
Bản 2: bản 1 bị AI cắt cụt chân ở các khung trong nước (game phủ lớp nước trong suốt nên chỗ cụt lộ ra) -> nhấn mạnh vẽ đủ chân mọi khung.
Đính kèm: mau_ninja_nuoc.jpg -> wninja_stand.jpg -> wninja_idle.jpg
```
The FIRST attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size. The SECOND attached image is his STANDING sprite sheet (fighting stance on a wooden raft). The THIRD is his TREADING-WATER sprite sheet: upright, sword ready in front of his chest, and his FULL LEGS drawn below him, knees bent, kicking. Keep exactly the same size and look as these sheets.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, he FACES RIGHT in every frame. Plain flat solid #00FF00 green background, no raft, no water, no water line, no splashes, no blood, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): he is standing on the edge of a raft, gets slashed from the right (he SURVIVES), is knocked backward off the raft, falls into the river, then comes back up treading water, ready to fight again.
- Frame 1: EXACTLY frame 1 of the standing sheet.
- Frames 2-6: the hit snaps his head and chest back, he stumbles backward to the LEFT, arms flailing for balance, one foot slipping off the edge, the sash ends whip forward.
- Frames 7-11: he tips over backward and drops DOWN feet first, knees bent, arms thrown up, still holding his sword.
- Frames 12-16: he has landed in the water: his whole body dips down lower (legs dangling and kicking below him), arms come down, head ducks for a moment.
- Frames 17-24: he shakes his head, rises back up and settles into treading water, bringing the sword up in front of his chest, legs kicking below; frame 24 is EXACTLY frame 1 of the treading-water sheet (with its full legs) so it flows straight into it.
VERY IMPORTANT: draw his COMPLETE body in EVERY frame, from the top of the hood down to the FEET: pants, leg wraps and both feet always fully drawn, also in the frames where he is in the water. NEVER cut him off with a straight line, never hide or fade the lower body, never draw him half sunk. The game draws the water over him itself, so on the sprite he must look exactly like in the treading-water sheet: whole body, floating in empty green.
Where things are (do not draw them): in frames 1-6 his feet stand on the raft deck; the water surface is a little LOWER than his feet (about one sixth of his body height lower). When he is treading water the surface is at his CHEST height, exactly like in the treading-water sheet. So during the fall he moves DOWN in the cell (about half his height) and a little to the LEFT (about one body width): draw that movement inside the cell, starting in the upper right part of the cell and ending lower and more to the left; leave enough empty space BELOW him in every cell so his feet always fit. Nothing cropped. Same size (same scale) in every frame as in the reference sheets.
```

## W20. Đang đứng trên bè bị chém chết, ngã văng xuống nước, nổi xác úp mặt (nn_raftdie, 6x4 = 24 khung, không lặp)
Đính kèm: mau_ninja_nuoc.jpg -> wninja_stand.jpg -> xac_ninja.png
```
The FIRST attached image is my 2D game enemy: a WATER NINJA (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword in his right hand). Use it as the EXACT reference for design, colors, outline style, proportions and size. The SECOND attached image is his STANDING sprite sheet (fighting stance on a wooden raft). The THIRD image is his DEAD BODY floating FACE DOWN in the river (lying horizontal, head to the right, limp). Keep exactly the same size and look as these images.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells about as wide as tall), read left-to-right, top-to-bottom. Side view, at the start he FACES RIGHT. Plain flat solid #00FF00 green background, no raft, no water, no splashes, no blood, no shadow, no ground, no text, no numbers, no UI.
Animation (plays once): he is standing on the edge of a raft, is slashed from the right and KILLED, staggers backward off the raft, falls dead into the river and ends floating face down, limp.
- Frame 1: EXACTLY frame 1 of the standing sheet.
- Frames 2-6: the fatal hit throws his head and chest back, his sword drops from his hand and falls away (gone from frame 8 on, it sank), he staggers backward to the LEFT, knees buckling.
- Frames 7-12: he topples off the edge, his body goes limp and rolls over in the air so that he falls FACE DOWN, arms hanging, the sash ends trailing.
- Frames 13-17: he slaps flat into the water face down, body horizontal, head to the RIGHT, his body bobs down a little and comes back up.
- Frames 18-24: he floats limp face down, almost still, only a very small rise and fall, fingers and sash ends drifting a little; frame 24 is EXACTLY the floating body of the third image.
Where things are (do not draw them): in frames 1-6 his feet stand on the raft deck; the water surface is a little LOWER than his feet (about one sixth of his body height lower). When he floats, his back is at the water surface, exactly like in the third image. So during the fall he moves DOWN in the cell and a little to the LEFT (about one body width): draw that movement inside the cell, starting in the upper right part of the cell and ending lower and more to the left. Draw the WHOLE body (the game hides the part under water itself). Nothing cropped. Same size (same scale) in every frame as in the reference images.
```
