"""Cắt các sheet nhân vật cao > 4096px thành nhiều file trang (nguyên hàng khung), để iPhone/Safari
không phải giải mã ảnh khổng lồ và game không phải tạo canvas copy lúc tải.
Ghi <nm>.p0.webp, <nm>.p1.webp ... và thêm "pages", "ph" vào mục sprites.js.
Chạy lại sau mỗi lần build lại một sheet lớn.   python split_pages.py <assets_dir> [<assets_dir> ...]"""
import sys, os, json, re
ONLY = {a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--only=')}   # vd --only=chu: chỉ cắt lại sheet đó
from PIL import Image
LIMIT = 4096
for A in [a for a in sys.argv[1:] if not a.startswith('--')]:
    sp = os.path.join(A, 'sprites.js'); txt = open(sp).read()
    S = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
    for nm, m in S.items():
        if not isinstance(m, dict) or 'anims' not in m or (ONLY and nm not in ONLY): continue
        if m.get('fr'): continue   # sheet đã xếp gọn (pack_sheets.py) có trang riêng .a*; build lại sheet đó thì mục mới không còn 'fr'
        f = os.path.join(A, nm + '.webp')
        if not os.path.exists(f): continue
        im = Image.open(f); im.load(); W, H = im.size
        for k in range(20):   # xoá trang cũ
            o = os.path.join(A, f'{nm}.p{k}.webp')
            if os.path.exists(o): os.remove(o)
        if H <= LIMIT: m.pop('pages', None); m.pop('ph', None); continue
        ch = m.get('cellH', m['cell']); ph = (LIMIT // ch) * ch; n = 0
        for y in range(0, H, ph):
            im.crop((0, y, W, min(H, y + ph))).save(os.path.join(A, f'{nm}.p{n}.webp'), quality=95, method=6); n += 1
        m['pages'] = n; m['ph'] = ph
        print(A, nm, W, H, '->', n, 'pages of', ph)
    open(sp, 'w').write(txt[:txt.index('{')] + json.dumps(S, indent=1, ensure_ascii=False) + txt[txt.rindex('}') + 1:])
