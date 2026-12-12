"""Đo chỗ thân nhân vật cắt mặt nước (đường cắt của lớp nước phủ) trong TỪNG khung -> sprites.js m.wl[khung] = [trái, phải]
(px trong sheet, tính từ điểm neo, hình chưa lật; null = khung đó không chạm mặt nước). Game rải bọt phủ kín đúng đoạn này để che đường cắt.
Đường cắt nằm ở hàng: neo_y + dy (dy = mặt nước - neo khi vẽ, px trong sheet), lấy rộng thêm ±BAND hàng vì người / cá sấu nhấp nhô theo sóng.
  python wl_extents.py <assets> [<assets> ...]"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pack_sheets as P

BAND = 4
# sheet: (dy từ, dy tới)  — Nam / ninja nước / ninja kéo bè: neo = điểm mặt nước trên người (mặt nước thấp hơn neo 4px);
# cá sấu: neo thấp hơn mặt nước KR.depth = 66px (xác: nổi lên còn 52px)
SHEETS = {'swim': (4, 4), 'wninja': (4, 4)}
SHEETS.update({f'cn{a}{k}': (4, 4) for a in 'ABC' for k in ('keo', 'cut', 'lan')})
SHEETS.update({k: (-66, -66) for k in ('krswim', 'krtread', 'krturn', 'krbite', 'krhurt')})
SHEETS['krdeath'] = (-66, -52)


def pages(A, nm, m):
    return [np.asarray(Image.open(os.path.join(A, f'{nm}.a{k}.webp')).convert('RGBA')) for k in range(m.get('pages', 1))]


def extents(A, nm, m):
    pg = pages(A, nm, m); ph = m.get('ph') or pg[0].shape[0]; ax, ay = m['anchor']; d0, d1 = SHEETS[nm]
    n = 1 + max(int(k) for k in m['fr']); out = [None] * n
    for k, (x, y, w, h, ox, oy) in m['fr'].items():
        im = pg[y // ph][y % ph:y % ph + h, x:x + w, 3]
        r0, r1 = int(round(ay + d0 - BAND - oy)), int(round(ay + d1 + BAND - oy)) + 1   # hàng trong khung đã cắt gọn
        r0, r1 = max(0, r0), min(h, r1)
        if r1 <= r0: continue
        cols = np.nonzero((im[r0:r1] > 60).any(0))[0]
        if len(cols): out[int(k)] = [round(ox + cols.min() - ax, 1), round(ox + cols.max() + 1 - ax, 1)]
    return out


for A in sys.argv[1:]:
    t, db = P.load_db(A)
    for nm in SHEETS:
        m = db.get(nm)
        if not m or not m.get('fr'): print('bỏ qua', nm); continue
        m['wl'] = extents(A, nm, m)
        v = [e for e in m['wl'] if e]; print(A[-12:], nm, 'khung', len(m['wl']), 'chạm nước', len(v), 'rộng', round(min(e[1] - e[0] for e in v)), '-', round(max(e[1] - e[0] for e in v)))
    P.save_db(A, t, db)
