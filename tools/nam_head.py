"""Đo cỡ đầu Nam (mặt: vùng da lớn nhất có tóc phía trên) so với anim idle của sheet hero trong game (= 1).
Dùng cho các tool dựng anim chuyển tiếp của Nam: cỡ từng khung = 1 / cỡ đầu đo được -> đầu giữ đúng một cỡ suốt anim."""
import numpy as np, cv2
from PIL import Image
def face_box(a):
    r, g, b, al = (a[..., i].astype(int) for i in range(4))
    sk = ((r > 170) & (g > 120) & (b > 80) & (r > g + 25) & (g > b + 15) & (al > 200)).astype(np.uint8)
    sk = cv2.morphologyEx(sk, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); hair = (al > 200) & (np.maximum(np.maximum(r, g), b) < 95)
    n, lab, st, _ = cv2.connectedComponentsWithStats(sk, 8); best = None
    for j in range(1, n):
        x, y, w, h, ar = st[j]
        if ar < 300 or hair[max(0, y - 12):y + 5, x:x + w].sum() < 20: continue
        if best is None or st[j, 1] < st[best, 1]: best = j
    return None if best is None else (st[best, 2], np.sqrt(st[best, 4]))
def game_frame(db, assets, sh, an, k):   # (ảnh RGBA, ox, oy) khung k của anim trong game
    m = db[sh]; idx = m["anims"][an]["frames"][k]
    if "fr" not in m:
        im = np.asarray(Image.open("%s/%s.webp" % (assets, sh)).convert("RGBA")); cw, ch, c = m["cell"], m.get("cellH", m["cell"]), m["cols"]
        return im[(idx // c) * ch:(idx // c + 1) * ch, (idx % c) * cw:(idx % c + 1) * cw], 0, 0
    x, y, w, h, ox, oy = m["fr"][str(idx)]; pg = y // m.get("ph", 10 ** 9); y -= pg * m.get("ph", 0)
    return np.asarray(Image.open("%s/%s.a%d.webp" % (assets, sh, pg)).convert("RGBA"))[y:y + h, x:x + w], ox, oy
class Ref:
    def __init__(self, db, assets):
        m = db["hero"]; I = [face_box(game_frame(db, assets, "hero", "idle", k)[0]) for k in range(m["anims"]["idle"]["count"])]; I = [v for v in I if v]
        self.W0 = float(np.median([v[0] for v in I])); self.A0 = float(np.median([v[1] for v in I]))
    def q(self, a):
        v = face_box(a); return None if v is None else float(np.sqrt(v[0] / self.W0 * v[1] / self.A0))
    def scales(self, ims, target=1.0):   # cỡ từng khung để đầu = target (khung đo hụt: nội suy; lọc trung vị 3 khung); không phóng to (<= 1)
        q = np.array([np.nan if x is None else x for x in (self.q(a) for a in ims)], float); ok = ~np.isnan(q)
        q = np.interp(np.arange(len(q)), np.nonzero(ok)[0], q[ok]); q = np.array([np.median(q[max(0, i - 1):i + 2]) for i in range(len(q))])
        return [min(1.0, target / x) for x in q], q
