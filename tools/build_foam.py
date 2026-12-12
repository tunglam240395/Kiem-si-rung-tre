"""Bọt sóng để lại (fx_foam<nhóm><số>.jpg, nền #00FF00, lưới đều 6x5): sóng vỡ -> bọt hiện ra -> tan dần. Nhóm N: bọt nhẹ (thân gần như im, hiện lên khẽ rồi tan),
S: sau sóng nhỏ, V: sau sóng vừa (dải dài), M: sau sóng mạnh (mảng dày), T: bọt dồn trước mũi khi bơi tới (thân bên trái, bọt về bên phải).
Giữ nguyên độ phân giải ảnh gốc (không thu nhỏ: cỡ trong game do code quyết), ám màu nước như các sheet sóng (tinted), lưu LOSSLESS.
  - điểm neo: x = giữa ô (bọt dải / lấm tấm) hoặc mép trước của thân (bọt dồn: mép trái của khung đậm nhất); y = mặt nước
    (dải / lấm tấm: tâm khối bọt; cụm dày, bọt dồn: đáy)
  - ChatGPT vẽ mỗi hàng lệch dần: dời từng hàng cho khung cuối hàng trước nối liền khung đầu hàng sau (tâm khối bọt), rồi đưa về hàng đầu
  - bỏ khung trống ở cuối
  python build_foam.py <assets> [<assets> ...]   rồi   python pack_sheets.py --fx=1 <assets...> --only=fxfoam1,...
"""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pack_sheets as P

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'art', 'raw')
MODE = {'N': 'mid', 'S': 'mid', 'V': 'mid', 'M': 'heap', 'T': 'front'}
SRC = [(f'fxfoam{g}{i}', f'fx_foam{g}{i}', MODE[g]) for g, n in [('N', 4), ('S', 2), ('V', 3), ('M', 3), ('T', 2)] for i in range(1, n + 1)]
C, R = 6, 5
OUTS = sys.argv[1:]


def key(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    spill = g - np.maximum(r, b); al = np.clip((90.0 - spill) / 55.0, 0, 1)
    g2 = np.where(spill > 0, np.maximum(r, b), g)
    return np.dstack([r, g2, b, al * 255]).clip(0, 255)


def build(raw, mode):
    rgb = np.asarray(Image.open(os.path.join(RAW, raw + '.jpg')).convert('RGB')).astype(np.float32)
    H, W = rgb.shape[:2]; cw, ch = W // C, H // R
    a = key(rgb); a[..., 3][a[..., 3] < 20] = 0
    cells = [a[(i // C) * ch:(i // C + 1) * ch, (i % C) * cw:(i % C + 1) * cw] for i in range(C * R)]
    mass = [c[..., 3].sum() for c in cells]
    cy = [float((c[..., 3].sum(1) * np.arange(ch)).sum() / m) if m > 255 * 20 else None for c, m in zip(cells, mass)]
    # dời từng hàng cho liền mạch
    dy = [0.0] * R
    for r in range(1, R):
        a0 = next((cy[i] for i in range(r * C - 1, (r - 1) * C - 1, -1) if cy[i] is not None), None)
        b0 = next((cy[i] for i in range(r * C, (r + 1) * C) if cy[i] is not None), None)
        dy[r] = dy[r - 1] + (a0 - b0 if a0 is not None and b0 is not None else 0)
    pk = int(np.argmax(mass)); al = cells[pk][..., 3] > 128
    xs = np.nonzero(al.any(0))[0]; ys = np.nonzero(al.sum(1) >= 6)[0]
    if mode == 'mid': ax, ay = (xs.min() + xs.max() + 1) / 2, cy[pk] + round(dy[pk // C])   # dải / lấm tấm: tâm khối bọt nằm trên mặt nước
    elif mode == 'heap': ax, ay = (xs.min() + xs.max() + 1) / 2, ys.min() + 0.7 * (ys.max() + 1 - ys.min()) + round(dy[pk // C])   # mảng dày: phần phồng nhô trên mặt nước, viền ren loang ra dưới
    else: ax, ay = float(xs.min()), ys.min() + 0.75 * (ys.max() + 1 - ys.min()) + round(dy[pk // C])   # bọt dồn: neo ở mép thân (mép trái khung đậm nhất)
    dy = [int(round(d)) for d in dy]; ax, ay = int(round(ax)), int(round(ay))
    i0 = min(i for i in range(C * R) if mass[i] > 255 * 3); n = max(i for i in range(C * R) if mass[i] > 255 * 3) + 1   # bỏ khung trống đầu / cuối
    cells, mass, dyF = cells[i0:n], mass[i0:n], [dy[(i + i0) // C] for i in range(n - i0)]; n -= i0
    # khung -> toạ độ quanh neo
    boxes = []
    for i in range(n):
        ys, xs = np.nonzero(cells[i][..., 3] > 0)
        boxes.append(None if not len(xs) else (xs.min(), ys.min() + dyF[i], xs.max() + 1, ys.max() + 1 + dyF[i]))
    L = max(ax - b[0] for b in boxes if b); Rr = max(b[2] - ax for b in boxes if b)
    T = max(ay - b[1] for b in boxes if b); B = max(b[3] - ay for b in boxes if b)
    CW, CH = int(np.ceil(L + Rr)) + 4, int(np.ceil(T + B)) + 4; AX, AY = round(L) + 2, round(T) + 2
    cols = min(n, 6); rows = -(-n // cols)
    sheet = np.zeros((CH * rows, CW * cols, 4), np.float64)
    for i in range(n):
        ox = (i % cols) * CW + AX - round(ax); oy = (i // cols) * CH + AY - round(ay - dyF[i])
        c = cells[i]; y0, x0 = max(0, -oy + (i // cols) * CH), 0
        dst = sheet[(i // cols) * CH:(i // cols + 1) * CH, (i % cols) * CW:(i % cols + 1) * CW]
        ty, tx = oy - (i // cols) * CH, ox - (i % cols) * CW
        sy0, sx0 = max(0, -ty), max(0, -tx); sy1, sx1 = min(ch, CH - ty), min(cw, CW - tx)
        dst[ty + sy0:ty + sy1, tx + sx0:tx + sx1] = c[sy0:sy1, sx0:sx1]
        lost = int((c[..., 3] > 0).sum()) - int((c[sy0:sy1, sx0:sx1, 3] > 0).sum())
        assert lost == 0, (raw, i, 'bị cắt mất hình', lost)
    sheet[..., :3] = sheet[..., :3] * 0.88 + np.array([52, 86, 92]) * 0.12   # ám màu nước như pretint_fx.py
    img = Image.fromarray(sheet.round().clip(0, 255).astype(np.uint8))
    print(raw, 'khung', n, 'ô', CW, CH, 'neo', AX, AY, 'dời hàng', [round(d, 1) for d in dy])
    return img, {'cell': CW, 'cellH': CH, 'cols': cols, 'anchor': [AX, AY], 'count': n, 'tinted': True}


for nm, raw, mode in [s for s in SRC if not os.environ.get('FOAM_ONLY') or s[0] in os.environ['FOAM_ONLY'].split(',')]:
    if not os.path.exists(os.path.join(RAW, raw + '.jpg')): print('chưa có', raw); continue
    img, meta = build(raw, mode)
    for A in OUTS:
        t, db = P.load_db(A)
        for k in range(8):
            f = os.path.join(A, f'{nm}.a{k}.webp')
            if os.path.exists(f): os.remove(f)
        img.save(os.path.join(A, nm + '.webp'), 'webp', lossless=True, quality=100, method=6)
        db[nm] = meta; P.save_db(A, t, db)
