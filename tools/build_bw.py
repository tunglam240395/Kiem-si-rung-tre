"""Máu dưới nước khi cá sấu ăn xác: 8 sheet fx_bw* (6x5 = 30 khung), mỗi sheet là 1 mảnh; game chồng nhiều mảnh.
  python build_bw.py raw.jpg tên surf|rise
Tách nền xanh theo pha trộn: máu ChatGPT vẽ mờ trên nền xanh -> giải c = a*F + (1-a)*G (G = màu nền, giả định F_g = K*F_r)
lấy lại độ trong suốt thật thay vì để thành màu nâu xanh. Ám màu sẵn như build_blood (0.12 rgb(52,86,92)), lưu lossless nguyên cỡ.
surf: máu nằm trên mặt nước -> neo = tâm khối máu (mặt nước đi qua giữa). rise: máu trồi từ dưới -> neo y = mặt nước (hàng loang rộng nhất).
Meta bw = bề ngang lớn nhất của vệt máu (px) để game đặt cỡ theo xác."""
import json, os, sys, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(ROOT, 'game', 'assets')
src, NAME, MODE = sys.argv[1], sys.argv[2], sys.argv[3]; COLS, ROWS, PAD, K = 6, 5, 6, 0.2
rgb = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); H, W, _ = rgb.shape
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
bgm = (g > 200) & (r < 60) & (b < 60); G = np.median(rgb[bgm], 0)
a = ((G[1] - g) + K * (r - G[0])) / ((G[1] - G[0] * K) - K * 0 + 0)   # a = (Gg - cg + K(cr - Gr)) / (Gg - K*Gr)
a = np.clip(a, 0, 1); a[a < 0.05] = 0
F = (rgb - (1 - a[..., None]) * G) / np.maximum(a[..., None], 1e-3); F = np.clip(F, 0, 255)
F = F * 0.88 + np.array([52, 86, 92]) * 0.12
rgba = np.dstack([F, a * 255])
cw, ch = W / COLS, H / ROWS
cells = [rgba[round(rr * ch) + 3:round((rr + 1) * ch) - 3, round(cc * cw) + 3:round((cc + 1) * cw) - 3] for rr in range(ROWS) for cc in range(COLS)]
h0 = min(c.shape[0] for c in cells); w0 = min(c.shape[1] for c in cells); cells = [c[:h0, :w0].copy() for c in cells]
for c in cells:   # chặn sót ở mép ô (nét của ô bên cạnh) -> kiểm tra
    edge = max(c[:2, :, 3].max(), c[-2:, :, 3].max(), c[:, :2, 3].max(), c[:, -2:, 3].max())
    if edge > 60: print('  !! có nét chạm mép ô', edge)
masks = [c[..., 3] > 25 for c in cells]
U = np.any(masks, 0); ys, xs = np.nonzero(U); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
crops = [c[y0:y1 + 1, x0:x1 + 1] for c in cells]
al = np.sum([c[..., 3] for c in crops], 0); cx = (al.sum(0) * np.arange(al.shape[1])).sum() / al.sum()
if MODE == 'surf': cy = (al.sum(1) * np.arange(al.shape[0])).sum() / al.sum()
else:
    late = np.sum([(c[..., 3] > 60) for c in crops[13:23]], 0); rows = late.sum(1); cy = float(np.argmax(rows))
bw = max(int(np.ptp(np.nonzero(m[y0:y1 + 1, x0:x1 + 1])[1])) if m.any() else 0 for m in masks)
AX, AY = cx + PAD, cy + PAD
CH_, CW_ = crops[0].shape[0] + 2 * PAD, crops[0].shape[1] + 2 * PAD
sheet = np.zeros((ROWS * CH_, COLS * CW_, 4), np.float32)
for k, c in enumerate(crops):
    c = c.copy(); c[..., 3][c[..., 3] < 10] = 0; c[..., :3][c[..., 3] == 0] = 0
    yy, xx = (k // COLS) * CH_ + PAD, (k % COLS) * CW_ + PAD; sheet[yy:yy + c.shape[0], xx:xx + c.shape[1]] = c
last = sheet[(ROWS - 1) * CH_:, (COLS - 1) * CW_:, 3]; print('  khung cuối còn', int((last > 25).sum()), 'px')
Image.fromarray(sheet.round().astype(np.uint8)).save(os.path.join(A, NAME + '.webp'), 'webp', lossless=True, quality=100, method=6)
P = os.path.join(A, 'sprites.js'); db = json.loads(open(P).read().split('=', 1)[1].strip().rstrip(';'))
db[NAME] = {'cell': CW_, 'cellH': CH_, 'cols': COLS, 'anchor': [round(float(AX), 1), round(float(AY), 1)], 'count': COLS * ROWS, 'raw': True, 'bw': bw}
open(P, 'w').write('window.SPRITES = ' + json.dumps(db, indent=1) + ';\n')
print(NAME, 'ô', CW_, CH_, 'neo', db[NAME]['anchor'], 'ngang lớn nhất', bw, 'nền', G)
