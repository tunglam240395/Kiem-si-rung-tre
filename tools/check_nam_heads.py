"""Kiểm tra cỡ đầu Nam ở mọi anim (tính cả namScale), so với idle = 1. python check_nam_heads.py <assets> <out.json>"""
import json, sys, numpy as np, cv2
from PIL import Image
A = sys.argv[1]
db = json.loads(open(A + '/sprites.js').read().split('=', 1)[1].strip().rstrip(';')); NS = db.get('namScale', {})
NAM = ['hero', 'carry', 'cqua', 'glide', 'gslash', 'pcharge', 'gwalk', 'swim', 'proll', 'prturn', 'ncrouch', 'prhit', 'cling', 'namgo', 'namstop', 'namjturn', 'namwj', 'namwj2', 'nbite', 'npull', 'ncatch', 'nleg', 'npierce']
PG = {}
def page(nm, p):
    k = (nm, p)
    if k not in PG: PG[k] = np.asarray(Image.open(f'{A}/{nm}.a{p}.webp' if p is not None else f'{A}/{nm}.webp').convert('RGBA'))
    return PG[k]
def frame(nm, idx):
    m = db[nm]
    if 'fr' not in m:
        im = page(nm, None); cw, ch = m['cell'], m.get('cellH', m['cell']); c = m['cols']
        return im[(idx // c) * ch:(idx // c + 1) * ch, (idx % c) * cw:(idx % c + 1) * cw]
    x, y, w, h, ox, oy = m['fr'][str(idx)]; p = y // m['ph'] if m.get('ph') else 0; y -= p * m.get('ph', 0)
    return page(nm, p)[y:y + h, x:x + w]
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
I0 = [face_box(frame('hero', i)) for i in db['hero']['anims']['idle']['frames']]; I0 = [v for v in I0 if v]
W0 = np.median([v[0] for v in I0]); A0 = np.median([v[1] for v in I0])
R = {}
for nm in NAM:
    if nm not in db: continue
    for an, a in db[nm]['anims'].items():
        ns = NS.get(nm, {}).get(an)
        q = []
        for k, i in enumerate(a['frames']):
            v = face_box(frame(nm, i)); q.append(np.sqrt(v[0] / W0 * v[1] / A0) * (ns[k] if ns else 1) if v else np.nan)
        R[nm + '.' + an] = q
json.dump({k: [None if np.isnan(x) else round(float(x), 3) for x in v] for k, v in R.items()}, open(sys.argv[2], 'w'))
for k, q in R.items():
    q = np.array(q); ok = q[~np.isnan(q)]
    print(f"{k:16s} n={len(q):2d} đo={len(ok):2d} trung vị {np.median(ok) if len(ok) else 0:.3f}  min {ok.min() if len(ok) else 0:.3f} max {ok.max() if len(ok) else 0:.3f}")
