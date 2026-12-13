"""Ninja nước: 3 anim chuyển tiếp giữa bơi đứng (wninja idle) và bơi (wninja swim), chạy sau build_wninja.py (đọc cách đặt khung trong sprites.js).
  nngo   (nn_go):   bơi đứng -> bơi;  nnstop (nn_stop): bơi -> bơi đứng;  nnturn (nn_turn): xoay người quay PHẢI -> TRÁI, bơi đứng -> bơi đứng.
Như build_croc_tr: khung đầu / khung cuối khớp ĐÚNG chỗ và cỡ khung 0 của anim trước / sau (họa sĩ vẽ gần giống nhưng không trùng):
phép đặt A (khớp khung đầu) và B (khớp khung cuối) theo khung bao (giữa ngang, đỉnh mũ trùm, cỡ = trung bình nhân tỉ lệ rộng / cao);
khung giữa nội suy A -> B theo thứ tự khung, giữ chuyển động họa sĩ vẽ trong ô. Phóng một lần từ ảnh gốc (không méo).
nnturn: khung cuối = khung 0 bơi đứng lật gương quanh neo (game vẽ ngược lại khi ninja quay trái).
  python build_wninja_tr.py [assets_dir ...]"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "build_croc.py")).read()
exec(_src[_src.index("ROOT ="):_src.index("GRID = {")].replace("OUT = sys.argv[1:]", "_OUT = sys.argv[1:]"))
RAW = os.path.join(ROOT, "art", "raw")
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
# (tên sheet, ảnh gốc, cột, hàng, anim khớp khung đầu, anim khớp khung cuối, khung cuối lật gương)
TR = [("nngo", "nn_go", 3, 6, "idle", "swim", False), ("nnstop", "nn_stop", 3, 6, "swim", "idle", False),
      ("nnturn", "nn_turn", 3, 6, "idle", "idle", True)]
db = json.loads(open(os.path.join(OUT[0], "sprites.js")).read().split("=", 1)[1].strip().rstrip(";"))
def place(an):   # khung 0 của anim wninja trong game: (trái, trên, rộng, cao) so với neo
    m = db["wninja"]; x, y, w, h, ox, oy = m["fr"][str(m["anims"][an]["frames"][0])]
    return ox - m["anchor"][0], oy - m["anchor"][1], w, h
sheets = {}
for nm, raw, C, R, a_nm, b_nm, mir in TR:
    fr = frames_of(raw, C, R); n = len(fr)
    (lA, tA, wA, hA), (lB, tB, wB, hB) = place(a_nm), place(b_nm)
    if mir: lB = -(lB + wB)
    fa, fb = fr[0], fr[-1]
    sA = (wA / fa["im"].shape[1] * hA / fa["im"].shape[0]) ** .5; sB = (wB / fb["im"].shape[1] * hB / fb["im"].shape[0]) ** .5
    cxa, cxb = fa["x"] + fa["im"].shape[1] / 2, fb["x"] + fb["im"].shape[1] / 2
    MA = lambda x, y: ((x - cxa) * sA + lA + wA / 2, (y - fa["y"]) * sA + tA)
    MB = lambda x, y: ((x - cxb) * sB + lB + wB / 2, (y - fb["y"]) * sB + tB)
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
    print(nm, "khớp đầu x%.3f (%s, rộng %.2f cao %.2f), khớp cuối x%.3f (%s, rộng %.2f cao %.2f), ô %d x %d" % (
        sA, a_nm, wA / fa["im"].shape[1], hA / fa["im"].shape[0], sB, b_nm, wB / fb["im"].shape[1], hB / fb["im"].shape[0], cw, ch))
for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); d = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items(): sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); d[nm] = meta
    open(p, "w").write(h + "= " + json.dumps(d, indent=1) + ";\n")
