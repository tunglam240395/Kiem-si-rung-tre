"""Máu: tia máu (anim, neo = điểm phun = điểm trái nhất của mọi khung), giọt máu / vết máu (hình tĩnh, mỗi ô một kiểu, neo = tâm).
  python build_blood.py raw.jpg tên cột hàng anim|animc|static [sc]
Tách nền xanh như build_stompw, ám màu sẵn như pretint_fx (0.12 rgb(52,86,92)), lưu lossless, cờ raw (game nạp thẳng ảnh)."""
import json, os, sys, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(ROOT, 'game', 'assets')
src, NAME, COLS, ROWS, MODE = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; PAD = 6
rgb = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); H, W, _ = rgb.shape
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; spill = g - np.maximum(r, b)
alpha = np.clip((90.0 - spill) / 55.0, 0, 1); g2 = np.where(spill > 0, np.maximum(r, b), g)
rgba = np.dstack([r, g2, b, alpha * 255]).clip(0, 255); rgba[..., :3] = rgba[..., :3] * 0.88 + np.array([52, 86, 92]) * 0.12
cw, ch = W / COLS, H / ROWS
cells = [rgba[round(rr * ch) + 3:round((rr + 1) * ch) - 3, round(cc * cw) + 3:round((cc + 1) * cw) - 3] for rr in range(ROWS) for cc in range(COLS)]
h0 = min(c.shape[0] for c in cells); w0 = min(c.shape[1] for c in cells); cells = [c[:h0, :w0] for c in cells]
masks = [c[..., 3] > 100 for c in cells]
if MODE == 'anim':
    U = np.any(masks, 0); ys, xs = np.nonzero(U); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    first = next(m for m in masks if m.sum() > 20); fy, fx = np.nonzero(first); i = np.argmin(fx); ax, ay = fx[i], fy[i]   # điểm phun = đầu trái của khung đầu
    crops = [c[y0:y1 + 1, x0:x1 + 1] for c in cells]; AX, AY = ax - x0 + PAD, ay - y0 + PAD
elif MODE == 'animc':   # anim loang tại chỗ (máu loang trên nước): cắt theo khung bao chung, neo = tâm khung bao (mặt nước đi qua giữa vệt)
    U = np.any(masks, 0); ys, xs = np.nonzero(U); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    crops = [c[y0:y1 + 1, x0:x1 + 1] for c in cells]; AX, AY = (x1 - x0) / 2 + PAD, (y1 - y0) / 2 + PAD
else:
    bbs = []
    for m in masks: ys, xs = np.nonzero(m); bbs.append((ys.min(), ys.max(), xs.min(), xs.max()))
    hh = max(b[1] - b[0] for b in bbs) + 1; ww = max(b[3] - b[2] for b in bbs) + 1
    crops = []
    for c, (a0, a1, b0, b1) in zip(cells, bbs):
        cy, cx = (a0 + a1) // 2, (b0 + b1) // 2; z = np.zeros((hh, ww, 4), np.float32)
        sy0, sx0 = max(0, cy - hh // 2), max(0, cx - ww // 2); part = c[sy0:sy0 + hh, sx0:sx0 + ww]; z[:part.shape[0], :part.shape[1]] = part; crops.append(z)
    AX, AY = ww / 2 + PAD, hh / 2 + PAD
CH_, CW_ = crops[0].shape[0] + 2 * PAD, crops[0].shape[1] + 2 * PAD
sheet = Image.new('RGBA', (COLS * CW_, ROWS * CH_), (0, 0, 0, 0))
for k, c in enumerate(crops):
    c = c.copy(); c[..., 3][c[..., 3] < 10] = 0; im = Image.fromarray(c.round().astype(np.uint8)); sheet.paste(im, ((k % COLS) * CW_ + PAD, (k // COLS) * CH_ + PAD), im)
sheet.save(os.path.join(A, NAME + '.webp'), 'webp', lossless=True, quality=100, method=6)
P = os.path.join(A, 'sprites.js'); db = json.loads(open(P).read().split('=', 1)[1].strip().rstrip(';'))
db[NAME] = {'cell': CW_, 'cellH': CH_, 'cols': COLS, 'anchor': [float(AX), float(AY)], 'count': COLS * ROWS, 'raw': True}
if len(sys.argv) > 6: db[NAME]['sc'] = float(sys.argv[6])   # cỡ vẽ trong game (giọt / vết: ứng với r = 5)
open(P, 'w').write('window.SPRITES = ' + json.dumps(db, indent=1) + ';\n')
print(NAME, sheet.size, 'ô', CW_, CH_, 'neo', AX, AY)
