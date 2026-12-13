"""Nam: bật từ dưới nước lên nhảy (namwj: từ đứng bơi, ảnh gốc nam_wjump 4x3; namwj2: từ bơi, nam_wjump2 4x3 kẻ ô).
Khung đầu khớp khung 0 anim swim idle / swim (sheet swim), khung cuối khớp khung 1 anim jump (sheet hero).
Toạ độ sheet theo NEO SHEET HERO: game đổi sang sheet hero lúc bật thì hạ z DIP_C (giữ cằm tại chỗ), nên neo hero = neo swim + DIP_C (y).
Khớp theo ĐẦU (giữa ngang của 15% trên khung bao + đỉnh đầu), cỡ theo chiều cao khung bao (như build_nam_jturn); khung giữa nội suy A -> B.
Không phóng to quá ảnh gốc (cỡ <= 1).
  python build_nam_wjump.py [assets_dir ...]"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "build_croc.py")).read()
exec(_src[_src.index("ROOT ="):_src.index("GRID = {")].replace("OUT = sys.argv[1:]", "_OUT = sys.argv[1:]"))
RAW = os.path.join(ROOT, "art", "raw")
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
DIP_C = 170   # game.js DIP_C
TR = [("namwj", "nam_wjump", 4, 3, ("swim", "idle", 0)), ("namwj2", "nam_wjump2", 4, 3, ("swim", "swim", 0))]
JB = ("hero", "jump", 1)
db = json.loads(open(os.path.join(OUT[0], "sprites.js")).read().split("=", 1)[1].strip().rstrip(";"))
def head(a):   # (giữa ngang của đầu, đỉnh, chiều cao) trong ảnh RGBA
    ys, xs = np.nonzero(a[..., 3] > 60); y0, y1 = ys.min(), ys.max() + 1; top = ys < y0 + 0.15 * (y1 - y0)
    return (xs[top].min() + xs[top].max() + 1) / 2, y0, y1 - y0
def place(ref):   # khung ref trong game, theo neo của chính sheet đó: (giữa đầu x, đỉnh y, cao)
    sh, an, k = ref; m = db[sh]; x, y, w, h, ox, oy = m["fr"][str(m["anims"][an]["frames"][k])]
    pg = y // m.get("ph", 10 ** 9); y -= pg * m.get("ph", 0)
    a = np.asarray(Image.open(os.path.join(OUT[0], "%s.a%d.webp" % (sh, pg))).convert("RGBA"))[y:y + h, x:x + w]
    hc, ht, hh = head(a)
    return ox - m["anchor"][0] + hc, oy - m["anchor"][1] + ht, hh
sheets = {}
for nm, raw, C, R, a_ref in TR:
    fr = frames_of(raw, C, R); n = len(fr)
    (cA, tA, hA), (cB, tB, hB) = place(a_ref), place(JB); tA -= DIP_C   # swim -> toạ độ neo hero
    fa, fb = fr[0], fr[-1]; (hca, hta, hha), (hcb, htb, hhb) = head(fa["im"]), head(fb["im"])
    sA, sB = min(1, hA / hha), min(1, hB / hhb)
    def MA(x, y, fa=fa, hca=hca, hta=hta, sA=sA, cA=cA, tA=tA): return ((x - fa["x"] - hca) * sA + cA, (y - fa["y"] - hta) * sA + tA)
    def MB(x, y, fb=fb, hcb=hcb, htb=htb, sB=sB, cB=cB, tB=tB): return ((x - fb["x"] - hcb) * sB + cB, (y - fb["y"] - htb) * sB + tB)
    ims = []
    for i, f in enumerate(fr):
        u = i / (n - 1); s = sA + (sB - sA) * u
        (xa, ya), (xb, yb) = MA(f["x"], f["y"]), MB(f["x"], f["y"])
        im = Image.fromarray(f["im"]).resize((round(f["im"].shape[1] * s), round(f["im"].shape[0] * s)), Image.LANCZOS)
        ims.append((im, xa + (xb - xa) * u, ya + (yb - ya) * u))
    x0 = min(p[1] for p in ims); y0 = min(p[2] for p in ims); x1 = max(p[1] + p[0].width for p in ims); y1 = max(p[2] + p[0].height for p in ims)
    cw, ch = round(x1 - x0) + 4, round(y1 - y0) + 4; ax, ay = -x0 + 2, -y0 + 2
    CO = max(1, min(n, 4000 // cw)); RO = -(-n // CO); sh = Image.new("RGBA", (cw * CO, ch * RO))
    for k, (im, fx, fy) in enumerate(ims): sh.alpha_composite(im, ((k % CO) * cw + round(ax + fx), (k // CO) * ch + round(ay + fy)))
    sheets[nm] = (sh, {"cell": cw, "cellH": ch, "cols": CO, "anchor": [round(ax, 1), round(ay, 1)], "anims": {"a": {"frames": list(range(n)), "count": n}}})
    print(nm, "cỡ khung đầu x%.3f (cần %.3f), khung cuối x%.3f (cần %.3f), ô %d x %d" % (sA, hA / hha, sB, hB / hhb, cw, ch))
for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); d = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items(): sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); d[nm] = meta
    open(p, "w").write(h + "= " + json.dumps(d, indent=1) + ";\n")
