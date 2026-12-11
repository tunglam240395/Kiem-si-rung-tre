"""Sheet 'cling': Nam bám bè (cgrab: bơi tới bám, cling: bám nghỉ lặp, cpush: đạp chân đẩy bè lặp).
Ảnh gốc vẽ mép bè bằng khối hồng #FF00FF: đo góc trên-trái của khối trong từng ô làm điểm neo (= góc trên mép bè trong game),
rồi xoá khối hồng (cả viền hồng lem). Phóng theo chiều cao đầu cho bằng sheet bơi.
  python build_cling.py"""
import json, os
import cv2
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "game", "assets")
HEAD = 52.4                    # chiều cao đầu trong game (px), bằng sheet bơi
# tên anim, ảnh gốc, cột, hàng, chiều cao đầu gốc (đỉnh tóc -> cằm)
# cgrab / cpush (vẽ lại theo khung 1 của cling): cỡ đo bằng SIFT so với khung 1 cling (cgrab x0.815, cpush x0.936) -> cùng cỡ cling
SRC = [("cgrab", "samurai_cgrab.jpg", 4, 4, 67.5),
       ("cling", "samurai_cling.jpg", 6, 4, 55),      # đo lại theo đầu Nam bơi đứng trong game (khung bám vẽ nhỏ hơn ~7%)
       ("cpush", "samurai_cpush.jpg", 6, 4, 58.8)]
INSET = 6         # bỏ viền ô (sheet có kẻ lưới đen)
SWIM_DY = 26      # điểm neo sheet bơi (mặt nước) thấp hơn mặt gỗ đầu bè bấy nhiêu px
frames = []
for name, raw, C, R, hh in SRC:
    rgb = np.asarray(Image.open(os.path.join(ROOT, "art", "raw", raw)).convert("RGB")).astype(np.float32)
    H, W = rgb.shape[:2]; k = HEAD / hh
    for i in range(C * R):
        c, r = i % C, i // C; x0, y0, x1, y1 = round(c * W / C), round(r * H / R), round((c + 1) * W / C), round((r + 1) * H / R)
        x0, y0, x1, y1 = x0 + INSET, y0 + INSET, x1 - INSET, y1 - INSET
        t = rgb[y0:y1, x0:x1]; R_, G, B = t[..., 0], t[..., 1], t[..., 2]
        spill = G - np.maximum(R_, B)
        al = np.clip((90.0 - spill) / 55.0, 0, 1)
        G2 = np.where(spill > 0, np.maximum(R_, B) + spill * 0.15 * (al < 0.98), G)
        mag = (R_ > 170) & (B > 170) & (G < 110)
        ys, xs = np.nonzero(mag); cols = np.unique(xs)
        bl = float(cols.min()); bt = float(np.median([ys[xs == x].min() for x in cols]))   # góc trên-trái khối hồng = góc mép bè
        ring = cv2.dilate(mag.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
        pink = (np.minimum(R_, B) - G) > 40                                                  # viền hồng lem quanh khối
        al = np.where(mag | (ring & pink), 0, al)
        m = (al > 0.5).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
        keep = [j for j in range(1, n) if st[j, 4] >= 120]
        al = np.where(np.isin(lab, keep) | ((al > 0) & (cv2.dilate(np.isin(lab, keep).astype(np.uint8), np.ones((3, 3))) > 0)), al, 0)
        im = Image.fromarray(np.dstack([R_, G2, B, al * 255]).clip(0, 255).astype(np.uint8))
        bb = im.getbbox(); im = im.crop(bb)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        frames.append((name, im, (bb[0] - bl) * k, (bb[1] - bt) * k))   # góc trên-trái so với neo
def head(im, fx, fy):   # vị trí đỉnh đầu so với neo: (x giữa tóc, y đỉnh tóc)
    a = np.asarray(im)[..., 3]; ys, xs = np.nonzero(a > 128); t = ys.min(); return fx + xs[ys < t + 15].mean(), fy + t
# --- cho liền với anim khác (không giật):
# 1) khung 1 cgrab: đầu trùng đầu Nam bơi đứng (khung 1) -> khoảng cách bắt đầu bám 'grab' và dời dọc giảm dần tới khung 9 (vừa đạp nước vừa nhô lên)
# 2) khung cuối cgrab: đầu trùng khung 1 của anim bám nghỉ -> dời ngang dần từ khung 9
sw = json.loads(open(os.path.join(A, "sprites.js")).read().split("=", 1)[1].strip().rstrip(";"))["swim"]
swi = Image.open(os.path.join(A, "swim.webp")); f0 = sw["anims"]["idle"]["frames"][0]; cw0, ch0 = sw["cell"], sw["cellH"]
c0 = swi.crop(((f0 % sw["cols"]) * cw0, (f0 // sw["cols"]) * ch0, (f0 % sw["cols"]) * cw0 + cw0, (f0 // sw["cols"]) * ch0 + ch0))
shx, shy = head(c0, -sw["anchor"][0], -sw["anchor"][1]); shy += SWIM_DY      # đầu bơi đứng, toạ độ neo bơi -> neo mép bè (chưa tính khoảng cách ngang)
G = [i for i, f in enumerate(frames) if f[0] == "cgrab"]; L0 = next(i for i, f in enumerate(frames) if f[0] == "cling")
h = [head(*frames[i][1:]) for i in G]; hl = head(*frames[L0][1:])
GRAB = round(h[0][0] - shx)          # neo bơi nằm cách mép bè GRAB px (đầu trùng nhau)
dy0 = shy - h[0][1]; K = 8                                                       # khung 9 (chỉ số 8): hết dời dọc, bắt đầu dời ngang
dxe = hl[0] - h[-1][0]; dye = hl[1] - h[-1][1]
for j, i in enumerate(G):
    t1 = max(0.0, 1 - j / K); t1 = t1 * t1 * (3 - 2 * t1)
    t2 = min(1.0, max(0.0, (j - K) / (len(G) - 1 - K))); t2 = t2 * t2 * (3 - 2 * t2)
    n, im, fx, fy = frames[i]; frames[i] = (n, im, fx + dxe * t2, fy + dy0 * t1 + dye * t2)
P = [i for i, f in enumerate(frames) if f[0] == "cpush"]; hp = head(*frames[P[0]][1:])   # 3) cpush: dời cả anim cho đầu khung 1 trùng đầu khung 1 bám nghỉ
pdx, pdy = hl[0] - hp[0], hl[1] - hp[1]
for i in P: n, im, fx, fy = frames[i]; frames[i] = (n, im, fx + pdx, fy + pdy)
print("cpush dời", round(pdx, 1), round(pdy, 1))
print("grab", GRAB, "dời dọc đầu", round(dy0, 1), "dời cuối", round(dxe, 1), round(dye, 1))
fx0 = min(f[2] for f in frames); fy0 = min(f[3] for f in frames)
fx1 = max(f[2] + f[1].width for f in frames); fy1 = max(f[3] + f[1].height for f in frames)
cw, ch = round(fx1 - fx0) + 4, round(fy1 - fy0) + 4; ax, ay = -fx0 + 2, -fy0 + 2; COLS = 8
rows = -(-len(frames) // COLS)
sheet = Image.new("RGBA", (cw * COLS, ch * rows)); anims = {}
for n, (name, im, fx, fy) in enumerate(frames):
    sheet.alpha_composite(im, ((n % COLS) * cw + round(ax + fx), (n // COLS) * ch + round(ay + fy)))
    anims.setdefault(name, []).append(n)
sheet.save(os.path.join(A, "cling.webp"), lossless=True, method=6)
p = os.path.join(A, "sprites.js"); db = json.loads(open(p).read().split("=", 1)[1].strip().rstrip(";"))
db["cling"] = {"cell": cw, "cellH": ch, "cols": COLS, "anchor": [round(ax, 1), round(ay, 1)],
               "anims": {k: {"frames": v, "count": len(v)} for k, v in anims.items()}, "grab": GRAB}
open(p, "w").write("window.SPRITES = " + json.dumps(db, indent=1) + ";\n")
print("ô", cw, ch, "neo", round(ax, 1), round(ay, 1), {k: len(v) for k, v in anims.items()}, sheet.size)
