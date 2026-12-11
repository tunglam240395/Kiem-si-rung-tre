"""Sheet 'wninja2': ninja nước khi lên bè (thủ thế, chạy, chém, trúng đòn, chết văng xuống sông, nhảy từ nước lên bè).
Phóng theo chiều cao đầu (đỉnh mũ trùm -> đáy khăn che mặt) = 62px như 'wninja'. Neo = giữa thân / mặt bè (đường chân) như ninja thường:
mỗi khung giữ vị trí trong ô gốc, đường chân của sheet = đáy chân thấp nhất trong các khung đứng trên sàn."""
import json, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "game", "assets")
HEAD = 62.0
# tên anim, ảnh gốc, cột, hàng, chiều cao đầu gốc, khung tham chiếu (giữa thân), các khung đứng trên sàn (lấy đường chân)
SRC = [("idle", "wninja_stand", 6, 5, 66, 0, range(30)),
       ("run", "wninja_run", 6, 4, 71, 0, range(24)),
       ("attack", "wninja_slash", 6, 4, 70, 0, range(24)),
       ("hurt", "wninja_shurt", 4, 4, 88, 0, range(16)),
       ("death", "wninja_sdeath", 6, 4, 73, 0, range(10)),
       ("jumpup", "wninja_jumpup", 6, 4, 63, 23, range(18, 24))]
frames = []
for name, d, C, R, hh, ref, gr in SRC:
    FR = os.path.join(ROOT, "art", "frames", d)
    SW, SH = Image.open(os.path.join(ROOT, "art", "raw", d + ".jpg")).size; cw, ch = SW / C, SH / R
    meta = {m["i"]: m for m in json.load(open(os.path.join(FR, "meta.json")))}
    k = HEAD / hh
    ax = meta[ref]["torso_x"] - meta[ref]["cell"][1] * cw
    ay = max(meta[i]["feet"] - meta[i]["cell"][0] * ch for i in gr if i in meta)
    for i in sorted(meta):
        m = meta[i]; px, py = m["box"][0] - m["cell"][1] * cw, m["box"][1] - m["cell"][0] * ch
        im = Image.open(os.path.join(FR, f"f{i:02d}.png")).convert("RGBA")
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        frames.append((name, im, (px - ax) * k, (py - ay) * k))
x0 = min(f[2] for f in frames); y0 = min(f[3] for f in frames)
x1 = max(f[2] + f[1].width for f in frames); y1 = max(f[3] + f[1].height for f in frames)
cw, ch = round(x1 - x0) + 4, round(y1 - y0) + 4; ax, ay = -x0 + 2, -y0 + 2; COLS = 10
rows = -(-len(frames) // COLS)
sheet = Image.new("RGBA", (cw * COLS, ch * rows)); anims = {}
for n, (name, im, fx, fy) in enumerate(frames):
    sheet.alpha_composite(im, ((n % COLS) * cw + round(ax + fx), (n // COLS) * ch + round(ay + fy)))
    anims.setdefault(name, []).append(n)
sheet.save(os.path.join(A, "wninja2.webp"), quality=88, method=6)
p = os.path.join(A, "sprites.js"); db = json.loads(open(p).read().split("=", 1)[1].strip().rstrip(";"))
db["wninja2"] = {"cell": cw, "cellH": ch, "cols": COLS, "anchor": [round(ax, 1), round(ay, 1)],
                 "anims": {k: {"frames": v, "count": len(v)} for k, v in anims.items()}}
open(p, "w").write("window.SPRITES = " + json.dumps(db, indent=1) + ";\n")
print("ô", cw, ch, "neo", round(ax, 1), round(ay, 1), {k: len(v) for k, v in anims.items()}, sheet.size)
