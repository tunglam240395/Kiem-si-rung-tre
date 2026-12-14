"""Nam ném quạ kiểu mới: namqw (giữ nút chém: giơ quạ lấy đà, nam_qwind 4x3), namqh (gồng giữ đà, lặp, nam_qhold 4x3),
namqt (nhả nút: ném mạnh rồi về thế thủ, nam_qhurl 4x4). Ảnh gốc ở art/raw/qua_nem/.
- Neo = mặt đất (như sheet cqua / hero): mỗi khung đặt cho điểm thấp nhất (bàn chân) chạm neo.
- CỠ theo cỡ MẶT (mảng da lớn nhất có tóc phía trên; tay cầm quạ nhỏ hơn mặt):
  namqw: cả sheet một cỡ, khung 0 bằng cqua.qidle khung 0; namqh: khung 0 bằng khung cuối namqw;
  namqt: khung 0 bằng khung cuối namqw (dời DX_QH), khung cuối bằng hero.idle khung 0, giữa nội suy. Không phóng to (<= 1).
- NGANG: giữ toạ độ trong ô của hoạ sĩ (chân đứng yên); dịch cả sheet cho mặt khung 0 trùng mặt khung tham chiếu;
  namqt trượt dần (khung 0 -> cuối) để mặt khung cuối trùng mặt hero.idle khung 0.
- namqt khung QREL: chỉ giữ người (bỏ con quạ hoạ sĩ vẽ đang rời tay: game vẽ quạ bay); ghi 'rel' = tâm quạ đó so với neo (nhìn phải).
  python build_nam_qua.py [assets_dir ...]"""
import os, sys
import cv2, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import build_nam_wjump as W
from nam_head import game_frame
QREL = 5
DX_QH = 16   # hoạ sĩ vẽ khung đầu namqh / namqt lệch dáng khung cuối namqw: khớp mặt thì thân lệch ~32px -> dời namqh/namqt nửa đường (khớp mặt <-> khớp thân), game hoà chuyển phần còn lại
def face(a):   # (giữa x, cỡ) của mặt
    r, g, b, al = (a[..., i].astype(int) for i in range(4))
    sk = ((r > 170) & (g > 120) & (b > 80) & (r > g + 25) & (g > b + 15) & (al > 200)).astype(np.uint8)
    sk = cv2.morphologyEx(sk, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); hair = (al > 200) & (np.maximum(np.maximum(r, g), b) < 95)
    n, lab, st, _ = cv2.connectedComponentsWithStats(sk, 8); best = None
    for j in range(1, n):
        x, y, w, h, ar = st[j]
        if ar < 300 or hair[max(0, y - 12):y + 5, x:x + w].sum() < 20: continue
        if best is None or ar > st[best, 4]: best = j
    x, y, w, h, ar = st[best]; return x + w / 2, float(np.sqrt(w / W.REF.W0 * np.sqrt(ar) / W.REF.A0))
def gref(sh, an, k):   # mặt khung game như game vẽ: (x so với neo, cỡ)
    a, ox, oy = game_frame(W.db, W.OUT[0], sh, an, k); fx, q = face(a); m = W.db[sh]
    ns = W.db.get("namScale", {}).get(sh, {}).get(an); s = ns[k] if ns else 1
    return (ox + fx - m["anchor"][0]) * s, q * s
def lay(fr, S, X):   # khung -> (ảnh đã co, x trái so với neo, y trên so với neo)
    out = []
    for f, s, x in zip(fr, S, X):
        a = f["im"]; bot = np.nonzero(a[..., 3] > 128)[0].max() + 1
        im = Image.fromarray(a).resize((max(1, round(a.shape[1] * s)), max(1, round(a.shape[0] * s))), Image.LANCZOS)
        out.append((im, (f["x"] - x) * s, -bot * s))
    return out
def sheet(nm, ims, extra=None):
    x0 = min(p[1] for p in ims); y0 = min(p[2] for p in ims); x1 = max(p[1] + p[0].width for p in ims); y1 = max(p[2] + p[0].height for p in ims)
    cw, ch = round(x1 - x0) + 4, round(y1 - y0) + 4; ax, ay = -x0 + 2, -y0 + 2; n = len(ims)
    CO = max(1, min(n, 4000 // cw)); RO = -(-n // CO); sh = Image.new("RGBA", (cw * CO, ch * RO))
    for k, (im, fx, fy) in enumerate(ims): sh.alpha_composite(im, ((k % CO) * cw + round(ax + fx), (k // CO) * ch + round(ay + fy)))
    meta = {"cell": cw, "cellH": ch, "cols": CO, "anchor": [round(ax, 1), round(ay, 1)], "anims": {"a": {"frames": list(range(n)), "count": n}}}
    if extra: meta.update(extra)
    return sh, meta
def build():
    qw, qh, qt = W.frames_of("qua_nem/nam_qwind", 4, 3), W.frames_of("qua_nem/nam_qhold", 4, 3), W.frames_of("qua_nem/nam_qhurl", 4, 4)
    # quạ hoạ sĩ vẽ đang rời tay ở khung QREL của namqt: tách khỏi người
    a = qt[QREL]["im"]; m = (a[..., 3] > 40).astype(np.uint8); n, lab, st, cen = cv2.connectedComponentsWithStats(m, 8)
    big = 1 + int(np.argmax(st[1:, 4])); crow = [j for j in range(1, n) if j != big and st[j, 4] > 400]
    cx, cy = (np.mean([cen[j][0] for j in crow]), np.mean([cen[j][1] for j in crow])) if crow else (None, None)
    a = a.copy(); a[..., 3] = np.where(np.isin(lab, [big]) | (lab == 0), a[..., 3], 0); a[lab == 0, 3] = np.where(a[lab == 0, 3] > 40, 0, a[lab == 0, 3]); qt[QREL] = dict(qt[QREL], im=a)
    fx = lambda f: f["x"] + face(f["im"])[0]
    rx, rq = gref("cqua", "qidle", 0); s = min(1, rq / face(qw[0]["im"])[1])
    Sw = [s] * len(qw); Xw = [fx(qw[0]) - rx / s] * len(qw)
    lx = (fx(qw[-1]) - Xw[-1]) * s + DX_QH; lq = face(qw[-1]["im"])[1] * s          # mặt khung cuối namqw như game vẽ
    sh_ = min(1, lq / face(qh[0]["im"])[1]); Sh = [sh_] * len(qh); Xh = [fx(qh[0]) - lx / sh_] * len(qh)
    ix, iq = gref("hero", "idle", 0); n = len(qt); s0, s1 = min(1, lq / face(qt[0]["im"])[1]), min(1, iq / face(qt[-1]["im"])[1])
    St = [s0 + (s1 - s0) * i / (n - 1) for i in range(n)]
    xa, xb = fx(qt[0]) - lx / s0, fx(qt[-1]) - ix / s1   # dịch ô (toạ độ ảnh gốc) ở khung đầu / cuối
    Xt = [xa + (xb - xa) * i / (n - 1) for i in range(n)]
    rel = None
    if cx is not None:
        f = qt[QREL]; bot = np.nonzero(f["im"][..., 3] > 128)[0].max() + 1; s = St[QREL]
        rel = [round((f["x"] + cx - Xt[QREL]) * s, 1), round((cy - bot) * s, 1)]
    for nm, S in (("namqw", Sw), ("namqh", Sh), ("namqt", St)): print(nm, "cỡ", " ".join("%.3f" % v for v in S))
    print("trượt ngang namqt %.1f px | quạ rời tay ở" % ((xb - xa) * s1), rel)
    return {"namqw": sheet("namqw", lay(qw, Sw, Xw)), "namqh": sheet("namqh", lay(qh, Sh, Xh)), "namqt": sheet("namqt", lay(qt, St, Xt), {"rel": rel, "qrel": QREL})}
if __name__ == "__main__":
    W.save(build())
