"""Nam trên bè bị cá sấu húc: sheet riêng 'prhit' (anim 'stagger' 6x3: loạng choạng lùi, 'raftfall' 6x4: ngã khỏi mép bè),
cùng hệ neo với hero (neo = chân Nam). Cỡ: chiều cao thân khung 0 (thế thủ) của mỗi sheet = chiều cao idle 0 của hero.
Ngang: giữ vị trí trong ô (AI vẽ tại chỗ), tâm thân khung 0 = tâm idle 0. Dọc: stagger mỗi khung chân chạm đất (đáy thân = mặt sàn);
raftfall giữ vị trí trong ô so với mặt sàn của khung 0 (đang bay, game tự cho rơi xuống nước).
  python build_prhit.py <assets 1> [<assets 2> ...]   (ảnh gốc art/raw/samurai_stagger.jpg, samurai_raftfall.jpg; hero đã xếp gọn: đọc fr)"""
import json, os, sys, cv2, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = [('stagger', 'samurai_stagger.jpg', 6, 3, True), ('raftfall', 'samurai_raftfall.jpg', 6, 4, False)]   # (anim, ảnh, cột, hàng, chân chạm đất mọi khung)
outs = sys.argv[1:]; A0 = outs[0]
db = json.loads(open(os.path.join(A0, 'sprites.js')).read().split('=', 1)[1].strip().rstrip(';'))
h = db['hero']; n0 = h['anims']['idle']['frames'][0]; HAX, HAY = h['anchor']
def hero_frame(n):   # khung n của hero (sheet đã xếp gọn) -> ảnh nguyên ô
    x, y, w, hh, ox, oy = h['fr'][str(n)]; pg = int(y // h['ph'])
    src = Image.open(os.path.join(A0, f'hero.a{pg}.webp')).convert('RGBA').crop((x, y - pg * h['ph'], x + w, y - pg * h['ph'] + hh))
    c = Image.new('RGBA', (h['cell'], h['cellH']), (0, 0, 0, 0)); c.paste(src, (int(ox), int(oy))); return np.asarray(c)
def body(a): m = (a[..., 3] > 128).astype(np.uint8); return cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
idle = hero_frame(n0); iy, ix = np.nonzero(body(idle)); IDLE_H = iy.max() - iy.min(); IDLE_CX = ix.mean() - HAX
pl, anims = [], {}
for an, fn, COLS, ROWS, feet in SRC:
    rgb = np.asarray(Image.open(os.path.join(ROOT, 'art', 'raw', fn)).convert('RGB')).astype(np.float32); SH, SW = rgb.shape[:2]; cw, ch = SW / COLS, SH / ROWS
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; spill = g - np.maximum(r, b); alpha = np.clip((90.0 - spill) / 55.0, 0, 1)
    g2 = np.where(spill > 0, np.maximum(r, b) + spill * 0.15 * (alpha < 0.98), g); full = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    fr = []
    for i in range(COLS * ROWS):
        rr, cc = divmod(i, COLS); x0, y0, x1, y1 = round(cc * cw), round(rr * ch), round((cc + 1) * cw), round((rr + 1) * ch)
        a = full[y0:y1, x0:x1].copy(); m = (a[..., 3] > 128).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
        for q in range(1, n):
            if st[q, 4] < 150: a[..., 3][lab == q] = 0
        ys = np.nonzero(body(a))[0]; fr.append((Image.fromarray(a), x0 - cc * cw, y0 - rr * ch, float(ys.max())))
    y0s, x0s = np.nonzero(body(np.asarray(fr[0][0])))
    k = IDLE_H / (y0s.max() - y0s.min()); CX0 = x0s.mean() + fr[0][1]; G0 = fr[0][3] + fr[0][2]
    print(an, 'k', round(k, 3))
    anims[an] = list(range(len(pl), len(pl) + len(fr)))
    for im, ox, oy, bot in fr:
        s = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        pl.append((s, (ox - CX0) * k + IDLE_CX, -bot * k if feet else (oy - G0) * k))
left = min(p[1] for p in pl); top = min(p[2] for p in pl); right = max(p[1] + p[0].width for p in pl); bott = max(p[2] + p[0].height for p in pl)
CW, CH = int(np.ceil(right - left)) + 4, int(np.ceil(bott - top)) + 4; AX, AY = -left + 2, -top + 2; COLS = 6
sheet = Image.new('RGBA', (COLS * CW, -(-len(pl) // COLS) * CH), (0, 0, 0, 0))
for j, (im, x, y) in enumerate(pl): sheet.paste(im, ((j % COLS) * CW + round(AX + x), (j // COLS) * CH + round(AY + y)), im)
entry = {'cell': CW, 'cellH': CH, 'cols': COLS, 'anchor': [AX, AY], 'anims': {k: {'frames': v, 'count': len(v)} for k, v in anims.items()}}
for A in outs:
    sheet.save(os.path.join(A, 'prhit.webp'), lossless=True)
    d = json.loads(open(os.path.join(A, 'sprites.js')).read().split('=', 1)[1].strip().rstrip(';')); d['prhit'] = entry
    open(os.path.join(A, 'sprites.js'), 'w').write('window.SPRITES = ' + json.dumps(d, indent=1) + ';\n')
print('prhit', sheet.size, CW, CH, 'neo', round(AX, 1), round(AY, 1))
