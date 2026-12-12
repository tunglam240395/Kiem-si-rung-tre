"""Cá sấu: 2 anim chuyển tiếp giữa bơi đứng (krtread) và bơi (krswim), chạy sau build_croc.py (đọc cách đặt khung đã có trong sprites.js).
  krgo   (k12_dungsangboi): bơi đứng -> bơi;  krstop (k13_boisangdung): bơi -> bơi đứng; krturn (k9b_xoay); krram (k14_hucbe): húc bè, bơi đứng -> bơi đứng.
Khung đầu / khung cuối khớp ĐÚNG chỗ và cỡ khung 0 của sheet trước / sau (họa sĩ vẽ gần giống nhưng không trùng):
phép đặt A (khớp khung đầu với sheet trước: mép mõm, đỉnh lưng, chiều dài) và B (khớp khung cuối với sheet sau); khung giữa nội suy A -> B
theo thứ tự khung, giữ chuyển động họa sĩ vẽ trong ô. Phóng một lần từ ảnh gốc, cùng tỉ lệ ngang / dọc (không méo).
  python build_croc_tr.py [assets_dir ...]"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "build_croc.py")).read()
exec(_src[_src.index("ROOT ="):_src.index("GRID = {")].replace("OUT = sys.argv[1:]", "_OUT = sys.argv[1:]"))
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
# (tên, ảnh gốc, cột, hàng, sheet khớp khung đầu, sheet khớp khung cuối, khung cuối lật ngược: xoay người quay TRÁI -> PHẢI, khung cuối = krtread lật gương quanh neo)
TR = [("krgo", "k12_dungsangboi", 3, 6, "krtread", "krswim", False), ("krstop", "k13_boisangdung", 3, 6, "krswim", "krtread", False),
      ("krturn", "k9b_xoay", 3, 8, "krtread", "krtread", True), ("krram", "k14_hucbe", 3, 8, "krtread", "krtread", False)]   # krram: húc bè (khối hồng = mép bè, xoá đi)
db = json.loads(open(os.path.join(OUT[0], "sprites.js")).read().split("=", 1)[1].strip().rstrip(";"))
def place(nm):   # khung 0 của sheet trong game: (trái, trên, rộng) so với neo
    m = db[nm]; x, y, w, h, ox, oy = m["fr"][str(m["anims"]["a"]["frames"][0])] if isinstance(m["fr"], dict) else m["fr"][m["anims"]["a"]["frames"][0]]
    return ox - m["anchor"][0], oy - m["anchor"][1], w
sheets = {}
for nm, raw, C, R, a_nm, b_nm, mir in TR:
    MAG_KEY = nm == "krram"; fr = frames_of(raw, C, R, True); n = len(fr)
    (lA, tA, wA), (lB, tB, wB) = place(a_nm), place(b_nm)
    if mir: lB = -(lB + wB)
    fa, fb = fr[0], fr[-1]
    sA, sB = wA / fa["im"].shape[1], wB / fb["im"].shape[1]
    MA = lambda x, y: ((x - fa["x"]) * sA + lA, (y - fa["y"]) * sA + tA)
    MB = lambda x, y: ((x - fb["x"]) * sB + lB, (y - fb["y"]) * sB + tB)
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
    print(nm, "khớp đầu x%.3f (%s), khớp cuối x%.3f (%s), ô %d x %d" % (sA, a_nm, sB, b_nm, cw, ch))
for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); d = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items(): sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); d[nm] = meta
    open(p, "w").write(h + "= " + json.dumps(d, indent=1) + ";\n")
