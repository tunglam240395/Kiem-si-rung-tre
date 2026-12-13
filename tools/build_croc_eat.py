"""Cá sấu ăn xác ninja nước: 2 anim, bơi đứng -> bơi đứng (khung đầu / cuối khớp khung 0 krtread), xác vẽ sẵn trong sheet.
  krxe   (k15_xexac):    đớp, lắc xé, nuốt;   krngam (k16b_ngamxac): rình dưới nước, trồi lên đớp từ dưới, đổ ập xuống, ngậm xác chìm, trồi lại một mình.
Như build_croc_tr (phép đặt A khớp khung đầu, B khớp khung cuối, khung giữa nội suy), nhưng khung đầu có cả XÁC: đo khớp chỉ theo thân cá sấu
(mảng liền lớn nhất), xác là các mảng còn lại -> ghi vị trí xác trong khung 0 so với neo (toạ độ sheet, cá sấu quay TRÁI): meta "corpse" = [giữa x, đáy y, rộng]
để game cho cá sấu dừng đúng chỗ xác trong sheet trùng xác thật.
  python build_croc_eat.py [assets_dir ...]"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "build_croc.py")).read()
exec(_src[_src.index("ROOT ="):_src.index("GRID = {")].replace("OUT = sys.argv[1:]", "_OUT = sys.argv[1:]"))
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
TR = [("krxe", "k15_xexac", 3, 10), ("krngam", "k16b_ngamxac", 3, 10)]
db = json.loads(open(os.path.join(OUT[0], "sprites.js")).read().split("=", 1)[1].strip().rstrip(";"))
def place(nm):
    m = db[nm]; x, y, w, h, ox, oy = m["fr"][str(m["anims"]["a"]["frames"][0])] if isinstance(m["fr"], dict) else m["fr"][m["anims"]["a"]["frames"][0]]
    return ox - m["anchor"][0], oy - m["anchor"][1], w
def split(f):   # khung đầu: thân cá sấu (mảng lớn nhất) và xác (các mảng còn lại), toạ độ trong ô
    a = (f["im"][..., 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(a, 8)
    big = 1 + int(np.argmax(st[1:, 4])); cx, cy, cw, ch = st[big][:4]
    rest = [i for i in range(1, n) if i != big and st[i][4] > 150]
    xs = [st[i][0] for i in rest] + [st[i][0] + st[i][2] for i in rest]; ys = [st[i][1] for i in rest] + [st[i][1] + st[i][3] for i in rest]
    return (f["x"] + cx, f["y"] + cy, cw), (f["x"] + min(xs), f["y"] + min(ys), max(xs) - min(xs), max(ys) - min(ys))
(lT, tT, wT) = place("krtread"); sheets = {}
for nm, raw, C, R in TR:
    fr = frames_of(raw, C, R, True); n = len(fr)
    (ax0, ay0, aw), (kx, ky, kw, kh) = split(fr[0]); fb = fr[-1]
    sA, sB = wT / aw, wT / fb["im"].shape[1]
    MA = lambda x, y: ((x - ax0) * sA + lT, (y - ay0) * sA + tT)
    MB = lambda x, y: ((x - fb["x"]) * sB + lT, (y - fb["y"]) * sB + tT)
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
    (cx0, cy0), (cx1, cy1) = MA(kx, ky), MA(kx + kw, ky + kh)
    corpse = [round((cx0 + cx1) / 2, 1), round(cy1, 1), round(cx1 - cx0, 1)]
    sheets[nm] = (sh, {"cell": cw, "cellH": ch, "cols": CO, "anchor": [round(ax, 1), round(ay, 1)], "anims": {"a": {"frames": list(range(n)), "count": n}}, "corpse": corpse})
    print(nm, "khớp đầu x%.3f, khớp cuối x%.3f, ô %d x %d, xác %s" % (sA, sB, cw, ch, corpse))
for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); d = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items(): sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); d[nm] = meta
    open(p, "w").write(h + "= " + json.dumps(d, indent=1) + ";\n")
