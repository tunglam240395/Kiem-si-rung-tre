"""Nam: xoay người giữa không trung khi đang nhảy mà đổi hướng (namjturn, ảnh gốc nam_jturn 4x3).
Khung đầu khớp khung 9 anim jump (sheet hero, mặt phải); khung cuối khớp khung đó LẬT GƯƠNG (mặt trái).
Khớp theo ĐẦU (đỉnh đầu + giữa ngang của 15% trên khung bao: chỉ phần đầu, chưa tới vai) và cỡ theo CHIỀU CAO (thanh kiếm chĩa ra làm khung bao rộng sai lệch).
Như build_croc_tr: khung đầu / khung cuối khớp ĐÚNG chỗ và cỡ khung 0 của anim trước / sau (họa sĩ vẽ gần giống nhưng không trùng):
phép đặt A (khớp khung đầu) và B (khớp khung cuối) theo khung bao (giữa ngang, đỉnh đầu, cỡ = trung bình nhân tỉ lệ rộng / cao);
khung giữa nội suy A -> B theo thứ tự khung, giữ chuyển động họa sĩ vẽ trong ô. Phóng một lần từ ảnh gốc (không méo).
  python build_nam_jturn.py [assets_dir ...]"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "build_croc.py")).read()
exec(_src[_src.index("ROOT ="):_src.index("GRID = {")].replace("OUT = sys.argv[1:]", "_OUT = sys.argv[1:]"))
RAW = os.path.join(ROOT, "art", "raw")
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
# (tên sheet, ảnh gốc, cột, hàng, (sheet, anim, khung) khớp khung đầu, ... khớp khung cuối, khung cuối lật gương)
JK = 9   # khung jump gần đỉnh, co gối (prompt J1: frame 10)
TR = [("namjturn", "nam_jturn", 4, 3, ("hero", "jump", JK), ("hero", "jump", JK), True)]
db = json.loads(open(os.path.join(OUT[0], "sprites.js")).read().split("=", 1)[1].strip().rstrip(";"))
def place(ref):   # khung ref = (sheet, anim, khung) trong game: (trái, trên, rộng, cao) so với neo
    sh, an, k = ref; m = db[sh]; x, y, w, h, ox, oy = m["fr"][str(m["anims"][an]["frames"][k])]
    pg = y // m.get("ph", 10 ** 9); y -= pg * m.get("ph", 0)
    a = np.asarray(Image.open(os.path.join(OUT[0], "%s.a%d.webp" % (sh, pg))).convert("RGBA"))[y:y + h, x:x + w]
    hc, ht, hh = head(a)
    return ox - m["anchor"][0] + hc, oy - m["anchor"][1] + ht, hh
def head(a):   # (giữa ngang của đầu, đỉnh, chiều cao) trong ảnh RGBA
    al = a[..., 3] if a.shape[2] == 4 else a[..., 3]
    ys, xs = np.nonzero(al > 60); y0, y1 = ys.min(), ys.max() + 1; top = ys < y0 + 0.15 * (y1 - y0)
    return (xs[top].min() + xs[top].max() + 1) / 2, y0, y1 - y0
sheets = {}
for nm, raw, C, R, a_nm, b_nm, mir in TR:
    fr = frames_of(raw, C, R); n = len(fr)
    (cA, tA, hA), (cB, tB, hB) = place(a_nm), place(b_nm)
    if mir: cB = -cB
    fa, fb = fr[0], fr[-1]; (hca, hta, hha), (hcb, htb, hhb) = head(fa["im"]), head(fb["im"])
    sA, sB = hA / hha, hB / hhb
    MA = lambda x, y: ((x - fa["x"] - hca) * sA + cA, (y - fa["y"] - hta) * sA + tA)
    MB = lambda x, y: ((x - fb["x"] - hcb) * sB + cB, (y - fb["y"] - htb) * sB + tB)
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
    print(nm, "cỡ khung đầu x%.3f, khung cuối x%.3f, ô %d x %d" % (sA, sB, cw, ch))
for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); d = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items(): sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); d[nm] = meta
    open(p, "w").write(h + "= " + json.dumps(d, indent=1) + ";\n")
