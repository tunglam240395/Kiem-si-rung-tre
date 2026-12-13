"""Mảnh bè vỡ trôi trên sông (r3_manhgo.jpg: 16 mảnh rời nền xanh; r3_demo.jpg: ảnh mẫu cách bày mảnh lúc vỡ).
Tách từng mảnh (vùng liền), phóng cùng một tỉ lệ (cặp khúc gỗ lớn bên trái dài = BIG_W px game), lưu gấp đôi cho nét, xếp vào 1 ảnh 'raftbits'.
Vị trí bày lúc vỡ: lấy theo ảnh mẫu (toạ độ ảnh demo -> px game so với giữa bè; độ sâu trên mặt nước dy).
  python build_debris.py <assets 1> [<assets 2> ...]"""
import json, os, sys, cv2, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RAW = os.path.join(ROOT, 'art', 'raw', 'ca_sau')
OUT = sys.argv[1:]; BIG_W = 191.0; ST = 2   # lưu gấp ST lần
DEMO_C, DEMO_Y, DEMO_K, DEPTH_K = 835, 690, 0.45, 0.25   # giữa bè trong ảnh demo, mực nước giữa, px game / px demo (ngang), độ sâu
# (thứ tự mảnh theo vị trí trong sheet: trái -> phải, trên -> dưới) -> chỗ bày trong ảnh demo (x, y), nghiêng (rad)
LAYOUT = {'A': (520, 690, 0), 'B': (1090, 688, 0), 'L1': (730, 762, 0.05), 'L2': (700, 645, -0.22), 'L3': (1310, 728, -0.08),
          'M1': (815, 690, 0.1), 'M2': (1100, 752, 0), 'M3': (985, 650, -0.05),
          'S1': (805, 660, 0.15), 'S2': (870, 742, -0.1), 'S3': (910, 662, 0.05), 'S4': (1180, 640, 0.1), 'S5': (600, 772, -0.2),
          'R1': (700, 795, 0), 'R2': (1365, 672, 0.1), 'R3': (1470, 702, -0.05)}
rgb = np.asarray(Image.open(os.path.join(RAW, 'r3_manhgo.jpg')).convert('RGB')).astype(np.float32)
R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]; spill = G - np.maximum(R, B); al = np.clip((90.0 - spill) / 55.0, 0, 1)
G2 = np.where(spill > 0, np.maximum(R, B) + spill * 0.15 * (al < 0.98), G); full = np.dstack([R, G2, B, al * 255]).clip(0, 255).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats((al > 0.5).astype(np.uint8), 8)
comp = [i for i in range(1, n) if st[i][4] > 200]
rows = {}
for i in comp: rows.setdefault(int(st[i][1] + st[i][3] / 2) // 120, []).append(i)
order = [i for r in sorted(rows) for i in sorted(rows[r], key=lambda j: st[j][0])]   # hàng trên -> dưới, trái -> phải
names = ['A', 'B', 'L1', 'L2', 'L3', 'M1', 'M2', 'M3', 'S1', 'S2', 'S3', 'S4', 'S5', 'R1', 'R2', 'R3']
if len(order) != len(names): raise SystemExit(f'tìm được {len(order)} mảnh, cần {len(names)}')
k = BIG_W / st[order[0]][2]; print('tỉ lệ x%.4f' % k)
ims = []
for nm, i in zip(names, order):
    x, y, w, h, a = st[i]; mk = cv2.dilate((lab[y:y + h, x:x + w] == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    p = full[y:y + h, x:x + w].copy(); p[..., 3] = np.where(mk, p[..., 3], 0)
    im = Image.fromarray(p).resize((max(1, round(w * k * ST)), max(1, round(h * k * ST))), Image.LANCZOS)
    dx, dy, rot = LAYOUT[nm]; ims.append((nm, im, (dx - DEMO_C) * DEMO_K, (dy - DEMO_Y) * DEPTH_K, rot, a * k * k))
W_ = 1024; xs = ys = rh = 0; pos = []
for nm, im, *_ in ims:
    if xs + im.width + 2 > W_: xs = 0; ys += rh + 2; rh = 0
    pos.append((xs, ys)); xs += im.width + 2; rh = max(rh, im.height)
sheet = Image.new('RGBA', (W_, ys + rh), (0, 0, 0, 0))
for (nm, im, *_), (x, y) in zip(ims, pos): sheet.paste(im, (x, y))
A0 = max(q[5] for q in ims)
items = [[x, y, im.width, im.height, round(dx, 1), round(dy, 1), rot, round(ar / A0, 3)] for (nm, im, dx, dy, rot, ar), (x, y) in zip(ims, pos)]   # [sx, sy, w, h, x so với giữa bè, độ sâu, nghiêng, nặng (diện tích / mảnh lớn nhất)]
meta = {'raw': 1, 'st': ST, 'items': items}
for A in OUT:
    sheet.save(os.path.join(A, 'raftbits.webp'), lossless=True)
    p = os.path.join(A, 'sprites.js'); d = json.loads(open(p).read().split('=', 1)[1].strip().rstrip(';')); d['raftbits'] = meta
    open(p, 'w').write('window.SPRITES = ' + json.dumps(d, indent=1) + ';\n')
print('raftbits', sheet.size, len(items), 'mảnh')
