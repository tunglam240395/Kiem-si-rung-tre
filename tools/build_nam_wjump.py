"""Nam: bật từ dưới nước lên nhảy (namwj: từ đứng bơi, ảnh gốc nam_wjump 4x3; namwj2: từ bơi, nam_wjump2 4x3 kẻ ô).
Khung đầu khớp khung 0 anim swim idle / swim (sheet swim), khung cuối khớp khung 7 / 3 anim jump (sheet hero).
Toạ độ sheet theo NEO SHEET HERO: game đổi sang sheet hero lúc bật thì hạ z DIP_C (giữ cằm tại chỗ), nên neo hero = neo swim + DIP_C (y).
CỠ: theo cỡ ĐẦU (nam_head.py): khung đầu / khung cuối = cỡ đầu khung tham chiếu như game vẽ (tính namScale); khung giữa nội suy
(chỉ đo ở 2 đầu: cùng dáng với khung tham chiếu; đo mặt ở khung giữa lệch theo góc quay đầu). Không phóng to (<= 1).
VỊ TRÍ: đầu khung đầu / khung cuối trùng đầu khung tham chiếu trong game (tính cả namScale, co giãn quanh neo); khung giữa nội suy.
  python build_nam_wjump.py [assets_dir ...]"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from nam_head import Ref, game_frame
_src = open(os.path.join(HERE, "build_croc.py")).read()
exec(_src[_src.index("ROOT ="):_src.index("GRID = {")].replace("OUT = sys.argv[1:]", "_OUT = sys.argv[1:]"))
RAW = os.path.join(ROOT, "art", "raw")
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
DIP_C = 170   # game.js DIP_C
# khung cuối họa sĩ vẽ: B1 co gối giống khung 7 anim jump, B2 giống khung 3 (đo độ trùng hình bóng) -> nối vào đúng khung đó (game.js WJ.end)
TR = [("namwj", "nam_wjump", 4, 3, ("swim", "idle", 0), ("hero", "jump", 7), DIP_C), ("namwj2", "nam_wjump2", 4, 3, ("swim", "swim", 0), ("hero", "jump", 3), DIP_C)]
db = json.loads(open(os.path.join(OUT[0], "sprites.js")).read().split("=", 1)[1].strip().rstrip(";")); REF = Ref(db, OUT[0])
def head(a):   # (giữa ngang của đầu, đỉnh) trong ảnh RGBA
    ys, xs = np.nonzero(a[..., 3] > 60); y0, y1 = ys.min(), ys.max() + 1; top = ys < y0 + 0.15 * (y1 - y0)
    return (xs[top].min() + xs[top].max() + 1) / 2, y0
def place(ref):   # đầu khung ref như game vẽ (namScale co giãn quanh neo): (giữa x, đỉnh y) so với neo
    sh, an, k = ref; m = db[sh]; a, ox, oy = game_frame(db, OUT[0], sh, an, k); hc, ht = head(a)
    ns = db.get("namScale", {}).get(sh, {}).get(an); s = ns[k] if ns else 1
    return (ox - m["anchor"][0] + hc) * s, (oy - m["anchor"][1] + ht) * s
def qref(ref):   # cỡ đầu khung ref như game vẽ
    sh, an, k = ref; ns = db.get("namScale", {}).get(sh, {}).get(an); return REF.q(game_frame(db, OUT[0], sh, an, k)[0]) * (ns[k] if ns else 1)
def build(nm, raw, C, R, a_ref, b_ref, dyA=0, mirB=False, ease=False):   # ease: vị trí đầu A -> B đi nhanh lúc đầu, chậm dần (1-(1-u)^2)
    fr = frames_of(raw, C, R); n = len(fr)
    (cA, tA), (cB, tB) = place(a_ref), place(b_ref); tA -= dyA
    if mirB: cB = -cB
    qa, qb = qref(a_ref), qref(b_ref); ra, rb = REF.q(fr[0]["im"]), REF.q(fr[-1]["im"])
    s0, s1 = min(1, qa / ra), min(1, qb / rb); S = [s0 + (s1 - s0) * i / (n - 1) for i in range(n)]
    fa, fb = fr[0], fr[-1]; (hca, hta), (hcb, htb) = head(fa["im"]), head(fb["im"])
    ims = []
    for i, f in enumerate(fr):
        u = i / (n - 1); s = S[i]
        if ease: u = 1 - (1 - u) ** 2
        xa, ya = (f["x"] - fa["x"] - hca) * s + cA, (f["y"] - fa["y"] - hta) * s + tA
        xb, yb = (f["x"] - fb["x"] - hcb) * s + cB, (f["y"] - fb["y"] - htb) * s + tB
        im = Image.fromarray(f["im"]).resize((round(f["im"].shape[1] * s), round(f["im"].shape[0] * s)), Image.LANCZOS)
        ims.append((im, xa + (xb - xa) * u, ya + (yb - ya) * u))
    x0 = min(p[1] for p in ims); y0 = min(p[2] for p in ims); x1 = max(p[1] + p[0].width for p in ims); y1 = max(p[2] + p[0].height for p in ims)
    cw, ch = round(x1 - x0) + 4, round(y1 - y0) + 4; ax, ay = -x0 + 2, -y0 + 2
    CO = max(1, min(n, 4000 // cw)); RO = -(-n // CO); sh = Image.new("RGBA", (cw * CO, ch * RO))
    for k, (im, fx, fy) in enumerate(ims): sh.alpha_composite(im, ((k % CO) * cw + round(ax + fx), (k // CO) * ch + round(ay + fy)))
    print(nm, "cỡ từng khung", " ".join("%.3f" % s for s in S), "| ô %d x %d" % (cw, ch))
    return sh, {"cell": cw, "cellH": ch, "cols": CO, "anchor": [round(ax, 1), round(ay, 1)], "anims": {"a": {"frames": list(range(n)), "count": n}}}
def save(sheets):
    for A in OUT:
        p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); d = json.loads(b.strip().rstrip(";"))
        for nm, (sh, meta) in sheets.items(): sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); d[nm] = meta
        open(p, "w").write(h + "= " + json.dumps(d, indent=1) + ";\n")
if __name__ == "__main__":
    save({t[0]: build(*t) for t in TR})
