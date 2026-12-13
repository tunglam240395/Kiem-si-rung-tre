"""Xếp gọn sheet nhân vật (atlas): mỗi khung chỉ giữ hình chữ nhật bao quanh phần có hình (+2px viền trong suốt),
xếp sát nhau thành các trang <= 4096px -> bộ nhớ đồ hoạ khi chơi giảm ~1/2, KHÔNG giảm chất lượng ảnh:
  - nguồn là ảnh LOSSLESS trước khi nén của script build (tools/capture.py chụp lại lúc chạy build), không nén lại ảnh webp cũ;
  - nén đúng 1 lần, và mỗi khung phải sai khác so với ảnh gốc <= bản đang dùng (đo từng khung); không đạt thì tăng quality.
Toạ độ khung trong sprites.js: fr[idx] = [x, y, w, h, ox, oy]  (y "ảo" = trang*ph + y trong trang; ox, oy = vị trí trong ô cũ)
-> điểm neo, cell, cellH, anims giữ nguyên; game vẽ khung tại (ox - neo_x, oy - neo_y). File: <nm>.a0.webp, <nm>.a1.webp ...
  python pack_sheets.py <thư mục ảnh lossless> <assets chính> [<assets phụ> ...] [--only=a,b] [--ref=<thư mục có <nm>.webp bản nén cũ>]
  python pack_sheets.py --fx=1 <assets chính> [<assets phụ> ...]   (sheet hiệu ứng lossless: xếp gọn, giữ nguyên từng pixel)"""
import sys, os, json, io
import numpy as np
from PIL import Image

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--'))
CAP, OUTS = (ARGS[0], ARGS[1:]) if ARGS else (None, [])
OUTS_FX = ARGS                       # --fx: python pack_sheets.py --fx=1 <assets chính> [<assets phụ>]
ONLY = set(OPT['only'].split(',')) if 'only' in OPT else None
REF = OPT.get('ref')                     # thư mục có webp nguyên khổ cũ (để kiểm tra ảnh lossless đúng là nguồn của bản đang dùng)
PAD, GAP, LIMIT = 2, 2, 4096


def load_db(A):
    t = open(os.path.join(A, 'sprites.js')).read()
    return t, json.loads(t[t.index('{'):t.rindex('}') + 1])


def save_db(A, t, db):
    open(os.path.join(A, 'sprites.js'), 'w').write(t[:t.index('{')] + json.dumps(db, indent=1, ensure_ascii=False) + t[t.rindex('}') + 1:])


def used_idx(m):
    s = set()
    for a in m['anims'].values():
        s.update(a['frames'] if 'frames' in a else range(a['start'], a['start'] + a['count']))
    return sorted(s)


def cur_sheet(A, nm, m):
    """ảnh đang dùng (đã giải mã), nguyên khổ: ghép các trang p0, p1..."""
    if m.get('fr'): raise RuntimeError(nm + ' đã xếp gọn rồi')
    if m.get('pages'):
        ims = [np.asarray(Image.open(os.path.join(A, f'{nm}.p{k}.webp')).convert('RGBA')) for k in range(m['pages'])]
        return np.concatenate(ims, 0)
    return np.asarray(Image.open(os.path.join(A, nm + '.webp')).convert('RGBA'))


def enc(arr, kw):
    b = io.BytesIO(); Image.fromarray(arr, 'RGBA').save(b, 'webp', **kw); return b.getvalue()


def dec(b): return np.asarray(Image.open(io.BytesIO(b)).convert('RGBA'))


def pm(a):
    a = a.astype(np.float64); return np.concatenate([a[..., :3] * a[..., 3:] / 255, a[..., 3:]], -1)


def err(a, b):   # sai khác (bình phương trung bình) trên màu đã nhân alpha + alpha
    return float(((pm(a) - pm(b)) ** 2).mean())


def shelf(rects, W):
    """xếp kệ: cao trước; trả về vị trí (trang, x, y) và chiều cao dùng thật của từng trang"""
    order = sorted(range(len(rects)), key=lambda i: (-rects[i][1], -rects[i][0]))
    pos, pages, x, y, rowh = {}, [], 0, 0, 0
    page = 0
    for i in order:
        w, h = rects[i]
        if w > W: return None
        if x + w > W: x, y, rowh = 0, y + rowh + GAP, 0
        if y + h > LIMIT:
            pages.append(y - GAP if rowh == 0 else y + rowh); page += 1; x, y, rowh = 0, 0, 0
        pos[i] = (page, x, y); x += w + GAP; rowh = max(rowh, h)
    pages.append(y + rowh)
    return pos, pages


def pack(nm, L, m, kw0, base):
    cw, ch, C = m['cell'], m.get('cellH', m['cell']), m['cols']
    idxs = used_idx(m); boxes = {}
    for i in idxs:
        x0, y0 = (i % C) * cw, (i // C) * ch
        al = L[y0:y0 + ch, x0:x0 + cw, 3]; ys, xs = np.nonzero(al)
        if not len(ys): boxes[i] = None; continue
        bx0, by0 = max(0, xs.min() - PAD), max(0, ys.min() - PAD)
        bx1, by1 = min(cw, xs.max() + 1 + PAD), min(ch, ys.max() + 1 + PAD)
        boxes[i] = (int(bx0), int(by0), int(bx1 - bx0), int(by1 - by0))
    live = [i for i in idxs if boxes[i]]
    rects = [(boxes[i][2], boxes[i][3]) for i in live]
    best = None
    for W in range(max(r[0] for r in rects), LIMIT + 1, 16):
        r = shelf(rects, W)
        if not r: continue
        area = W * sum(r[1])
        if best is None or area < best[0]: best = (area, W, r)
    _, W, (pos, ph) = best
    PH = max(ph)
    pages = [np.zeros((h, W, 4), np.uint8) for h in ph]
    fr = {}
    for j, i in enumerate(live):
        bx, by, bw, bh = boxes[i]; k, px, py = pos[j]
        x0, y0 = (i % C) * cw + bx, (i // C) * ch + by
        pages[k][py:py + bh, px:px + bw] = L[y0:y0 + bh, x0:x0 + bw]
        fr[i] = [int(v) for v in (px, k * PH + py, bw, bh, bx, by)]
    # nén 1 lần; tăng quality tới khi MỌI khung sai khác <= bản đang dùng
    q = kw0.get('quality', 80)
    while True:
        kw = dict(kw0, quality=q, method=6)
        bs = [enc(p, kw) for p in pages]; dd = [dec(b) for b in bs]
        bad = []
        for j, i in enumerate(live):
            bx, by, bw, bh = boxes[i]; k, px, py = pos[j]
            x0, y0 = (i % C) * cw + bx, (i // C) * ch + by
            src = L[y0:y0 + bh, x0:x0 + bw]; new = dd[k][py:py + bh, px:px + bw]; old = base[y0:y0 + bh, x0:x0 + bw]
            assert np.array_equal(new[..., 3], src[..., 3]) and np.array_equal(old[..., 3], src[..., 3]), (nm, i, 'alpha phải giữ nguyên tuyệt đối')
            en, eo = err(new, src), err(old, src)
            if en > eo: bad.append((i, round(en, 2), round(eo, 2)))
        if not bad: break
        if q >= 100: raise RuntimeError(f'{nm}: q=100 vẫn còn khung kém hơn {bad[:5]}')
        print(f'  {nm} q{q}: {len(bad)} khung kém hơn bản cũ (vd {bad[:3]}) -> tăng quality'); q += 1
    tot_old = sum(err(base[(i // C) * ch:(i // C + 1) * ch, (i % C) * cw:(i % C + 1) * cw], L[(i // C) * ch:(i // C + 1) * ch, (i % C) * cw:(i % C + 1) * cw]) for i in live) / len(live)
    tot_new = 0
    for j, i in enumerate(live):
        bx, by, bw, bh = boxes[i]; k, px, py = pos[j]; x0, y0 = (i % C) * cw + bx, (i // C) * ch + by
        cell_new = np.zeros((ch, cw, 4), np.uint8); cell_new[by:by + bh, bx:bx + bw] = dd[k][py:py + bh, px:px + bw]
        tot_new += err(cell_new, L[(i // C) * ch:(i // C + 1) * ch, (i % C) * cw:(i % C + 1) * cw])
    tot_new /= len(live)
    return dict(pages=bs, fr=fr, ph=PH, W=W, heights=ph, q=q, e_old=tot_old, e_new=tot_new, dec=dd, boxes=boxes, pos=pos, live=live)


def pack_fx(As, only=None):
    """sheet hiệu ứng (khói, sóng, máu) đang lưu LOSSLESS: xếp gọn và lưu lại lossless -> giữ đúng từng pixel (kiểm tra lại sau khi lưu).
    Bỏ qua sheet có bản nhoè _soft (phải cùng lưới) và sheet nén lossy."""
    A0 = As[0]; t0, db0 = load_db(A0); tot = [0, 0, 0, 0]
    for nm, m in db0.items():
        if not isinstance(m, dict) or 'count' not in m or 'anims' in m or m.get('fr') or (only and nm not in only): continue
        if not (m.get('tinted') or nm in FX_RAW): continue
        f = os.path.join(A0, nm + '.webp')
        if not os.path.exists(f) or os.path.exists(os.path.join(A0, nm + '_soft.webp')): print('bỏ qua', nm); continue
        raw = open(f, 'rb').read()
        if raw[12:16] != b'VP8L': print('bỏ qua (lossy)', nm); continue
        L = dec(raw); cw, ch, C = m['cell'], m['cellH'], m['cols']
        boxes = {}
        for i in range(m['count']):
            x0, y0 = (i % C) * cw, (i // C) * ch; al = L[y0:y0 + ch, x0:x0 + cw, 3]; ys, xs = np.nonzero(al)
            if not len(ys): continue
            bx0, by0 = max(0, xs.min() - PAD), max(0, ys.min() - PAD); bx1, by1 = min(cw, xs.max() + 1 + PAD), min(ch, ys.max() + 1 + PAD)
            boxes[i] = (int(bx0), int(by0), int(bx1 - bx0), int(by1 - by0))
        live = sorted(boxes); rects = [boxes[i][2:] for i in live]; best = None
        for W in range(max(r[0] for r in rects), LIMIT + 1, 8):
            r = shelf(rects, W)
            if not r or len(r[1]) > 1: continue
            if best is None or W * r[1][0] < best[0]: best = (W * r[1][0], W, r)
        _, W, (pos, hs) = best; page = np.zeros((hs[0], W, 4), np.uint8); fr = {}
        for j, i in enumerate(live):
            bx, by, bw, bh = boxes[i]; _, px, py = pos[j]; x0, y0 = (i % C) * cw + bx, (i // C) * ch + by
            page[py:py + bh, px:px + bw] = L[y0:y0 + bh, x0:x0 + bw]; fr[str(i)] = [px, py, bw, bh, bx, by]
        b = enc(page, dict(lossless=True, quality=100, method=6)); d = dec(b)
        for j, i in enumerate(live):   # kiểm tra: từng khung trùng tuyệt đối (màu nhân alpha + alpha), ngoài khung trong suốt
            bx, by, bw, bh = boxes[i]; _, px, py = pos[j]; x0, y0 = (i % C) * cw, (i // C) * ch
            cell = np.zeros((ch, cw, 4), np.uint8); cell[by:by + bh, bx:bx + bw] = d[py:py + bh, px:px + bw]
            assert np.array_equal(pm(cell), pm(L[y0:y0 + ch, x0:x0 + cw])), (nm, i)
        for i in range(m['count']):
            if i not in boxes: assert not L[(i // C) * ch:(i // C + 1) * ch, (i % C) * cw:(i % C + 1) * cw, 3].any()
        m0, m1 = L.shape[0] * L.shape[1] * 4 / 1e6, page.shape[0] * W * 4 / 1e6
        print(f'{nm:12s} {m0:5.1f}MB -> {m1:4.1f}MB  file {len(raw)/1e6:.2f}->{len(b)/1e6:.2f}MB  (trùng từng pixel)')
        tot = [tot[0] + m0, tot[1] + m1, tot[2] + len(raw), tot[3] + len(b)]
        for A in As:
            t, db = load_db(A); assert db[nm] == m, (A, nm)
            open(os.path.join(A, nm + '.a0.webp'), 'wb').write(b); os.remove(os.path.join(A, nm + '.webp'))
            db[nm]['fr'] = fr; save_db(A, t, db)
    print('TỔNG hiệu ứng: bộ nhớ %.0f -> %.0f MB, file %.1f -> %.1f MB' % (tot[0], tot[1], tot[2] / 1e6, tot[3] / 1e6))


FX_RAW = {'fxblood', 'fxblood2', 'fxbloodwater'} | {'fxbw' + s for s in ('S1', 'S2', 'M1', 'M2', 'L1', 'L2', 'R1', 'R2')}

if __name__ == '__main__':
    if 'fx' in OPT: pack_fx(OUTS_FX, ONLY); sys.exit()
    A0 = OUTS[0]; t0, db0 = load_db(A0); rep = []
    for f in sorted(os.listdir(CAP)):
        if not f.endswith('.json') or f.startswith('log'): continue
        nm = f[:-5]
        if ONLY and nm not in ONLY: continue
        m = db0.get(nm)
        if not m or 'anims' not in m or m.get('fr'): print('bỏ qua', nm); continue
        info = json.load(open(os.path.join(CAP, f))); kw0 = dict(info['kw'])
        L = np.asarray(Image.open(os.path.join(CAP, nm + '.png')).convert('RGBA'))
        base = cur_sheet(A0, nm, m)
        assert L.shape == base.shape, (nm, L.shape, base.shape)
        # kiểm tra: ảnh lossless này đúng là nguồn của bản đang dùng (nén lại -> trùng từng byte với webp nguyên khổ cũ)
        if REF:
            ref = os.path.join(REF, nm + '.webp')
            same = open(ref, 'rb').read() == enc(L, kw0) if info['ext'] == '.webp' else None
            if not same: print('!!', nm, 'ảnh lossless KHÔNG tái tạo đúng bản cũ -> bỏ qua'); continue
            if m.get('pages'):
                full = dec(open(ref, 'rb').read()); ph = m['ph']
                for k in range(m['pages']):
                    pb = enc(full[k * ph:(k + 1) * ph], dict(quality=95, method=6))
                    if pb != open(os.path.join(A0, f'{nm}.p{k}.webp'), 'rb').read():
                        print('!!', nm, 'trang', k, 'không tái tạo đúng -> bỏ qua'); same = False; break
                if not same: continue
        r = pack(nm, L, m, kw0, base)
        mem0, mem1 = base.shape[0] * base.shape[1] * 4 / 1e6, sum(r['heights']) * r['W'] * 4 / 1e6
        sz0 = sum(os.path.getsize(os.path.join(A0, f'{nm}.p{k}.webp')) for k in range(m['pages'])) if m.get('pages') else os.path.getsize(os.path.join(A0, nm + '.webp'))
        sz1 = sum(len(b) for b in r['pages'])
        print(f'{nm:9s} {mem0:6.1f}MB -> {mem1:5.1f}MB  trang {len(r["pages"])} W{r["W"]}  q{kw0.get("quality")}->{r["q"]}  file {sz0/1e6:.2f}->{sz1/1e6:.2f}MB  sai khác TB {r["e_old"]:.2f}->{r["e_new"]:.2f}')
        rep.append((nm, mem0, mem1, sz0, sz1))
        for A in OUTS:
            t, db = load_db(A); mm = db[nm]
            assert {k: v for k, v in mm.items() if k not in ('pages', 'ph')} == {k: v for k, v in m.items() if k not in ('pages', 'ph')}, (A, nm, 'sprites.js khác nhau')
            for k in range(20):
                for o in (f'{nm}.p{k}.webp', f'{nm}.a{k}.webp'):
                    if os.path.exists(os.path.join(A, o)): os.remove(os.path.join(A, o))
            for k, b in enumerate(r['pages']): open(os.path.join(A, f'{nm}.a{k}.webp'), 'wb').write(b)
            mm['pages'], mm['ph'], mm['fr'] = len(r['pages']), r['ph'], {str(i): v for i, v in r['fr'].items()}
            save_db(A, t, db)
    if rep:
        print('TỔNG bộ nhớ %.0f -> %.0f MB, file %.1f -> %.1f MB' % (sum(r[1] for r in rep), sum(r[2] for r in rep), sum(r[3] for r in rep) / 1e6, sum(r[4] for r in rep) / 1e6))
