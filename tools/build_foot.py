"""Tính sẵn bóng chân (FOOT) và bóng thân đại sảnh (GSH) cho từng khung -> sprites.js ('foot', 'gsh').
Trước đây game tự tính lúc tải (đọc pixel từng khung bằng canvas, ~3.5s). Kết quả y hệt (cùng ngưỡng alpha, cùng ảnh).
Chạy lại sau khi build lại sheet nào trong FOOT_NM / GSH_NM.
  python build_foot.py [assets_dir ...]   (mặc định game/assets)"""
import json, math, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
FOOT_NM = ['hero', 'ninja', 'elite', 'cqua', 'namqw', 'namqh', 'namqt', 'bi', 'bigbi', 'chu']
GSH_NM = ['bi', 'bigbi']

def alpha(A, nm, m):
    if m.get("fr"):   # sheet đã xếp gọn (pack_sheets.py): dựng lại lưới ô cũ, ngoài phần có hình = trong suốt
        pg = [np.asarray(Image.open(os.path.join(A, f"{nm}.a{k}.webp")).convert("RGBA"))[..., 3] for k in range(m["pages"])]
        cw = m["cell"]; ch = m.get("cellH", cw); C = m["cols"]; n = max([int(i) for i in m["fr"]] + frames(m)) // C + 1
        a = np.zeros((n * ch, C * cw), np.uint8)
        for i, (x, y, w, h, ox, oy) in m["fr"].items():
            i = int(i); k, y = divmod(y, m["ph"]); x0, y0 = (i % C) * cw + ox, (i // C) * ch + oy
            a[y0:y0 + h, x0:x0 + w] = pg[k][y:y + h, x:x + w]
        return a
    if m.get("pages"): return np.concatenate([np.asarray(Image.open(os.path.join(A, f"{nm}.p{k}.webp")).convert("RGBA"))[..., 3] for k in range(m["pages"])], 0)
    return np.asarray(Image.open(os.path.join(A, nm + ".webp")).convert("RGBA"))[..., 3]

def frames(m): return sorted({f for a in m["anims"].values() for f in a["frames"]})

for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); db = json.loads(b.strip().rstrip(";"))
    foot, gsh = {}, {}
    for nm in FOOT_NM:
        if nm not in db: continue
        m = db[nm]; a = alpha(A, nm, m); cw = m["cell"]; ch = m.get("cellH", cw); ax, ay = m["anchor"]; band = 26; out = {}
        for i in frames(m):
            x0, y0 = (i % m["cols"]) * cw, (i // m["cols"]) * ch + ay - band + 4   # như buildFoot: dải 26px quanh đường chân
            fy = math.floor(y0); fr = y0 - fy   # neo lẻ: canvas lấy mẫu song tuyến giữa 2 hàng -> làm y như vậy
            rows = np.clip(np.arange(fy, fy + band + 1), 0, a.shape[0] - 1)
            blk = a[rows, x0:x0 + cw].astype(np.float64)
            sub = (blk[:-1] * (1 - fr) + blk[1:] * fr) > 60
            xs = np.nonzero(sub.any(0))[0]
            if len(xs) and xs.max() > xs.min(): out[str(i)] = [float(xs.min() - ax), float(xs.max() - ax)]
        foot[nm] = out
    for nm in GSH_NM:
        if nm not in db: continue
        m = db[nm]; a = alpha(A, nm, m); cw = m["cell"]; ch = m.get("cellH", cw); ax, ay = m["anchor"]; out = {}
        for i in frames(m):
            c = a[(i // m["cols"]) * ch:(i // m["cols"]) * ch + ch, (i % m["cols"]) * cw:(i % m["cols"]) * cw + cw] > 90
            rows = np.nonzero(c.any(1))[0]
            if not len(rows): continue
            top, bot = rows.min(), rows.max(); yy = math.floor(bot - (bot - top) * 0.35 + 0.5)
            xs = np.nonzero(c[yy:bot + 1].any(0))[0]
            out[str(i)] = [float(xs.min() - ax), float(xs.max() - ax), float(max(0, ay - bot))]
        gsh[nm] = out
    db["foot"] = foot; db["gsh"] = gsh
    open(p, "w").write(h + "= " + json.dumps(db, indent=1) + ";\n")
    print(A, {k: len(v) for k, v in foot.items()}, {k: len(v) for k, v in gsh.items()})
