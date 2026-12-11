"""Sheet 'wninja': ninja nước (bơi đứng, bơi ngang, chém, trồi lên, trúng đòn, chết nổi xác).
Như build_swim: mỗi khung giữ vị trí trong ô gốc, phóng theo chiều cao đầu (đỉnh mũ trùm -> đáy khăn che mặt) cho bằng nhau,
điểm neo = điểm mặt nước trên người (ngực khi đứng bơi, lưng khi bơi ngang / nổi xác). Neo có thể đổi dần giữa các khung (chết: ngực -> lưng)."""
import json, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "game", "assets")
HEAD = 62.0                     # chiều cao đầu trong game (px) = ninja thường
# tên, ảnh gốc (art/raw, khung ở art/frames/<tên ảnh>), cột, hàng, chiều cao đầu gốc, điểm mặt nước (toạ độ ô) theo khung
SRC = [("idle", "wninja_idle", 6, 5, 61, {0: (117, 97)}),
       ("swim", "wninja_swim", 6, 5, 72, {0: (235, 85)}),
       ("attack", "wninja_attack", 6, 4, 68, {0: (142, 116)}),
       ("rise", "wninja_rise", 6, 3, 80, {17: (89, 177)}),
       ("hurt", "wninja_hurt", 4, 4, 95, {0: (156, 148)}),
       ("death", "wninja_death", 6, 4, 77, {0: (141, 163), 4: (141, 163), 11: (141, 105), 23: (141, 105)})]
def at(pts, i):
    ks = sorted(pts)
    if i <= ks[0]: return pts[ks[0]]
    if i >= ks[-1]: return pts[ks[-1]]
    for a, b in zip(ks, ks[1:]):
        if a <= i <= b:
            t = (i - a) / (b - a); return tuple(pts[a][j] + (pts[b][j] - pts[a][j]) * t for j in (0, 1))
frames = []
for name, d, C, R, hh, pts in SRC:
    FR = os.path.join(ROOT, "art", "frames", d)
    SW, SH = Image.open(os.path.join(ROOT, "art", "raw", d + ".jpg")).size
    meta = {m["i"]: m for m in json.load(open(os.path.join(FR, "meta.json")))}
    k = HEAD / hh
    for i in sorted(meta):
        m = meta[i]; px, py = m["box"][0] - m["cell"][1] * SW / C, m["box"][1] - m["cell"][0] * SH / R
        cx, cy = at(pts, i)
        im = Image.open(os.path.join(FR, f"f{i:02d}.png")).convert("RGBA")
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        frames.append((name, im, (px - cx) * k, (py - cy) * k))
x0 = min(f[2] for f in frames); y0 = min(f[3] for f in frames)
x1 = max(f[2] + f[1].width for f in frames); y1 = max(f[3] + f[1].height for f in frames)
cw, ch = round(x1 - x0) + 4, round(y1 - y0) + 4; ax, ay = -x0 + 2, -y0 + 2; COLS = 10
rows = -(-len(frames) // COLS)
sheet = Image.new("RGBA", (cw * COLS, ch * rows)); anims = {}
for n, (name, im, fx, fy) in enumerate(frames):
    sheet.alpha_composite(im, ((n % COLS) * cw + round(ax + fx), (n // COLS) * ch + round(ay + fy)))
    anims.setdefault(name, []).append(n)
sheet.save(os.path.join(A, "wninja.webp"), quality=88, method=6)
p = os.path.join(A, "sprites.js"); db = json.loads(open(p).read().split("=", 1)[1].strip().rstrip(";"))
db["wninja"] = {"cell": cw, "cellH": ch, "cols": COLS, "anchor": [round(ax, 1), round(ay, 1)],
                "anims": {k: {"frames": v, "count": len(v)} for k, v in anims.items()}}
open(p, "w").write("window.SPRITES = " + json.dumps(db, indent=1) + ";\n")
print("ô", cw, ch, "neo", round(ax, 1), round(ay, 1), {k: len(v) for k, v in anims.items()}, sheet.size)
