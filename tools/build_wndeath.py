"""Ninja nước: 3 dáng chết thêm (game chọn ngẫu nhiên cùng dáng cũ 'death' trong sheet wninja), chạy sau build_wninja.py.
  wndeath2 (nn_death2): chém ngực, ngã ngửa, nổi ngửa mặt;  wndeath3 (nn_death3): đâm bụng, chìm thẳng xuống;
  wndeath4 (nn_death4): chém vai, xoay nửa vòng, đổ nghiêng, nổi nghiêng duỗi người.
Khung 0 họa sĩ vẽ theo khung 0 bơi đứng: đặt khung 0 khớp đúng chỗ và cỡ khung 0 anim idle của wninja (giữa ngang, đỉnh mũ trùm,
cỡ = trung bình nhân tỉ lệ rộng / cao); mọi khung dùng chung phép đặt đó -> giữ nguyên chuyển động họa sĩ vẽ trong ô (ngã, chìm).
  python build_wndeath.py [assets_dir ...]"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "build_croc.py")).read()
exec(_src[_src.index("ROOT ="):_src.index("GRID = {")].replace("OUT = sys.argv[1:]", "_OUT = sys.argv[1:]"))
RAW = os.path.join(ROOT, "art", "raw")
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
SRC = [("wndeath2", "nn_death2", 6, 4), ("wndeath3", "nn_death3", 6, 4), ("wndeath4", "nn_death4", 6, 4)]
db = json.loads(open(os.path.join(OUT[0], "sprites.js")).read().split("=", 1)[1].strip().rstrip(";"))
m = db["wninja"]; _x, _y, wA, hA, ox, oy = m["fr"][str(m["anims"]["idle"]["frames"][0])]; lA, tA = ox - m["anchor"][0], oy - m["anchor"][1]
sheets = {}
for nm, raw, C, R in SRC:
    fr = frames_of(raw, C, R); n = len(fr); fa = fr[0]
    s = (wA / fa["im"].shape[1] * hA / fa["im"].shape[0]) ** .5; cx = fa["x"] + fa["im"].shape[1] / 2
    ims = []
    for f in fr:
        im = Image.fromarray(f["im"]).resize((round(f["im"].shape[1] * s), round(f["im"].shape[0] * s)), Image.LANCZOS)
        ims.append((im, (f["x"] - cx) * s + lA + wA / 2, (f["y"] - fa["y"]) * s + tA))
    x0 = min(p[1] for p in ims); y0 = min(p[2] for p in ims); x1 = max(p[1] + p[0].width for p in ims); y1 = max(p[2] + p[0].height for p in ims)
    cw, ch = round(x1 - x0) + 4, round(y1 - y0) + 4; ax, ay = -x0 + 2, -y0 + 2
    CO = max(1, min(n, 4000 // cw)); RO = -(-n // CO); sh = Image.new("RGBA", (cw * CO, ch * RO))
    for k, (im, fx, fy) in enumerate(ims): sh.alpha_composite(im, ((k % CO) * cw + round(ax + fx), (k // CO) * ch + round(ay + fy)))
    sheets[nm] = (sh, {"cell": cw, "cellH": ch, "cols": CO, "anchor": [round(ax, 1), round(ay, 1)], "anims": {"a": {"frames": list(range(n)), "count": n}}})
    print(nm, "x%.3f (rộng %.2f cao %.2f), %d khung, ô %d x %d" % (s, wA / fa["im"].shape[1], hA / fa["im"].shape[0], n, cw, ch))
for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); d = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items(): sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); d[nm] = meta
    open(p, "w").write(h + "= " + json.dumps(d, indent=1) + ";\n")
