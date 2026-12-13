# Bè cá sấu giữa sông — toàn bộ prompt
Đo trên ảnh mẫu (Nam cao 340px ảnh = 217px game, tỉ lệ 0.638):
cá sấu dài 855px ảnh (2.5 lần chiều cao Nam) -> ~545px game, cao lưng 215px ảnh (0.63 Nam) -> ~137px game;
bè cá sấu dài 930px ảnh (2.7 lần Nam) -> ~593px game.

Ảnh tham chiếu: mau_be_ca_sau.jpg (cảnh mẫu), mau_be_go.jpg (bè cắt cận cảnh), mau_ca_sau.jpg (cá sấu cắt từ cảnh mẫu),
ninja_A_dao.jpg, ninja_B_day.jpg, ninja_C_buitoc.jpg.
Thứ tự gen: R1 và K0 trước (ảnh tĩnh). Ảnh K0 vẽ ra (lưu tên ca_sau_chuan) dùng làm tham chiếu cho K1–K7, để mọi sheet cùng một con cá sấu.

## R1. Bè cá sấu (ảnh tĩnh, nền hồng)
Đính kèm: mau_be_go.jpg (thứ nhất, cận cảnh bè) + mau_be_ca_sau.jpg (thứ hai)
```
The two attached images show the SAME big heavy wooden raft from my 2D game (the first image is a close-up of it, the second shows the whole scene). Draw ONLY this raft as one 2D game sprite, EXACTLY like in the images: same construction, same camera angle, same colors, same thick black outlines and the same cartoon art style. Remove the crocodile, the ninjas, the water and the long tow ropes that go off to the left, and complete every part they were hiding in the same style.
The raft, exactly as in the images:
- Seen from the front side and a little from above (the same angle as in the images): the flat top deck is visible as a narrow strip, and the long front side of the raft faces the viewer.
- The top deck: a flat floor of light tan/orange wood running along the whole length of the raft.
- Along the front edge: two very long, thick horizontal logs, one above the other, running the full length of the raft. They are olive-green and mossy, with ring joints like giant bamboo, and their round ends stick out a little past both ends of the raft.
- At the LEFT end: a stack of short thick logs whose round cut ends (with tree rings) face the viewer, in staggered rows: the upper logs light brown, the lower logs dark brown and wet.
- Underneath the whole raft: a lower layer of dark wet logs with their round ends facing the viewer (in the scene this layer sits in the water).
- Short square wooden posts sticking up from the top deck: one at the left front corner, one at the right front corner, and a few along the front edge in between (as in the images), used as tie points.
- Thick tan twisted ropes wrapped many times around the front logs in tight bunches with knots, next to the posts (as in the images); only short loose rope ends, no long ropes.
The raft is horizontal, about 6 times longer than tall, centered, filling about 92% of the image width, the whole raft fully visible including the lower layer of logs, nothing cropped.
Plain flat solid #FF00FF magenta background. No water, no splashes, no ripples, no reflection, no shadow, no crocodile, no characters, no text.
```

## K0. Cá sấu chuẩn không dây (ảnh tĩnh, tham chiếu cho các sheet sau)
Đính kèm: mau_ca_sau.jpg
```
The attached image shows the giant CROCODILE of my 2D game tied up on a raft. Draw this SAME crocodile as ONE single 2D game sprite, but FREE: WITHOUT any ropes and WITHOUT the rope cage muzzle, and complete the body parts the ropes and the ninjas hid (scales, spikes, legs, claws, the full snout with its teeth, the whole tail to its tip) in exactly the same design, colors, scales, spikes, outline style and proportions.
Side view, the crocodile FACES LEFT (head on the left, tail on the right), lying flat on its belly, legs under its body, jaws closed with the teeth showing like in the image, yellow eye open and angry. The whole crocodile fully visible, horizontal, centered, filling about 90% of the image width (the image is about 3 times wider than tall). Plain flat solid #00FF00 green background, no raft, no water, no shadow, no ground line, no characters, no text.
```

## K1. Cá sấu bị trói nằm yên (3x6 = 18 khung, lặp)
Đính kèm: mau_ca_sau.jpg (thứ nhất) + ca_sau_chuan (ảnh K0, thứ hai)
```
The FIRST attached image is the giant CROCODILE of my 2D game, tied up on a raft. Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions, including the thick ropes tied around its body and legs and the rope cage muzzle on its snout. The SECOND attached image is the same crocodile without ropes; use it for the body shape hidden under the ropes. Do NOT draw the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 6 rows = 18 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT (head on the left, tail on the right) in every frame, exactly like in the first attached image. Plain flat solid #00FF00 green background, no shadow, no ground line, no text, no numbers, no UI.
Animation: a seamless LOOP of the tied crocodile lying flat on its belly, angry but held by the ropes: slow heavy breathing (back rising and falling a little), the yellow eye moving and blinking once, the muzzled jaws pulling against the rope muzzle, the tail tip twitching, the claws scratching a little. Frame 18 must flow back into frame 1.
Keep it IN PLACE: belly on the same ground line near the bottom of the cell, snout tip at the same place in every frame, the whole crocodile fills about 90% of the cell width, nothing cropped. Same size in every frame.
```

## K2. Cởi trói: đứt dây chân, tháo rọ mõm, gầm (3x8 = 24 khung)
Đính kèm: mau_ca_sau.jpg (thứ nhất) + ca_sau_chuan (ảnh K0, thứ hai)
```
The FIRST attached image is the giant CROCODILE of my 2D game, tied up on a raft. Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions, including the thick ropes tied around its body and legs and the rope cage muzzle on its snout. The SECOND attached image is the same crocodile without ropes; use it for the body shape hidden under the ropes. Do NOT draw the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT (head on the left, tail on the right) in every frame. Plain flat solid #00FF00 green background, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): frames 1-3: lying tied exactly like the first attached image. Frames 4-8: the rope around the FRONT legs snaps and falls away in loose pieces, the front legs push up. Frames 9-12: the rope around the BACK legs and body snaps and falls away. Frames 13-17: the rope muzzle is pulled off its snout toward the left and falls away. Frames 18-24: the free crocodile raises its head, opens its huge jaws wide and ROARS (sharp teeth, tongue, angry yellow eye), body tense, tail lifted, ready to jump (frame 24 = jaws still open, ready).
The falling rope pieces fall downward and disappear before frame 20. Keep it IN PLACE: belly on the same ground line near the bottom of the cell, the body at the same place in every frame (only the head and legs move), nothing cropped. Same size in every frame, the same size as a crocodile filling about 90% of the cell width.
```

## K3. Nhảy khỏi bè xuống nước (3x8 = 24 khung)
Đính kèm: ca_sau_chuan (ảnh K0, thứ nhất) + mau_ca_sau.jpg (thứ hai)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, no water, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): frames 1-4: crouching low on its belly, jaws half open, coiling its legs and tail to jump. Frames 5-10: it LEAPS forward to the left and upward, body stretched long, legs spread, tail swinging. Frames 11-16: it arcs down head first, jaws closed, legs tucked against the body. Frames 17-24: it dives head first DOWN, the body going down nearly vertical, the tail last, until only the tail tip is at the bottom of the cell.
Keep the whole crocodile inside the cell in every frame (smaller cells are not allowed to crop it): the leap moves it from the right part of the cell to the left part and from the top down to the bottom. Same size in every frame, the same size as a crocodile filling about 90% of the cell width when lying flat.
```

## K4. Bơi (3x8 = 24 khung, lặp)
Đính kèm: ca_sau_chuan (ảnh K0, thứ nhất) + mau_ca_sau.jpg (thứ hai)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no text, no numbers, no UI.
Animation: a seamless LOOP of the crocodile SWIMMING forward to the left like a real crocodile: body almost horizontal and low, legs folded against its sides, the long tail sweeping side to side in a smooth S-wave that pushes it forward, the head steady with eyes looking forward, jaws closed. Exactly 2 full tail sweeps in the 24 frames. Frame 24 must flow back into frame 1.
Draw the WHOLE crocodile (the game hides the part under water itself; the water line will be at the top of its back, only the eyes, nostrils and the back spikes stay above it). Keep it IN PLACE: the back at the same height in every frame, snout tip at the same place, nothing cropped. Same size in every frame, filling about 90% of the cell width.
```

## K5. Đớp (3x8 = 24 khung)
Đính kèm: ca_sau_chuan (ảnh K0, thứ nhất) + mau_ca_sau.jpg (thứ hai)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame, eyes always on its prey to the left. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no text, no numbers, no UI.
Animation (plays once): frames 1-5: swimming low like the swimming pose, then it slows and sinks its head a little, tail coiling (gathering power). Frames 6-11: it LUNGES forward to the left and upward out of the water, the front half of the body rising high, jaws opening WIDE (sharp teeth). Frames 12-14: the jaws SNAP shut hard at the front. Frames 15-19: it shakes its head once with the jaws closed. Frames 20-24: it drops back down to the low swimming pose (frame 24 = the swimming pose).
Draw the WHOLE crocodile (the game hides the part under water itself; in the low frames the water line is at the top of its back). Keep the tail end at the same place in every frame; only the front half rises and moves to the left. Nothing cropped. Same size in every frame, filling about 85% of the cell width when low.
```

## K6. Bị chém (3x5 = 15 khung)
Đính kèm: ca_sau_chuan (ảnh K0, thứ nhất) + mau_ca_sau.jpg (thứ hai)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 5 rows = 15 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no blood, no shadow, no text, no numbers, no UI.
Animation (plays once): frames 1-2: swimming low like the swimming pose. Frames 3-7: it is hit on the head: the head snaps back up and to the right, jaws opening in pain, eye squeezed shut, body twisting, the tail thrashing up. Frames 8-15: it recovers and settles back into the low swimming pose, eye open and angry (frame 15 = the swimming pose).
Draw the WHOLE crocodile (the game hides the part under water itself). Keep it IN PLACE: the back at about the same height, nothing cropped. Same size in every frame, filling about 90% of the cell width.
```

## K7. Chết, lật bụng nổi (3x8 = 24 khung)
Đính kèm: ca_sau_chuan (ảnh K0, thứ nhất) + mau_ca_sau.jpg (thứ hai)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no blood, no shadow, no text, no numbers, no UI.
Animation (plays once): frames 1-6: fatally hit, it rears its head up with jaws wide open, thrashing, tail whipping. Frames 7-14: it rolls over sideways slowly, legs flailing. Frames 15-20: it ends upside down, its pale belly up, legs limp and pointing up, jaws slack and slightly open, eye closed. Frames 21-24: it floats still, belly up (only tiny drifting differences; frame 24 = floating dead pose).
Draw the WHOLE crocodile (the game hides the part under water itself; in the last frames the water line is at the middle of its body, only the belly and the limp legs stay above it). Keep it IN PLACE: the body center at the same place, nothing cropped. Same size in every frame, filling about 90% of the cell width.
```

## Ninja (3 tên riêng, mỗi tên 3 sheet)

Vai: A = cắt dây chân TRƯỚC; B = tháo rọ MÕM; C = cắt dây chân SAU. Cả 3 kéo bè, xong việc thì lặn.

## A1. Ninja A (dao, xăm rồng) kéo bè (na_keo, 6x4 = 24 khung, lặp)
Đính kèm: ninja_A_dao.jpg + mau_be_ca_sau.jpg
```
The first attached image is ONE specific ninja of my 2D game: a black hood with a black headband whose two tails fly behind, black face mask, bare muscular torso with a big grey DRAGON TATTOO on his left shoulder and arm, black arm wraps, red sash belt tied with a knot at his left hip and long red ends, baggy black pants, black leg wraps, black split-toe tabi boots, a short straight knife (tanto). Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja (not one of the other ninjas). The second attached image only shows the scene (three ninjas towing the crocodile raft in the river); do NOT copy its scenery.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES LEFT in every frame, his head and eyes always turned to the LEFT where he is swimming (never looking back over his shoulder). Plain flat solid #00FF00 green background, NO water drawn, no splashes, no raft, no crocodile, no shadow, no text, no numbers, no UI.
Animation: a seamless LOOP of the ninja swimming upright in the water while TOWING a heavy raft: a thick tan rope goes from his hands back to the right edge of the cell, he grips it with both hands like in the reference and pulls forward to the left, body leaning forward, strong breaststroke kicks, straining. His knife stays tucked in his belt. Frame 24 must flow back into frame 1.
Draw the WHOLE body including the legs and feet (the game hides the part under water itself; the water line will be at his chest). Keep him IN PLACE: chest at the same height and position in every frame, nothing cropped. Same size in every frame, exactly the size and proportions of the reference.
```

## A2. Ninja A (dao, xăm rồng) cắt dây chân TRƯỚC (na_catday, 6x4 = 24 khung, không lặp)
Đính kèm: ninja_A_dao.jpg + mau_be_ca_sau.jpg
```
The first attached image is ONE specific ninja of my 2D game: a black hood with a black headband whose two tails fly behind, black face mask, bare muscular torso with a big grey DRAGON TATTOO on his left shoulder and arm, black arm wraps, red sash belt tied with a knot at his left hip and long red ends, baggy black pants, black leg wraps, black split-toe tabi boots, a short straight knife (tanto). Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja (not one of the other ninjas). The second attached image only shows the scene (three ninjas towing the crocodile raft in the river); do NOT copy its scenery. In the game he is in the water next to the crocodile raft and frees the FRONT-leg rope of the crocodile.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame, his head and eyes always turned to the RIGHT toward the rope he is cutting (never looking back over his shoulder). Plain flat solid #00FF00 green background, NO water drawn, no splashes, no raft, no crocodile, no rope except the piece in his hands, no shadow, no text, no numbers, no UI.
Animation (plays once): frames 1-4: treading water upright, holding his tanto knife in his right hand. Frames 5-8: he kicks up higher out of the water and reaches up and forward to the right with his left hand as if grabbing a thick rope. Frames 9-14: with his right hand he SAWS hard at that rope with the knife, three quick strokes. Frames 15-18: the rope snaps, he pulls his hands back, a short loose rope end falling from his left hand. Frames 19-24: he sinks back to treading water upright, knife ready (frame 24 = the same pose as frame 1).
Draw the WHOLE body including the legs and feet (the game hides the part under water itself; the water line will be at his chest in the first and last frames). Keep him IN PLACE horizontally, nothing cropped. Same size in every frame, exactly the size and proportions of the reference.
```

## A3. Ninja A (dao, xăm rồng) lặn biến mất (na_lan, 6x3 = 18 khung, không lặp)
Đính kèm: ninja_A_dao.jpg
```
The attached image is ONE specific ninja of my 2D game: a black hood with a black headband whose two tails fly behind, black face mask, bare muscular torso with a big grey DRAGON TATTOO on his left shoulder and arm, black arm wraps, red sash belt tied with a knot at his left hip and long red ends, baggy black pants, black leg wraps, black split-toe tabi boots, a short straight knife (tanto). Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 3 rows = 18 frames, equal-size cells (cells taller than wide, about 2:3), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no text, no numbers, no UI.
Animation (plays once): frames 1-3: treading water upright (knife back in his belt, hands free), chest high in the cell. Frames 4-7: he takes a deep breath, then pushes himself up a little and bends forward at the waist. Frames 8-13: he DIVES head first straight down, arms together above his head, body going down nearly vertical. Frames 14-18: only his legs and feet are left, kicking once, going down until the feet reach the bottom of the cell.
Draw the WHOLE body (the game hides the part under water itself; the water line is at his chest in frames 1-3). Keep him in the same horizontal position, nothing cropped. Same size in every frame, exactly the size and proportions of the reference.
```

## B1. Ninja B (sẹo ngực) kéo bè (nb_keo, 6x4 = 24 khung, lặp)
Đính kèm: ninja_B_day.jpg + mau_be_ca_sau.jpg
```
The first attached image is ONE specific ninja of my 2D game: a black hood with a black headband whose two tails fly behind, black face mask, bare very muscular torso with a small X-shaped SCAR on his left chest, black arm wraps, red sash belt with long red ends hanging in front, baggy black pants, black leg wraps, straw sandals. Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja (not one of the other ninjas). The second attached image only shows the scene (three ninjas towing the crocodile raft in the river); do NOT copy its scenery.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES LEFT in every frame, his head and eyes always turned to the LEFT where he is swimming (never looking back over his shoulder). Plain flat solid #00FF00 green background, NO water drawn, no splashes, no raft, no crocodile, no shadow, no text, no numbers, no UI.
Animation: a seamless LOOP of the ninja swimming upright in the water while TOWING a heavy raft: a thick tan rope goes from his hands back to the right edge of the cell, he grips it with both hands like in the reference and pulls forward to the left, body leaning forward, strong breaststroke kicks, straining. Frame 24 must flow back into frame 1.
Draw the WHOLE body including the legs and feet (the game hides the part under water itself; the water line will be at his chest). Keep him IN PLACE: chest at the same height and position in every frame, nothing cropped. Same size in every frame, exactly the size and proportions of the reference.
```

## B2. Ninja B (sẹo ngực) tháo rọ MÕM (nb_thaomom, 6x4 = 24 khung, không lặp)
Đính kèm: ninja_B_day.jpg + mau_be_ca_sau.jpg
```
The first attached image is ONE specific ninja of my 2D game: a black hood with a black headband whose two tails fly behind, black face mask, bare very muscular torso with a small X-shaped SCAR on his left chest, black arm wraps, red sash belt with long red ends hanging in front, baggy black pants, black leg wraps, straw sandals. Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja (not one of the other ninjas). The second attached image only shows the scene (three ninjas towing the crocodile raft in the river); do NOT copy its scenery. In the game he is in the water next to the crocodile raft and frees the rope MUZZLE of the crocodile.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame, his head and eyes always turned to the RIGHT toward the crocodile's snout (never looking back over his shoulder). Plain flat solid #00FF00 green background, NO water drawn, no splashes, no raft, no crocodile, no shadow, no text, no numbers, no UI.
Animation (plays once): frames 1-4: treading water upright, both hands free. Frames 5-9: he kicks up out of the water and reaches up and forward to the right with both hands as if grabbing the rope muzzle of a big snout. Frames 10-15: he PULLS hard backward to the left, leaning back, and pulls a tangled ROPE MUZZLE (a cage of thick tan ropes, as in the second image) free into his hands. Frames 16-20: he throws the rope muzzle away behind him to the left, it flies out of the cell. Frames 21-24: he drops back to treading water upright, looking scared (frame 24 = treading water).
Draw the WHOLE body including the legs and feet (the game hides the part under water itself; the water line will be at his chest in the first and last frames). Keep him IN PLACE horizontally, nothing cropped. Same size in every frame, exactly the size and proportions of the reference.
```

## B3. Ninja B (sẹo ngực) lặn biến mất (nb_lan, 6x3 = 18 khung, không lặp)
Đính kèm: ninja_B_day.jpg
```
The attached image is ONE specific ninja of my 2D game: a black hood with a black headband whose two tails fly behind, black face mask, bare very muscular torso with a small X-shaped SCAR on his left chest, black arm wraps, red sash belt with long red ends hanging in front, baggy black pants, black leg wraps, straw sandals. Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 3 rows = 18 frames, equal-size cells (cells taller than wide, about 2:3), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no text, no numbers, no UI.
Animation (plays once): frames 1-3: treading water upright (hands free), chest high in the cell. Frames 4-7: he takes a deep breath, then pushes himself up a little and bends forward at the waist. Frames 8-13: he DIVES head first straight down, arms together above his head, body going down nearly vertical. Frames 14-18: only his legs and feet are left, kicking once, going down until the feet reach the bottom of the cell.
Draw the WHOLE body (the game hides the part under water itself; the water line is at his chest in frames 1-3). Keep him in the same horizontal position, nothing cropped. Same size in every frame, exactly the size and proportions of the reference.
```

## C1. Ninja C (búi tóc) kéo bè (nc_keo, 6x4 = 24 khung, lặp)
Đính kèm: ninja_C_buitoc.jpg + mau_be_ca_sau.jpg
```
The first attached image is ONE specific ninja of my 2D game: a black hood with a round HAIR BUN on top and a black headband whose two tails fly behind, black face mask, bare muscular torso, black arm wraps, red sash belt with long red ends flying behind, baggy black pants, black leg wraps, straw sandals. Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja (not one of the other ninjas). The second attached image only shows the scene (three ninjas towing the crocodile raft in the river); do NOT copy its scenery.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES LEFT in every frame, his head and eyes always turned to the LEFT where he is swimming (never looking back over his shoulder). Plain flat solid #00FF00 green background, NO water drawn, no splashes, no raft, no crocodile, no shadow, no text, no numbers, no UI.
Animation: a seamless LOOP of the ninja swimming upright in the water while TOWING a heavy raft: a thick tan rope goes from his hands back to the right edge of the cell, he grips it with both hands like in the reference and pulls forward to the left, body leaning forward, strong breaststroke kicks, straining. Frame 24 must flow back into frame 1.
Draw the WHOLE body including the legs and feet (the game hides the part under water itself; the water line will be at his chest). Keep him IN PLACE: chest at the same height and position in every frame, nothing cropped. Same size in every frame, exactly the size and proportions of the reference.
```

## C2. Ninja C (búi tóc) cắt dây chân SAU (nc_catday, 6x4 = 24 khung, không lặp)
Đính kèm: ninja_C_buitoc.jpg + mau_be_ca_sau.jpg
```
The first attached image is ONE specific ninja of my 2D game: a black hood with a round HAIR BUN on top and a black headband whose two tails fly behind, black face mask, bare muscular torso, black arm wraps, red sash belt with long red ends flying behind, baggy black pants, black leg wraps, straw sandals. Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja (not one of the other ninjas). The second attached image only shows the scene (three ninjas towing the crocodile raft in the river); do NOT copy its scenery. In the game he is in the water next to the crocodile raft and frees the BACK-leg rope of the crocodile.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 4 rows = 24 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame, his head and eyes always turned to the RIGHT toward the rope he is cutting (never looking back over his shoulder). Plain flat solid #00FF00 green background, NO water drawn, no splashes, no raft, no crocodile, no rope except the piece in his hands, no shadow, no text, no numbers, no UI.
Animation (plays once): frames 1-4: treading water upright, he draws a short knife (tanto) from his belt with his right hand. Frames 5-8: he kicks up higher out of the water and reaches up and forward to the right with his left hand as if grabbing a thick rope. Frames 9-14: with his right hand he SAWS hard at that rope with the knife, three quick strokes. Frames 15-18: the rope snaps, he pulls his hands back, a short loose rope end falling from his left hand. Frames 19-24: he sinks back to treading water upright, knife ready (frame 24 = the same pose as frame 1).
Draw the WHOLE body including the legs and feet (the game hides the part under water itself; the water line will be at his chest in the first and last frames). Keep him IN PLACE horizontally, nothing cropped. Same size in every frame, exactly the size and proportions of the reference.
```

## C3. Ninja C (búi tóc) lặn biến mất (nc_lan, 6x3 = 18 khung, không lặp)
Đính kèm: ninja_C_buitoc.jpg
```
The attached image is ONE specific ninja of my 2D game: a black hood with a round HAIR BUN on top and a black headband whose two tails fly behind, black face mask, bare muscular torso, black arm wraps, red sash belt with long red ends flying behind, baggy black pants, black leg wraps, straw sandals. Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 3 rows = 18 frames, equal-size cells (cells taller than wide, about 2:3), read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no text, no numbers, no UI.
Animation (plays once): frames 1-3: treading water upright (knife back in his belt, hands free), chest high in the cell. Frames 4-7: he takes a deep breath, then pushes himself up a little and bends forward at the waist. Frames 8-13: he DIVES head first straight down, arms together above his head, body going down nearly vertical. Frames 14-18: only his legs and feet are left, kicking once, going down until the feet reach the bottom of the cell.
Draw the WHOLE body (the game hides the part under water itself; the water line is at his chest in frames 1-3). Keep him in the same horizontal position, nothing cropped. Same size in every frame, exactly the size and proportions of the reference.
```

## Vẽ lại A3, B3 (bản trước vẽ sai: nhảy vọt LÊN, tay giơ lên trời, thay vì lặn CẮM ĐẦU XUỐNG)
Đính kèm: ảnh nhân vật (ninja_A_dao.jpg hoặc ninja_B_day.jpg) + mau_lan_dung_C3.jpg (sheet lặn đúng của ninja C, chỉ để xem cách chuyển động)

### A3 làm lại (na_lan)
```
The first attached image is ONE specific ninja of my 2D game: a black hood with a black headband whose two tails fly behind, black face mask, bare muscular torso with a big grey DRAGON TATTOO on his left shoulder and arm, black arm wraps, red sash belt tied with a knot at his left hip and long red ends, baggy black pants, black leg wraps, black split-toe tabi boots, a short straight knife (tanto) tucked in his belt. Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja. The second attached image is a sprite sheet of ANOTHER ninja doing the correct motion: copy ONLY its motion, timing, cell layout and framing, NOT that ninja's look.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 3 rows = 18 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no text, no numbers, no UI.
Animation (plays once), he DIVES DOWN INTO deep water and disappears, exactly like the second image: frames 1-3: treading water upright, hands free, chest high in the cell. Frames 4-7: he crouches a little and bends forward at the waist, arms swinging forward. Frames 8-10: he tips over forward, head and arms going DOWN to the right, legs rising behind him. Frames 11-13: his body is UPSIDE DOWN and nearly vertical: head and joined hands at the BOTTOM, feet at the TOP, sinking straight down. Frames 14-18: he keeps sinking head first, the whole body moving DOWN in the cell until only the upside-down legs and feet are left at the bottom of the cell, then just the soles.
IMPORTANT: he never jumps UP and never raises his arms toward the sky; after frame 7 his head is always LOWER than his feet. Draw the WHOLE body, nothing cropped except where the body leaves through the bottom of the cell at the end. Same size in every frame, exactly the size and proportions of the reference.
```

### B3 làm lại (nb_lan)
```
The first attached image is ONE specific ninja of my 2D game: a black hood with a black headband whose two tails fly behind, black face mask, bare very muscular torso with a small X-shaped SCAR on his left chest, black arm wraps, red sash belt with long red ends hanging in front, baggy black pants, black leg wraps, straw sandals. Use it as the EXACT reference for his face, design, colors, outline style, proportions and size; he must stay recognizably THIS ninja. The second attached image is a sprite sheet of ANOTHER ninja doing the correct motion: copy ONLY its motion, timing, cell layout and framing, NOT that ninja's look.
Create a 2D game sprite sheet of this ONE ninja: a grid of 6 columns x 3 rows = 18 frames, equal-size cells, read left-to-right, top-to-bottom. Side view, the ninja FACES RIGHT. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no text, no numbers, no UI.
Animation (plays once), he DIVES DOWN INTO deep water and disappears, exactly like the second image: frames 1-3: treading water upright, hands free, chest high in the cell. Frames 4-7: he crouches a little and bends forward at the waist, arms swinging forward. Frames 8-10: he tips over forward, head and arms going DOWN to the right, legs rising behind him. Frames 11-13: his body is UPSIDE DOWN and nearly vertical: head and joined hands at the BOTTOM, feet at the TOP, sinking straight down. Frames 14-18: he keeps sinking head first, the whole body moving DOWN in the cell until only the upside-down legs and sandals are left at the bottom of the cell, then just the soles.
IMPORTANT: he never jumps UP, never raises his arms toward the sky and never stands upright again; after frame 7 his head is always LOWER than his feet, and the legs are always UPSIDE DOWN (feet on top). Draw the WHOLE body, nothing cropped except where the body leaves through the bottom of the cell at the end. Same size in every frame, exactly the size and proportions of the reference.
```

## Cá sấu: vẽ lại BƠI + thêm BƠI ĐỨNG và XOAY NGƯỜI
(Bản bơi K4 trước bị sai: cá sấu nằm sấp trên đất, 4 chân chống, đuôi gần như không động.)
Cả 3 sheet: đính kèm k0_chuan.jpg (ảnh K0, thứ nhất) + mau_ca_sau.jpg (thứ hai). Tên lưu: k4b_boi, k8_boidung, k9_xoay.

### K4b. Bơi làm lại (k4b_boi, 3x8 = 24 khung, lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation: a seamless LOOP of the crocodile SWIMMING fast forward to the left through deep water, like a real crocodile swims. It is FLOATING, NOT on the ground: no legs standing under the body, the belly is NOT resting on a flat line.
- All four legs are folded back flat against the sides of the body, the feet pointing backward toward the tail (the front feet lie along the chest, the back feet lie along the base of the tail). The legs do not walk.
- The power comes from the TAIL: a big smooth S-shaped wave travels from the hips down to the tail tip. Seen from the side, the tail swings toward the viewer and away again: when it swings toward us the tail looks shorter and we see a little of its top with the spikes, when it swings away it looks longer and thinner. The tail tip must move A LOT between frames.
- The body flexes gently with each tail sweep (the hips sway a little), the long body stays almost horizontal, a little lower at the back.
- The head stays steady and level, snout pointing forward, jaws closed, the yellow eye open and looking forward.
Exactly 2 full tail sweeps in the 24 frames. Frame 24 must flow back into frame 1.
Draw the WHOLE crocodile (the game hides the part under water itself: the water line will be at the top of its back, only the eyes, the nostrils and the back spikes stay above it). Keep it IN PLACE: the top of the back at the same height in every frame, the snout tip at the same place, nothing cropped. Same size in every frame, filling about 90% of the cell width.
```

### K8. Bơi đứng, giữ mình tại chỗ (k8_boidung, 3x8 = 24 khung, lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation: a seamless LOOP of the crocodile FLOATING IN PLACE in deep water, watching its prey, holding its position by paddling (treading water). It is NOT on the ground: no legs standing under the body, the belly is NOT resting on a flat line.
- The body is tilted a little: head higher, tail lower and hanging down a bit in the water.
- The four legs are spread out to the sides and slowly paddle: the front feet make slow circles (pushing back, then coming forward again with the toes spread), the back feet kick slowly, the front and back legs in alternation.
- The tail sways slowly and gently from side to side (seen from the side: its tip moves toward the viewer and away again, a slow small movement).
- The whole body bobs up and down a little (2-3 px), the jaws are closed, the yellow eye open, angry, looking forward to the left, blinking once.
Exactly 2 paddle cycles in the 24 frames. Frame 24 must flow back into frame 1.
Draw the WHOLE crocodile (the game hides the part under water itself: the water line will be at the top of its head and back, only the eyes, the nostrils and the back spikes stay above it). Keep it IN PLACE: the head at the same place in every frame (only the small bob), nothing cropped. Same size in every frame, filling about 85% of the cell width.
```

### K9. Xoay người tại chỗ dưới nước, từ quay TRÁI sang quay PHẢI (k9_xoay, 3x8 = 24 khung, không lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): the crocodile, floating in deep water, TURNS AROUND IN PLACE from facing LEFT to facing RIGHT, like a real crocodile turning in the water with a strong sweep of its body and tail. It is NOT on the ground: no legs standing under the body.
- Frames 1-3: floating, facing LEFT, legs folded against the body (side view, like the first attached image).
- Frames 4-9: the head swings around TOWARD THE VIEWER and to the right; the body bends into a tight U shape (the head comes around in front of the body, closer to us), the front legs paddle to help the turn, the tail still on the right.
- Frames 10-15: the head now points to the RIGHT and slightly toward us, the body is curved behind it, the tail sweeps around behind the body from the right toward the left (we see a little of the top of the back and the spikes in the bend).
- Frames 16-21: the body straightens out behind the head, the tail sweeps to the LEFT end.
- Frames 22-24: floating, facing RIGHT, legs folded against the body: exactly the mirror image of frame 1.
Keep it IN PLACE: the middle of the body stays at the center of the cell in every frame, the top of the back at the same height. In frames 1 and 24 the crocodile fills about 90% of the cell width; in the middle frames it is shorter because it is bent, but it is the SAME SIZE (same scale), nothing cropped.
Draw the WHOLE crocodile (the game hides the part under water itself: the water line will be at the top of its back).
```

## Cá sấu: vẽ lại ĐỚP + thêm LẶN, cả hai đều LÚC ĐANG BƠI
(K5 cũ: cá sấu chống 4 chân như đứng trên cạn lúc đớp. Cá sấu dưới sông luôn đang bơi -> đớp và lặn đều bắt đầu từ dáng bơi K4b, đuôi vẫn quẫy.)
Cả 2 sheet: đính kèm k0_chuan.jpg (thứ nhất) + mau_ca_sau.jpg (thứ hai) + k4b_boi.jpg (thứ ba, sheet bơi). Tên lưu: k5b_dop, k10_lan.

### K5b. Đớp khi đang bơi (k5b_dop, 3x8 = 24 khung, không lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is this crocodile's SWIMMING animation sheet: its frame 1 is the swimming pose this animation starts from (legs folded back flat against the sides, feet pointing to the tail, big S-shaped tail wave), copy that pose and size exactly.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame, eyes always on its prey to the left. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): while SWIMMING forward to the left, the crocodile ATTACKS A SWIMMER'S LEGS, like a real crocodile ambush. It is swimming in deep water the whole time, NEVER standing: NO legs standing under the body, the belly is NOT resting on a flat line, the body stays almost HORIZONTAL (it does NOT rear up). The legs stay folded back against the body all the time.
- Frames 1-5: swimming exactly like the swimming sheet (the tail wave keeps going), then the tail coils to one side, gathering power, the head sinks a little lower.
- Frames 6-11: one huge sweep of the TAIL drives the whole body forward; the jaws open WIDE just at the water line (the upper jaw and the eyes above it, the lower jaw below it), sharp teeth, the head only lifts a little.
- Frames 12-14: the jaws SNAP shut hard at the front, at the level of the water line (where a swimmer's legs are).
- Frames 15-19: it twists and jerks its head hard to one side and back with the jaws clamped shut (a brutal tug, the body rolls a little so we see a bit of its pale belly), the tail thrashes.
- Frames 20-24: it lets go and swims on, back into the swimming pose (frame 24 = the swimming pose of frame 1).
Keep it IN PLACE (the game moves it forward): the top of the back at the same height, only the lunge moves it a little to the left and back. Draw the WHOLE crocodile (the game hides the part under water itself: the water line is at the top of its back, only the eyes, nostrils, back spikes and the open upper jaw stay above it). Nothing cropped. Same size in every frame, filling about 85% of the cell width in frame 1.
```

### K10. Lặn khi đang bơi (k10_lan, 3x8 = 24 khung, không lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is this crocodile's SWIMMING animation sheet: its frame 1 is the swimming pose this animation starts from (legs folded back flat against the sides, feet pointing to the tail, big S-shaped tail wave), copy that pose and size exactly.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): while SWIMMING forward to the left, the crocodile DIVES DOWN into deep water and disappears, smoothly and silently, without stopping. It keeps swimming the whole time: the legs stay folded back against the body, the TAIL keeps sweeping in the big S-shaped wave of the swimming sheet (2 full tail sweeps in the 24 frames), never standing.
- Frames 1-4: swimming exactly like the swimming sheet, body horizontal, the top of the back in the upper part of the cell.
- Frames 5-10: still swimming, it tips its snout DOWN, the head points down-left, the neck bends, the back arches.
- Frames 11-18: swimming on, the whole body follows the head DOWN along a smooth curve, head first, the hips following, tilted about 30 degrees, head lower.
- Frames 19-24: the tail follows the body down, still sweeping; by frame 24 the whole crocodile is low in the cell, tilted head-down, still swimming.
Keep it IN PLACE horizontally (the game moves it forward): the middle of the body stays at the same left-right position; it only goes DOWN, by about its own body height from frame 1 to frame 24. The cell must be tall enough: the whole crocodile always fits inside the cell, nothing cropped. Same size (same scale) in every frame, filling about 85% of the cell width in frame 1.
Draw the WHOLE crocodile (the game hides the part under water itself: the water line is at the top of its back in frame 1, so as it goes down it disappears under the water).
```

## Thêm 2 dáng ĐỚP (game chọn ngẫu nhiên giữa K5b, K5c, K5d; K5d hiếm và đau hơn)
Cả 2 sheet: đính kèm k0_chuan.jpg (thứ nhất) + mau_ca_sau.jpg (thứ hai) + k4b_boi.jpg (thứ ba). Tên lưu: k5c_dop2, k5d_dopmanh.

### K5c. Đớp nhanh 2 phát, thấp sát mặt nước (k5c_dop2, 3x8 = 24 khung, không lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is this crocodile's SWIMMING animation sheet: its frame 1 is the swimming pose this animation starts from (legs folded back flat against the sides, feet pointing to the tail, big S-shaped tail wave), copy that pose and size exactly.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 3 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame, eyes always on its prey to the left. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): while SWIMMING forward to the left, the crocodile makes TWO QUICK SNAPS at a swimmer's legs, fast and sneaky, staying LOW in the water. It is swimming the whole time, NEVER standing: no legs under the body, the legs stay folded back against the body, the body stays horizontal and low (it does NOT rise up).
- Frames 1-4: swimming exactly like the swimming sheet, the head sinks a little lower.
- Frames 5-9: FIRST SNAP: the head whips sideways toward the viewer and forward, the jaws flash open and slam shut at the water line (upper jaw above it, lower jaw below it), the neck twists.
- Frames 10-12: the head swings back to straight, the jaws a little open, the tail sweeps hard.
- Frames 13-17: SECOND SNAP, harder: the head whips forward-left again, the jaws open wider and SLAM shut at the water line, the body jerks forward a little.
- Frames 18-24: the jaws close, the head settles, it swims on, back into the swimming pose (frame 24 = the swimming pose of frame 1).
Keep it IN PLACE (the game moves it forward): the top of the back at the same height, only the snaps move the head a little forward. Draw the WHOLE crocodile (the game hides the part under water itself: the water line is at the top of its back, only the eyes, nostrils, back spikes and the open upper jaw stay above it). Nothing cropped. Same size in every frame, filling about 85% of the cell width in frame 1.
```

### K5d. Đớp cực mạnh: vồ bật khỏi nước + lăn tử thần (k5d_dopmanh, 3x10 = 30 khung, không lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is this crocodile's SWIMMING animation sheet: its frame 1 is the swimming pose this animation starts from (legs folded back flat against the sides, feet pointing to the tail, big S-shaped tail wave), copy that pose and size exactly.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 10 rows = 30 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame, eyes always on its prey to the left. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): the crocodile's MOST BRUTAL ATTACK, an explosive ambush bite followed by a DEATH ROLL, like a real crocodile killing big prey. It comes out of swimming and goes back to swimming, NEVER standing: no legs standing under the body, the legs are folded back or flail in the air, they never touch a ground.
- Frames 1-5: swimming exactly like the swimming sheet, then it sinks lower, the tail coils hard to one side, the whole body tenses.
- Frames 6-11: it EXPLODES forward and upward: one massive sweep of the tail launches the front half of the body out of the water at a steep angle (about 35 degrees, head up), the jaws gape ENORMOUSLY wide, every tooth showing, the front legs thrown back against the body, the back half and the tail still low.
- Frames 12-14: at the top of the lunge the jaws SLAM shut with all its force, the head jerks.
- Frames 15-17: the front half crashes back DOWN with the jaws clamped shut, heavy and violent.
- Frames 18-26: DEATH ROLL with the jaws still clamped: the whole body spins over around its long axis, one full roll: first we see its side, then its pale yellow belly and the legs sticking up, then the other side, then the back again; the tail whips around with the roll.
- Frames 27-30: it lets go and swims on, back into the swimming pose (frame 30 = the swimming pose of frame 1).
Keep the middle of the body near the center of the cell; the lunge moves the head up and to the left, the roll happens in place. Draw the WHOLE crocodile (the game hides the part under water itself: in the swimming frames the water line is at the top of its back). Nothing cropped, even at the top of the lunge. Same size in every frame, filling about 85% of the cell width in frame 1.
```

## Cá sấu ngoi lên cắn nát bè (2 sheet chạy cùng lúc, cùng 24 khung, cùng nhịp)
Bè: bè gỗ thường (mau_be_thuong.png, chính là raft.webp trong game).
K11 đính kèm: k0_chuan.jpg (thứ nhất) + mau_ca_sau.jpg (thứ hai) + mau_be_thuong.png (thứ ba). Tên lưu: k11_canbe.
R2 đính kèm: mau_be_thuong.png (thứ nhất). Tên lưu: r2_benat.

### K11. Cá sấu thẳng đứng ngoi lên cắn bè (k11_canbe, 6x4 = 24 khung, không lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the ninjas, water or scenery. The THIRD attached image is the wooden log raft of my game, ONLY for the look of the broken piece of log in the crocodile's jaws; do NOT draw the raft itself.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells 2 times TALLER than wide), read left-to-right, top-to-bottom. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, no shadow, no text, no numbers, no UI.
Animation (plays once): the crocodile shoots up from deep water STRAIGHT UP, VERTICAL, head up, and bites a raft above it from below with enormous force, then drops back. The body is VERTICAL the whole time (head at the top, tail hanging down), seen from the side, the snout pointing straight UP, its belly toward the left.
- Frames 1-4: deep below, it rises fast, vertical, jaws closed, the tail driving it upward with strong sweeps.
- Frames 5-8: still rising, faster, the jaws open WIDER AND WIDER pointing straight up, every tooth showing.
- Frames 9-10: the head bursts up to the top of the cell, the jaws gaping ENORMOUSLY wide, the front legs flung out to the sides, claws spread.
- Frames 11-12: the jaws SLAM shut with crushing force at the top of the cell (where the raft is), the head jerks.
- Frames 13-18: with the jaws clamped on a broken chunk of wooden log, it THRASHES its head violently left and right, the whole body twisting, the front legs clawing, the tail whipping below.
- Frames 19-24: it lets the broken log fall from its jaws and slides back DOWN tail-first, still vertical, the jaws closing, sinking back toward the bottom of the cell.
Water line (the game hides the part under water itself, so draw the WHOLE crocodile): it is at about 40% of the cell height from the top. In frames 1-4 the whole crocodile is below it; at the top of the bite (frames 10-18) the head, the neck and the front legs are above it; in frame 24 it is below it again.
Keep it centered left-right in every frame. Same size (same scale) in every frame, nothing cropped: the crocodile's length is about 90% of the cell height.
```

### R2. Bè gỗ bị cắn nát bươm (r2_benat, 6x4 = 24 khung, không lặp, cùng nhịp với K11)
```
The attached image is the wooden log raft of my 2D game. Use it as the EXACT reference for the logs, colors, rope lashings, outline style and proportions.
Create a 2D game sprite sheet of this raft being SMASHED TO PIECES from below by a huge crocodile bite (the game draws the crocodile itself, do NOT draw it): a grid of 6 columns x 4 rows = 24 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view exactly like the attached image. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no text, no numbers, no UI.
Animation (plays once):
- Frames 1-6: the raft floats, intact; in frames 5-6 it jolts a little from a hit below.
- Frames 7-10: it is hit hard from below in the MIDDLE: the middle bulges UP, the logs bend and crack, the ropes strain, the two ends tip down.
- Frames 11-12: it BURSTS APART in the middle: logs snap in two with jagged splintered ends, ropes snap, a spray of wooden splinters and chips explodes upward.
- Frames 13-18: the broken logs, half-logs and rope pieces fly UP and outward to both sides, spinning, splinters everywhere; a gap in the middle.
- Frames 19-24: the pieces fall back down, splinters fall; by frame 24 the broken logs and pieces lie scattered and floating FLAT at the raft's original water level, in a wider area than the raft, with a big gap in the middle, nothing flying any more.
Water line: at the bottom of the logs of the intact raft (frame 1), about 75% of the cell height from the top; the floating pieces in frame 24 lie on that same line. The intact raft fills about 60% of the cell width, centered; the flying pieces must stay inside the cell, nothing cropped. Same scale in every frame.
```

## K8b. Bơi đứng làm lại (k8b_boidung, 3x8 = 24 khung, lặp)
(K8 trước bị giống đứng trên đất: 4 chân chống thẳng xuống dưới bụng, bụng phẳng như nằm trên sàn.)
Đính kèm: k0_chuan.jpg (thứ nhất) + mau_ca_sau.jpg (thứ hai) + k4b_boi.jpg (thứ ba). Tên lưu: k8b_boidung.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is its SWIMMING sprite sheet: keep exactly the same size, look and floating feeling, only the motion changes.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, no shadow, no ground line, no text, no numbers, no UI.
Animation: a seamless LOOP of the crocodile HOVERING IN PLACE in DEEP water, like a real crocodile resting at the surface: weightless, suspended, nothing under it. It must NOT look like it is standing or lying on the ground.
- Body posture: the body is SLOPED, the head and shoulders high (at the surface), the hips lower, and the TAIL HANGS DOWN diagonally into the depth, about 30 degrees below horizontal, the tail tip being the LOWEST point of the whole crocodile. The belly is curved, never flat, never on a horizontal line.
- Legs: NEVER under the body, NEVER pointing straight down, NEVER touching or supporting anything. All four legs are spread OUT to the sides and floating loosely, half-bent, the toes spread wide like hands in water. The front legs reach forward and out near the chest, the back legs trail backward along the base of the tail.
- Motion: very slow and soft, like drifting. The front feet do slow small sculling strokes (a slow sweep backward, then a relaxed return forward with the toes spread), the back feet do slow small kicks, front and back in alternation. The tail makes a slow gentle sideways sway (its tip moving toward the viewer and away again) to keep balance.
- The whole crocodile bobs softly up and down (2-3 px) and tilts very slightly with each stroke. Jaws closed, the yellow eye open, angry, looking forward to the left, blinking once.
Exactly 2 slow paddle cycles in the 24 frames. Frame 24 must flow back into frame 1.
Draw the WHOLE crocodile (the game hides the part under water itself: the water line will be at the top of its head and the front of its back, only the eyes, the nostrils and the front back-spikes stay above it). Keep it IN PLACE: the head at the same place in every frame (only the small bob), nothing cropped (leave room below for the hanging tail). Same size in every frame, the crocodile filling about 85% of the cell width.
```

## Chuyển tiếp giữa BƠI ĐỨNG (k8b) và BƠI (k4b): 2 sheet
Cả 2 sheet đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k8b_boidung.jpg → k4b_boi.jpg.
Game: bắt đầu đuổi (đang bơi đứng -> bơi): K12; dừng lại (đang bơi -> bơi đứng): K13.

### K12. Từ bơi đứng chuyển sang bơi đuổi (k12_dungsangboi, 3x6 = 18 khung, không lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out). The FOURTH attached image is its SWIMMING sprite sheet (body horizontal, legs folded back against the body, tail sweeping). Keep exactly the same size and look as these two sheets.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 6 rows = 18 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): the crocodile goes from treading water in place to swimming off fast after its prey, a smooth continuous change of posture.
- Frame 1: EXACTLY the pose of frame 1 of the treading-water sheet (body sloped, tail hanging down, legs spread out to the sides).
- Frames 2-6: it gathers itself: the front legs make one last strong stroke backward, the back legs pull in, the tail starts to rise from the depth.
- Frames 7-12: the body levels out to horizontal, the tail rises up behind it into line with the body, all four legs fold back flat against the sides (feet pointing backward), the head lowers a little and points forward, the eye fixed on the prey to the left.
- Frames 13-18: the first powerful S-shaped tail sweep starts (the tail swings toward the viewer and away again), the body surges forward; frame 18 is EXACTLY the pose of frame 1 of the swimming sheet so it flows straight into it.
Draw the WHOLE crocodile (the game hides the part under water itself: the water line will be at the top of its head and back). Keep the HEAD at the same place in every frame (it only moves forward a tiny bit at the end), nothing cropped. Same size (same scale) in every frame as in the two attached sheets.
```

### K13. Từ bơi đuổi dừng lại thành bơi đứng (k13_boisangdung, 3x6 = 18 khung, không lặp)
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out). The FOURTH attached image is its SWIMMING sprite sheet (body horizontal, legs folded back against the body, tail sweeping). Keep exactly the same size and look as these two sheets.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 6 rows = 18 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): the crocodile stops swimming and settles into treading water in place, a smooth continuous change of posture, like braking in the water.
- Frame 1: EXACTLY the pose of frame 1 of the swimming sheet (body horizontal, legs folded back, tail in line).
- Frames 2-6: the tail stops sweeping and glides straight behind, the body still slides forward a little, the front legs start to open out to the sides.
- Frames 7-12: it BRAKES: the front legs spread wide and push forward against the water, toes spread, the back legs open out, the head lifts a little, the hips sink and the tail starts to drop down into the depth.
- Frames 13-18: the body settles sloped, the tail hanging down diagonally, the legs floating spread out, a small soft bob; frame 18 is EXACTLY the pose of frame 1 of the treading-water sheet so it flows straight into it.
Draw the WHOLE crocodile (the game hides the part under water itself: the water line will be at the top of its head and back). Keep the HEAD at the same place in every frame, nothing cropped (leave room below for the hanging tail). Same size (same scale) in every frame as in the two attached sheets.
```

## K6b. Bị chém lúc đang ở dưới nước, làm lại (k6b_dau, 3x6 = 18 khung, không lặp)
(K6 trước: chân chống thẳng xuống như đứng trên đất.)
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k4b_boi.jpg → k8b_boidung.jpg. Tên lưu: k6b_dau.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is its SWIMMING sprite sheet and the FOURTH its TREADING-WATER sprite sheet: it is ALWAYS in deep water, floating, exactly like in these two sheets. Keep exactly the same size and look.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 6 rows = 18 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no blood, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): the crocodile is slashed on the head by a sword while it floats in deep water, flinches violently, then recovers.
- It is FLOATING in water the whole time, NEVER standing: the legs are NEVER under the body, NEVER pointing straight down, NEVER supporting anything, the belly is never flat on a horizontal line.
- Frames 1-2: the swimming pose (frame 1 = EXACTLY frame 1 of the swimming sheet): body horizontal, legs folded back against the body.
- Frames 3-6: HIT on the head: the head snaps up and back to the right, jaws open in pain, eye squeezed shut, the neck and shoulders rear up out of the water, the front legs fly OUT to the sides, flailing loosely in the water with the toes spread (like arms thrown out in shock), the back legs kick out backward.
- Frames 7-10: the whole body twists in pain, the tail whips UP high behind and curls, the front legs still splayed out and paddling wildly.
- Frames 11-14: the head and the tail come crashing back down to the water level, the legs start to fold back.
- Frames 15-18: it recovers into the swimming pose, eye open and furious, legs folded back flat against the sides; frame 18 = EXACTLY frame 1 of the swimming sheet.
Draw the WHOLE crocodile (the game hides the part under water itself: the water line is at the top of its back). Keep it IN PLACE: the middle of the back at about the same height in every frame, the snout around the same place, nothing cropped (leave room above for the rearing head and the whipping tail). Same size (same scale) in every frame as in the attached sheets.
```

## K9b. Xoay người dưới nước làm lại, từ quay TRÁI sang quay PHẢI (k9b_xoay, 3x8 = 24 khung, không lặp)
(K9 trước vẽ theo kiểu chân chống / bơi cũ, không khớp dáng bơi đứng mới k8b. Game xoay lúc cá sấu gần như đứng yên: bắt đầu và kết thúc ở dáng bơi đứng.)
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k8b_boidung.jpg → k4b_boi.jpg. Tên lưu: k9b_xoay.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out) and the FOURTH its SWIMMING sprite sheet: it is ALWAYS in deep water, floating, exactly like in these sheets. Keep exactly the same size and look.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): floating in deep water, the crocodile TURNS AROUND IN PLACE, from facing LEFT to facing RIGHT, like a real crocodile turning at the surface: it bends its long body into a U and swings its head around, the tail sweeping the other way.
- It is FLOATING the whole time, NEVER standing: the legs are NEVER under the body, NEVER pointing straight down, NEVER supporting anything; they float spread out and paddle to help the turn.
- Frame 1: EXACTLY the pose of frame 1 of the treading-water sheet, facing LEFT.
- Frames 2-8: the head and shoulders start to swing round TOWARD THE VIEWER, the front legs paddle (one pushes back, one reaches out), the body begins to bend, the tail sweeps the opposite way.
- Frames 9-16: the middle of the turn: the body is curled in a U, the head comes round toward us (we see the top of the head and snout in three-quarter view), the tail swings round behind it; the crocodile looks SHORTER because it is bent toward us, but it keeps the SAME SIZE (same scale) as in the other frames.
- Frames 17-23: the head now points to the RIGHT, the body straightens out behind it, the tail follows round to the left, the legs settle spread out.
- Frame 24: EXACTLY the pose of frame 1 of the treading-water sheet, but MIRRORED, facing RIGHT.
The motion is smooth and continuous, slow at the start and the end. Draw the WHOLE crocodile (the game hides the part under water itself: the water line is at the top of its head and back). Keep it IN PLACE: the middle of the body stays at the same spot in every frame, nothing cropped (leave room for the hanging tail). Same size (same scale) in every frame as in the attached sheets.
```

## K14. Húc bè (k14_hucbe, 3x8 = 24 khung, không lặp)
Lượt Nam lên bè đầu tiên: cá sấu rình ở mép bè rồi húc đầu vào cạnh bè (tối đa 3 lần), bè bị đẩy trôi đi và nghiêng, Nam mất thăng bằng. Khối HỒNG #FF00FF = mép bè, game xoá đi (bè thật do game vẽ và tự đẩy trôi).
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k8b_boidung.jpg. Tên lưu: k14_hucbe.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out): it is ALWAYS in deep water, floating, exactly like in that sheet. Keep exactly the same size and look.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, no shadow, no ground line, no text, no numbers, no UI.
In the LEFT part of every cell draw the end of a raft as a plain flat solid MAGENTA #FF00FF rectangle: a horizontal block about as thick as the crocodile's head is tall, its top edge at the height of the top of the crocodile's head in frame 1, its RIGHT end at the same place in every cell just in front of the tip of the snout in frame 1, reaching to the left border of the cell. The magenta block is only a placeholder: no wood, no texture, no outline, no shading on it. It NEVER moves (the game moves the real raft itself).
Animation (plays once): floating in deep water, the crocodile RAMS the end of the raft with its head to shove it away.
- It is FLOATING the whole time, NEVER standing: the legs are NEVER under the body, NEVER pointing straight down, NEVER supporting anything.
- Frame 1: EXACTLY the pose of frame 1 of the treading-water sheet.
- Frames 2-7: it draws back to the RIGHT and sinks a little lower, head lowered, eyes fixed on the raft, the front legs pull back, the tail coils to one side, gathering power.
- Frames 8-10: it LUNGES forward to the LEFT with a powerful tail sweep, head low, the front legs stroke hard backward.
- Frame 11: IMPACT: the top of its head and snout slam into the right end of the magenta block from below and the side (the head overlaps the end of the block a little), jaws CLOSED, the neck and shoulders rising.
- Frames 12-16: it keeps SHOVING: the head pushes up and forward against the end of the block, neck straining, the front legs paddling hard, the tail thrashing.
- Frames 17-24: it lets go, slides back a little to the right and settles; frame 24 is EXACTLY the pose of frame 1 of the treading-water sheet so it flows straight back into it.
The crocodile's head is drawn IN FRONT OF the magenta block where they overlap. Draw the WHOLE crocodile (the game hides the part under water itself: the water line is at the top of its head and back). Keep the middle of the body at about the same height in every frame, nothing cropped (leave room for the hanging tail). Same size (same scale) in every frame as in the treading-water sheet.
```

### K5e. Đớp mạnh làm lại: vồ lên khỏi nước, đập xuống, KHÔNG lăn (k5e_dopmanh, 3x8 = 24 khung, không lặp)
(K5d trước: đoạn lăn tử thần xấu nên đã bị cắt, phần còn lại không trọn. Làm lại cả anim.)
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k4b_boi.jpg. Tên lưu: k5e_dopmanh.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the raft, the ninjas, water or scenery. The THIRD attached image is this crocodile's SWIMMING animation sheet: its frame 1 is the swimming pose this animation starts from and ends on (legs folded back flat against the sides, feet pointing to the tail, big S-shaped tail wave), copy that pose and size exactly.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 3 columns x 8 rows = 24 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame, eyes always on its prey to the left. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no shadow, no ground line, no text, no numbers, no UI.
Animation (plays once): a POWERFUL AMBUSH BITE: swimming in deep water, the crocodile explodes up out of the water at a swimmer to its left, snaps its huge jaws shut on him, then crashes back down and swims on. It NEVER rolls over, NEVER shows its belly, NEVER spins: always seen from the side, back up.
- It is in deep water the whole time, NEVER standing: the legs are NEVER under the body, NEVER pointing down at a floor; they fold back or flail loosely.
- Frame 1: EXACTLY frame 1 of the swimming sheet.
- Frames 2-5: it sinks a little lower and coils: the head dips, the tail bends hard into a deep S, gathering power, the eye narrows.
- Frames 6-9: it ERUPTS up and forward to the LEFT: one huge tail thrust, the head, neck and shoulders surge up high out of the water at a steep angle, the jaws start to open, the front legs fling out forward with claws spread.
- Frames 10-12: the top of the lunge: head and chest high above the water, the jaws gaping WIDE open (all the teeth showing), lunging forward-left, the tail still pushing.
- Frame 13: SNAP: the jaws SLAM shut hard, the head jerked forward-left, the most forward point of the whole animation.
- Frames 14-17: it shakes its head violently LEFT-RIGHT twice with the jaws clamped (side to side only, no roll), while the front of the body starts to fall back down.
- Frames 18-20: the head, chest and front legs crash heavily back down to the water level, the body flattening out, the tail whipping.
- Frames 21-24: it settles back into swimming, the legs folding back flat against the sides; frame 24 is EXACTLY frame 1 of the swimming sheet so it flows straight into it.
Draw the WHOLE crocodile (the game hides the part under water itself: the water line is at the top of its back in frame 1). Keep it IN PLACE: the hips and back half of the body stay at about the same spot and height in every frame, only the head, neck and chest rise up and lunge forward. Nothing cropped (leave room ABOVE for the rising head and open jaws). Same size (same scale) in every frame as in the swimming sheet.
```

### K11b. Cắn vỡ bè làm lại: ngoi thẳng đứng cắn bè, rồi ĐỔ người nằm ngang nổi trên mặt nước (k11b_canbe, 6x5 = 30 khung, không lặp)
(K11 cũ: cắn xong tụt thẳng xuống đáy rồi mới bơi lên -> lúc đổi anim bị giật. Bản mới kết thúc ở đúng dáng bơi đứng k8b, nối thẳng. Khung 1-18 giữ nhịp như K11 để khớp anim bè vỡ R2.)
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → mau_be_thuong.png → k8b_boidung.jpg. Tên lưu: k11b_canbe.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the ninjas, water or scenery. The THIRD attached image is the wooden log raft of my game, ONLY for the look of the broken piece of log in the crocodile's jaws; do NOT draw the raft itself. The FOURTH attached image is the crocodile's TREADING-WATER sprite sheet (floating at the surface, facing left, body sloped, tail hanging down, legs spread out): the animation ENDS exactly on its frame 1, same size.
Create a 2D game sprite sheet of this ONE crocodile: a grid of 6 columns x 5 rows = 30 frames, equal-size SQUARE cells, read left-to-right, top-to-bottom. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, no shadow, no text, no numbers, no UI.
Animation (plays once): the crocodile shoots up from deep water STRAIGHT UP, VERTICAL, and bites a raft above it from below with enormous force, then lets go and TOPPLES FORWARD onto the water, ending floating at the surface. It must NOT sink back down at the end.
- Frames 1-4: deep below, VERTICAL (snout pointing straight UP, tail hanging down, belly toward the left), it rises fast, jaws closed, the tail driving it upward with strong sweeps.
- Frames 5-8: still rising, faster, the jaws open WIDER AND WIDER pointing straight up, every tooth showing.
- Frames 9-10: the head bursts up near the top of the cell, the jaws gaping ENORMOUSLY wide, the front legs flung out to the sides, claws spread.
- Frames 11-12: the jaws SLAM shut with crushing force at the top of the cell (where the raft is), the head jerks.
- Frames 13-18: with the jaws clamped on a broken chunk of wooden log, it THRASHES its head violently left and right, the whole body twisting, the front legs clawing, the tail whipping below.
- Frames 19-21: it tosses the broken log away to the right out of its jaws (the log leaves the cell by frame 21), the jaws open then close.
- Frames 22-27: it TOPPLES FORWARD to the LEFT like a falling tree: the head and chest fall down to the left, the body tilting from vertical to diagonal to almost horizontal, the front legs reaching out forward, the tail swinging up behind; a heavy belly-flop onto the water (the water line), it bounces a little.
- Frames 28-30: it settles floating at the surface FACING LEFT, legs spread out paddling; frame 30 is EXACTLY frame 1 of the treading-water sheet (same pose, same size).
Water line (the game hides the part under water itself, so draw the WHOLE crocodile): it is at about 45% of the cell height from the top. In frames 1-4 the whole crocodile is below it; at the top of the bite (frames 10-18) the head, neck and front legs are above it; from frame 26 the top of the head and back lie just AT the water line, as in the treading-water sheet. Never sink below the water line again after frame 26.
Keep it centered left-right in frames 1-21 (the topple then moves the head to the left side of the cell). Same size (same scale) in every frame, nothing cropped: the crocodile's length is about 85% of the cell height in the vertical frames.
```

## K15. Ăn xác: đớp, lắc xé rồi nuốt (k15_xexac, 3x10 = 30 khung, không lặp)
Cá sấu gặp xác ninja nổi trên sông: bơi tới đớp, lắc đầu xé, nuốt. Xác vẽ trong sheet (game ẩn xác thật khi cá sấu tới). Máu do game thêm.
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k8b_boidung.jpg → xac_ninja.png. Tên lưu: k15_xexac.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out): it is ALWAYS in deep water, floating, exactly like in that sheet. Keep exactly the same size and look. The FOURTH attached image is the CORPSE of a ninja floating face down in the river: use it as the EXACT reference for the corpse.
Create a 2D game sprite sheet of this crocodile EATING that corpse: a grid of 3 columns x 10 rows = 30 frames, equal-size cells (cells 2 times wider than tall), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, NO blood, no shadow, no ground line, no text, no numbers, no UI. Stylised cartoon action, not gory: no wounds, no torn body parts, no bones.
Size: the corpse is about ONE THIRD as long as the crocodile (about as long as its head and neck together), lying horizontally, its back at the height of the top of the crocodile's head in frame 1.
Animation (plays once):
- It is FLOATING the whole time, NEVER standing: the legs are NEVER under the body, NEVER pointing straight down, NEVER supporting anything.
- Frame 1: EXACTLY the pose of frame 1 of the treading-water sheet; the corpse floats in front of its snout to the LEFT, a small gap between them, exactly like the fourth image (head of the corpse to the right).
- Frames 2-6: it glides forward a little toward the corpse, eyes fixed on it, the jaws slowly open wide.
- Frames 7-9: SNAP: the jaws clamp down on the middle of the corpse (around the red belt), the corpse folds limp over the snout.
- Frames 10-18: it SHAKES its head violently from side to side and up and down, lifting the corpse partly up, the corpse flopping limp like a rag (arms and legs swinging), the tail thrashing, the front legs paddling.
- Frames 19-24: it tosses its head up and gulps: the corpse slides deeper into its jaws, first the body, then only the legs hang out of the mouth, then they are gone.
- Frames 25-30: it swallows (the throat bulges and moves down), the jaws close, it settles; frame 30 is EXACTLY the pose of frame 1 of the treading-water sheet, with NO corpse, so it flows straight back into it.
The corpse is drawn IN the crocodile's jaws (the upper jaw in front of it). Draw the WHOLE crocodile and the whole corpse (the game hides the part under water itself: the water line is at the top of its head and back). Keep the middle of the crocodile's body at about the same height in every frame, nothing cropped (leave room for the hanging tail and the lifted corpse). Same size (same scale) in every frame as in the treading-water sheet.
```

## K16. Ăn xác: ngoạm, lăn tử thần kéo xuống nước (k16_lanxac, 3x10 = 30 khung, không lặp)
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k8b_boidung.jpg → xac_ninja.png. Tên lưu: k16_lanxac.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out): it is ALWAYS in deep water, floating, exactly like in that sheet. Keep exactly the same size and look. The FOURTH attached image is the CORPSE of a ninja floating face down in the river: use it as the EXACT reference for the corpse.
Create a 2D game sprite sheet of this crocodile EATING that corpse with a DEATH ROLL: a grid of 3 columns x 10 rows = 30 frames, equal-size cells (cells about 1.6 times wider than tall, with extra empty room at the BOTTOM), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, NO blood, no shadow, no ground line, no text, no numbers, no UI. Stylised cartoon action, not gory: no wounds, no torn body parts, no bones.
Size: the corpse is about ONE THIRD as long as the crocodile (about as long as its head and neck together), lying horizontally, its back at the height of the top of the crocodile's head in frame 1.
Animation (plays once):
- It is FLOATING / SWIMMING the whole time, NEVER standing: the legs are NEVER under the body supporting anything.
- Frame 1: EXACTLY the pose of frame 1 of the treading-water sheet; the corpse floats in front of its snout to the LEFT, a small gap between them, exactly like the fourth image (head of the corpse to the right).
- Frames 2-6: it sinks a little lower and creeps forward, only eyes and nostrils level with the corpse, then the jaws open.
- Frames 7-9: it lunges and clamps its jaws on the corpse (around the chest), pulling it against its snout.
- Frames 10-21: the DEATH ROLL: the crocodile spins its whole body around its own length, TWO full turns: back up, side, BELLY UP (pale belly and legs in the air), side, back up, and again; the tail whips around, the corpse is twisted round with it, limp, held tight in the jaws.
- Frames 22-25: still holding the corpse, it dives DOWN: the crocodile and the corpse move down the cell until both are fully below the height of the crocodile's back in frame 1.
- Frames 26-30: it comes back up ALONE (the corpse is gone, eaten under water), chewing, jaws closing, and settles; frame 30 is EXACTLY the pose of frame 1 of the treading-water sheet, with NO corpse, so it flows straight back into it.
The corpse is drawn IN the crocodile's jaws (the upper jaw in front of it). Draw the WHOLE crocodile and the whole corpse in every frame (the game hides and tints the part under water itself: the water line is at the top of the crocodile's head and back in frame 1). The crocodile does not travel sideways across the cell, only down and back up, nothing cropped. Same size (same scale) in every frame as in the treading-water sheet.
```

## K16b. Ăn xác: rình dưới nước, trồi lên đớp từ dưới, ngả người nặng nề kéo xác xuống (k16b_ngamxac, 3x10 = 30 khung, không lặp)
(Thay K16 lăn tử thần: cá sấu nặng nề, lăn xoay không hợp.)
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k8b_boidung.jpg → xac_ninja.png. Tên lưu: k16b_ngamxac.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out): it is ALWAYS in deep water, floating, exactly like in that sheet. Keep exactly the same size and look. The FOURTH attached image is the CORPSE of a ninja floating face down in the river: use it as the EXACT reference for the corpse.
Create a 2D game sprite sheet of this crocodile EATING that corpse with a HEAVY AMBUSH FROM BELOW: a grid of 3 columns x 10 rows = 30 frames, equal-size cells (cells about 1.5 times wider than tall, with extra empty room at the BOTTOM and at the TOP), read left-to-right, top-to-bottom. Side view, the crocodile FACES LEFT in every frame. Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, NO blood, no shadow, no ground line, no text, no numbers, no UI. Stylised cartoon action, not gory: no wounds, no torn body parts, no bones.
Size: the corpse is about ONE THIRD as long as the crocodile (about as long as its head and neck together), lying horizontally, its back at the height of the top of the crocodile's head in frame 1.
The crocodile is HUGE and HEAVY: every move is slow and powerful, with weight and momentum, like a real crocodile. It NEVER rolls, spins or flips over; its back stays up the whole time.
Animation (plays once):
- It is FLOATING / SWIMMING the whole time, NEVER standing: the legs are NEVER under the body supporting anything.
- Frame 1: EXACTLY the pose of frame 1 of the treading-water sheet; the corpse floats in front of its snout to the LEFT, a small gap between them, exactly like the fourth image (head of the corpse to the right). The corpse stays at that same height until it is grabbed.
- Frames 2-7: it slowly sinks DOWN and glides forward until its head is right BELOW the corpse, legs folded against the body, tail sweeping slowly.
- Frames 8-12: with a strong tail stroke it SURGES UP under the corpse: the head and front of the body rise steeply (head up, about 40 degrees), the jaws open wide from below and close around the middle of the corpse, lifting it a little up; the front legs hang loose.
- Frames 13-18: its own WEIGHT brings it down: the heavy front of the body falls back and slams down forward onto the water level, the corpse held across the jaws, limp, arms and legs dangling; then it shakes its head slowly twice, heavy and short.
- Frames 19-24: still holding the corpse, it sinks slowly and heavily DOWN until the crocodile and the corpse are fully below the height of the crocodile's back in frame 1.
- Frames 25-30: it rises back slowly ALONE (the corpse is gone, eaten under water), jaws closing, a slow swallow (the throat bulges and moves down), and settles; frame 30 is EXACTLY the pose of frame 1 of the treading-water sheet, with NO corpse, so it flows straight back into it.
The corpse is drawn IN the crocodile's jaws (the upper jaw in front of it). Draw the WHOLE crocodile and the whole corpse in every frame (the game hides and tints the part under water itself: the water line is at the top of the crocodile's head and back in frame 1). It does not travel sideways across the cell, only down, up and back, nothing cropped. Same size (same scale) in every frame as in the treading-water sheet.
```

## Cá sấu cắn chết ninja nước (3 cách, game chọn ngẫu nhiên)

## K17. Cắn chết ninja nước: lao tới đớp ngang, lắc, kéo xuống nước (k17_canngang, 3x10 = 30 khung, không lặp)
Cá sấu gặp ninja nước đang bơi đứng: lao tới đớp ngang hông, ninja vùng vẫy, cá sấu lắc nặng nề rồi kéo xuống nước ăn luôn. Ninja vẽ trong sheet (game ẩn ninja thật lúc cá sấu cắn). Máu do game thêm.
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k8b_boidung.jpg → mau_ninja_nuoc.jpg → wninja_idle.jpg. Tên lưu: k17_canngang.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out): it is ALWAYS in deep water, floating, exactly like in that sheet. Keep exactly the same size and look. The FOURTH attached image is a WATER NINJA enemy (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword): EXACT reference for his design. The FIFTH attached image is that ninja's TREADING-WATER sprite sheet (upright in the water, sword ready, full legs drawn below): EXACT reference for his pose and size.
Create a 2D game sprite sheet of this crocodile KILLING that ninja while he treads water: a grid of 3 columns x 10 rows = 30 frames, equal-size cells (cells 2 times wider than tall, with some empty room at the BOTTOM), read left-to-right, top-to-bottom. Side view: the crocodile FACES LEFT in every frame, the ninja is in front of its snout to the LEFT and FACES RIGHT (toward the crocodile).
Size: the ninja standing upright is about ONE THIRD as tall as the crocodile is long (about as tall as its head and neck together). In frame 1 his chest is at the height of the top of the crocodile's head, exactly like in his treading-water sheet.
The crocodile is HUGE and HEAVY: every move is slow and powerful, with weight and momentum, like a real crocodile. It NEVER rolls, spins or flips over; its back stays up the whole time. It is FLOATING / SWIMMING the whole time, NEVER standing: the legs are NEVER under the body supporting anything.
Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, NO blood, no shadow, no ground line, no text, no numbers, no UI. Stylised cartoon action, not gory: no wounds, no torn body parts, no bones.
Animation (plays once):
- Frame 1: the crocodile EXACTLY in the pose of frame 1 of its treading-water sheet; the ninja EXACTLY like frame 1 of his treading-water sheet, in front of the crocodile's snout to the LEFT, a small gap between them.
- Frames 2-4: the ninja notices it too late: he flinches, eyes wide, raises his sword in panic; the crocodile's eyes lock on him, the jaws start to open.
- Frames 5-8: a powerful tail stroke drives it FORWARD (it moves a little to the left), the jaws wide open, then SNAP: they clamp around the ninja's waist (around the red belt), he is pushed back and bent over the snout, his sword arm flung up.
- Frames 9-16: he struggles: hits the snout with the hilt, kicks; the crocodile shakes its head HEAVILY from side to side three times, slow and short (no spinning), lifting him a little; he goes LIMP, the sword drops from his hand and falls away (gone from frame 14 on).
- Frames 17-23: still holding him limp across the jaws, it sinks slowly and heavily DOWN until the crocodile and the ninja are fully below the height of the crocodile's back in frame 1.
- Frames 24-30: it rises back slowly ALONE (the ninja is gone, eaten under water), jaws closing, a slow swallow (the throat bulges and moves down), it glides back to the middle and settles; frame 30 is EXACTLY the pose of frame 1 of its treading-water sheet, with NO ninja, so it flows straight back into it.
The ninja is drawn IN the crocodile's jaws once bitten (the upper jaw in front of him). Draw the WHOLE crocodile and the WHOLE ninja (hood to feet) in every frame: the game hides and tints the part under water itself (the water line is at the top of the crocodile's head and back in frame 1, at the ninja's chest). Nothing cropped. Same size (same scale) in every frame as in the treading-water sheets.
```

## K18. Cắn chết ninja nước: rình dưới nước, trồi lên đớp từ dưới, đổ ập kéo xuống (k18_canduoi, 3x10 = 30 khung, không lặp)
Cá sấu lặn xuống, ninja ngó quanh tìm, cá sấu trồi lên đớp từ dưới, nhấc ninja lên nửa người khỏi nước, đổ ập xuống rồi kéo chìm. Không lăn, không xoay.
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k8b_boidung.jpg → mau_ninja_nuoc.jpg → wninja_idle.jpg. Tên lưu: k18_canduoi.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out): it is ALWAYS in deep water, floating, exactly like in that sheet. Keep exactly the same size and look. The FOURTH attached image is a WATER NINJA enemy (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword): EXACT reference for his design. The FIFTH attached image is that ninja's TREADING-WATER sprite sheet (upright in the water, sword ready, full legs drawn below): EXACT reference for his pose and size.
Create a 2D game sprite sheet of this crocodile KILLING that ninja while he treads water: a grid of 3 columns x 10 rows = 30 frames, equal-size cells (cells about 1.5 times wider than tall, with extra empty room at the BOTTOM and at the TOP), read left-to-right, top-to-bottom. Side view: the crocodile FACES LEFT in every frame, the ninja is in front of its snout to the LEFT and FACES RIGHT (toward the crocodile).
Size: the ninja standing upright is about ONE THIRD as tall as the crocodile is long (about as tall as its head and neck together). In frame 1 his chest is at the height of the top of the crocodile's head, exactly like in his treading-water sheet.
The crocodile is HUGE and HEAVY: every move is slow and powerful, with weight and momentum, like a real crocodile. It NEVER rolls, spins or flips over; its back stays up the whole time. It is FLOATING / SWIMMING the whole time, NEVER standing: the legs are NEVER under the body supporting anything.
Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, NO blood, no shadow, no ground line, no text, no numbers, no UI. Stylised cartoon action, not gory: no wounds, no torn body parts, no bones.
Animation (plays once):
- Frame 1: the crocodile EXACTLY in the pose of frame 1 of its treading-water sheet; the ninja EXACTLY like frame 1 of his treading-water sheet, in front of the crocodile's snout to the LEFT, a small gap between them.
- Frames 2-7: the crocodile slowly sinks DOWN and glides forward until its head is right BELOW the ninja, legs folded against the body, tail sweeping slowly. The ninja looks around nervously left and right, sword ready, he does not see it.
- Frames 8-12: with a strong tail stroke it SURGES UP under him: the head and front of the body rise steeply (head up, about 40 degrees), the jaws open wide from below and close around his waist, LIFTING him half out of the water, his arms and sword flung up in shock, legs kicking.
- Frames 13-18: its own WEIGHT brings it down: the heavy front of the body falls back and slams down forward onto the water level with the ninja held across the jaws; he goes LIMP, the sword falls away (gone from frame 16 on); it shakes its head slowly twice, heavy and short.
- Frames 19-24: still holding him, it sinks slowly and heavily DOWN until the crocodile and the ninja are fully below the height of the crocodile's back in frame 1.
- Frames 25-30: it rises back slowly ALONE (the ninja is gone), jaws closing, a slow swallow, and settles; frame 30 is EXACTLY the pose of frame 1 of its treading-water sheet, with NO ninja, so it flows straight back into it.
The ninja is drawn IN the crocodile's jaws once bitten (the upper jaw in front of him). Draw the WHOLE crocodile and the WHOLE ninja (hood to feet) in every frame: the game hides and tints the part under water itself (the water line is at the top of the crocodile's head and back in frame 1, at the ninja's chest). Nothing cropped. Same size (same scale) in every frame as in the treading-water sheets.
```

## K19. Cắn chết ninja nước: ninja chém trượt, cá sấu đớp, hất đầu nuốt chửng (k19_nuot, 3x10 = 30 khung, không lặp)
Ninja liều chém trước, cá sấu né nhẹ, đớp trúng, hất đầu lên nuốt chửng (kiểu hoạt hình, không ghê). Không lăn, không xoay.
Đính kèm theo thứ tự: k0_chuan.jpg → mau_ca_sau.jpg → k8b_boidung.jpg → mau_ninja_nuoc.jpg → wninja_idle.jpg. Tên lưu: k19_nuot.
```
The FIRST attached image is the giant CROCODILE of my 2D game (free, without ropes). Use it as the EXACT reference for design, colors, scales, spikes, outline style and proportions. The SECOND attached image shows the same crocodile in the scene, only for extra detail; do NOT draw any ropes, the muzzle, the ninjas, water or scenery. The THIRD attached image is its TREADING-WATER sprite sheet (floating in place, body sloped, tail hanging down, legs spread out): it is ALWAYS in deep water, floating, exactly like in that sheet. Keep exactly the same size and look. The FOURTH attached image is a WATER NINJA enemy (black hood and mask, bare muscular torso, black arm wraps, red belt with long red sash ends, baggy black pants, black leg wraps, short sword): EXACT reference for his design. The FIFTH attached image is that ninja's TREADING-WATER sprite sheet (upright in the water, sword ready, full legs drawn below): EXACT reference for his pose and size.
Create a 2D game sprite sheet of this crocodile KILLING that ninja while he treads water: a grid of 3 columns x 10 rows = 30 frames, equal-size cells (cells 2 times wider than tall, with extra empty room at the TOP), read left-to-right, top-to-bottom. Side view: the crocodile FACES LEFT in every frame, the ninja is in front of its snout to the LEFT and FACES RIGHT (toward the crocodile).
Size: the ninja standing upright is about ONE THIRD as tall as the crocodile is long (about as tall as its head and neck together). In frame 1 his chest is at the height of the top of the crocodile's head, exactly like in his treading-water sheet.
The crocodile is HUGE and HEAVY: every move is slow and powerful, with weight and momentum, like a real crocodile. It NEVER rolls, spins or flips over; its back stays up the whole time. It is FLOATING / SWIMMING the whole time, NEVER standing: the legs are NEVER under the body supporting anything.
Plain flat solid #00FF00 green background, NO water drawn, no splashes, no bubbles, NO blood, no shadow, no ground line, no text, no numbers, no UI. Stylised cartoon action, not gory: no wounds, no torn body parts, no bones.
Animation (plays once):
- Frame 1: the crocodile EXACTLY in the pose of frame 1 of its treading-water sheet; the ninja EXACTLY like frame 1 of his treading-water sheet, in front of the crocodile's snout to the LEFT, a small gap between them.
- Frames 2-6: the ninja attacks first: he lunges forward and SLASHES at the crocodile's snout; the crocodile pulls its head back slowly and heavily, the blade only scrapes its thick scales (no wound), the ninja is off balance, leaning forward over the water.
- Frames 7-10: SNAP: the jaws come down and clamp around his chest and arms from above, the sword falls away (gone from frame 10 on), his legs kick.
- Frames 11-17: it raises its HEAD UP high (head and neck up, about 50 degrees, the body stays floating), the ninja held up in the jaws, kicking weakly, then limp; it tosses him a little higher and catches him deeper in the jaws: first his upper body disappears into the mouth, then only his legs hang out.
- Frames 18-23: two heavy gulps: the legs disappear into the mouth, the throat bulges and the bulge moves down the neck.
- Frames 24-30: it lowers its head slowly back down to the water level, jaws closed, licks its teeth, settles; frame 30 is EXACTLY the pose of frame 1 of its treading-water sheet, with NO ninja, so it flows straight back into it.
The ninja is drawn IN the crocodile's jaws once bitten (the upper jaw in front of him). Draw the WHOLE crocodile and the WHOLE ninja (hood to feet) in every frame: the game hides and tints the part under water itself (the water line is at the top of the crocodile's head and back in frame 1, at the ninja's chest). Nothing cropped. Same size (same scale) in every frame as in the treading-water sheets.
```
