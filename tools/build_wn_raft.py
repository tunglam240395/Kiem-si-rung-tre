"""Ninja nước trên bè bị chém: wnraftfall (nn_raftfall: ngã khỏi bè xuống nước, trồi lên bơi đứng), wnraftdie (nn_raftdie: chết, rơi xuống nước, nổi xác úp mặt).
Ảnh gốc 6x4, không kẻ ô. Họa sĩ vẽ cú rơi trong ô nhưng không đúng độ cao bè -> nước của game:
  - khung TRƯỚC lúc rơi (f <= fall[0]) đặt theo khung 0 dáng đứng trên bè (wninja2 idle, neo = chân trên mặt bè)
  - khung SAU lúc rơi (f >= fall[1]; wnraftfall: từ khung 10 họa sĩ đã cắt chân ngang mặt nước) đặt theo khung đích dưới nước (wninja idle 0 / wninja death khung cuối, neo = điểm mặt nước trên người)
  - giữa: nội suy theo u = smoothstep (lưu meta fall), game dời neo từ mặt bè xuống mặt nước theo đúng u đó.
Khớp: đỉnh đầu + giữa ngang của phần trên người (45% trên của khung bao: đầu, vai, tay; tránh chân bị nước che / dạng chân).
Cỡ: khung đầu theo khung bao đứng (trung bình nhân rộng/cao); wnraftfall khung cuối bị cắt ngang ở mặt nước -> giữ cùng cỡ khung đầu;
wnraftdie khung cuối (xác nằm ngang, đủ người) đo theo khung bao. Phóng một lần từ ảnh gốc.
  python build_wn_raft.py [assets_dir ...]"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "build_croc.py")).read()
exec(_src[_src.index("ROOT ="):_src.index("GRID = {")].replace("OUT = sys.argv[1:]", "_OUT = sys.argv[1:]"))
RAW = os.path.join(ROOT, "art", "raw")
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
# (tên sheet, ảnh gốc, khung đích (sheet, anim, khung: -1 = cuối), cỡ khung cuối theo khung bao?, fall [bắt đầu rơi, chạm nước])
TR = [("wnraftfall", "nn_raftfall", ("wninja", "idle", 0), False, [5, 10]),
      ("wnraftdie", "nn_raftdie", ("wninja", "death", -1), True, [5, 10])]
db = json.loads(open(os.path.join(OUT[0], "sprites.js")).read().split("=", 1)[1].strip().rstrip(";"))
def ref(sh, an, k):   # khung trong game: ảnh RGBA trong ô + vị trí góc trái trên so với neo
    m = db[sh]; idx = m["anims"][an]["frames"][k]; x, y, w, h, ox, oy = m["fr"][str(idx)]
    atl = np.asarray(Image.open(os.path.join(OUT[0], sh + ".a0.webp")).convert("RGBA"))
    return atl[y:y + h, x:x + w], ox - m["anchor"][0], oy - m["anchor"][1]
def key_pts(a):   # (giữa ngang phần trên, đỉnh, rộng, cao) của ảnh RGBA
    ys, xs = np.nonzero(a[..., 3] > 60); y0, y1 = ys.min(), ys.max() + 1; top = ys < y0 + 0.45 * (y1 - y0)
    return (xs[top].min() + xs[top].max() + 1) / 2, y0, xs.max() + 1 - xs.min(), y1 - y0
def sm(u): u = min(1, max(0, u)); return u * u * (3 - 2 * u)
sheets = {}
for nm, raw, (bs, ban, bk), bbox_end, FL in TR:
    fr = frames_of(raw, 6, 4); n = len(fr)
    A, lA, tA = ref("wninja2", "idle", 0); B, lB, tB = ref(bs, ban, bk if bk >= 0 else db[bs]["anims"][ban]["count"] - 1)
    cA, yA, wA, hA = key_pts(A); cB, yB, wB, hB = key_pts(B)
    f0, f1 = fr[0], fr[-1]; c0, y0, w0, h0 = key_pts(f0["im"]); c1, y1, w1, h1 = key_pts(f1["im"])
    sA = (wA / w0 * hA / h0) ** .5; sB = (wB / w1 * hB / h1) ** .5 if bbox_end else sA
    ims = []
    for i, f in enumerate(fr):
        u = sm((i - FL[0]) / (FL[1] - FL[0])); s = sA + (sB - sA) * u
        # cùng một điểm của ô ảnh gốc (góc khung i) theo phép đặt A và phép đặt B
        xa = (f["x"] - (f0["x"] + c0)) * sA + lA + cA; ya = (f["y"] - (f0["y"] + y0)) * sA + tA + yA
        xb = (f["x"] - (f1["x"] + c1)) * sB + lB + cB; yb = (f["y"] - (f1["y"] + y1)) * sB + tB + yB
        im = Image.fromarray(f["im"]).resize((round(f["im"].shape[1] * s), round(f["im"].shape[0] * s)), Image.LANCZOS)
        ims.append((im, xa + (xb - xa) * u, ya + (yb - ya) * u))
    X0 = min(p[1] for p in ims); Y0 = min(p[2] for p in ims); X1 = max(p[1] + p[0].width for p in ims); Y1 = max(p[2] + p[0].height for p in ims)
    cw, ch = round(X1 - X0) + 4, round(Y1 - Y0) + 4; ax, ay = -X0 + 2, -Y0 + 2
    CO = max(1, min(n, 4000 // cw)); RO = -(-n // CO); sh = Image.new("RGBA", (cw * CO, ch * RO))
    for k, (im, fx, fy) in enumerate(ims): sh.alpha_composite(im, ((k % CO) * cw + round(ax + fx), (k // CO) * ch + round(ay + fy)))
    sheets[nm] = (sh, {"cell": cw, "cellH": ch, "cols": CO, "anchor": [round(ax, 1), round(ay, 1)], "fall": FL,
                       "anims": {"a": {"frames": list(range(n)), "count": n}}})
    print(nm, "cỡ đầu x%.3f, cuối x%.3f, ô %d x %d" % (sA, sB, cw, ch))
for A_ in OUT:
    p = os.path.join(A_, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); d = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items(): sh.save(os.path.join(A_, nm + ".webp"), quality=92, method=6); d[nm] = meta
    open(p, "w").write(h + "= " + json.dumps(d, indent=1) + ";\n")
