"""Chạy 1 script build trong một bản sao (sandbox) của samurai-game, chuyển mọi đường dẫn thật vào sandbox (không đụng file thật),
và lưu ảnh LOSSLESS ngay trước khi nén của các sheet đích -> <CAP>/<tên>.png + .json (tham số nén) cho pack_sheets.py.
  SB=<sandbox: bản sao có art/ tools/ game/assets/> CAP=<thư mục lưu> python capture_build.py <tên1,tên2> <script build> [tham số...]
Ví dụ (build lại sheet ninja rồi xếp gọn):  SB=/tmp/sb CAP=/tmp/cap python capture_build.py ninja,elite build_ninja.py
  rồi  python pack_sheets.py /tmp/cap <assets repo> <assets dev> --only=ninja,elite"""
import sys, os, json, builtins, runpy
SB, CAP = os.environ['SB'], os.environ['CAP']
MAP = [('/home/user/kiem-si-rung-tre/assets', SB + '/game/assets'), ('/home/user/samurai-game', SB)]
def fix(p):
    if isinstance(p, str):
        for a, b in MAP:
            if p.startswith(a): return b + p[len(a):]
        if p.startswith('/home/user'): raise RuntimeError('chặn đường dẫn thật: ' + p)
    return p
_open = builtins.open
builtins.open = lambda f, *a, **k: _open(fix(f), *a, **k)
import io; io.open = builtins.open
for fn in ('remove', 'unlink', 'rename', 'replace', 'makedirs', 'listdir'):
    o = getattr(os, fn)
    setattr(os, fn, (lambda o: lambda p, *a, **k: o(fix(p), *[fix(x) for x in a], **k))(o))
_ex = os.path.exists; os.path.exists = lambda p: _ex(fix(p))
from PIL import Image
TG = set(sys.argv[1].split(','))
_save = Image.Image.save
def save(self, fp, *a, **k):
    fp = fix(fp)
    if isinstance(fp, str):
        st, ext = os.path.splitext(os.path.basename(fp))
        if st in TG and ext in ('.webp', '.png') and os.path.dirname(fp).endswith('game/assets'):
            _save(self.copy(), os.path.join(CAP, st + '.png'))
            json.dump({'mode': self.mode, 'ext': ext, 'kw': k}, _open(os.path.join(CAP, st + '.json'), 'w'))
    return _save(self, fp, *a, **k)
Image.Image.save = save
_iopen = Image.open; Image.open = lambda fp, *a, **k: _iopen(fix(fp), *a, **k)
import cv2
_ir = cv2.imread; cv2.imread = lambda p, *a: _ir(fix(p), *a)
_iw = cv2.imwrite; cv2.imwrite = lambda p, *a: _iw(fix(p), *a)
import numpy as np
_nl = np.load; np.load = lambda p, *a, **k: _nl(fix(p), *a, **k)
script = sys.argv[2]; sys.argv = [script] + [fix(x) for x in sys.argv[3:]]
os.chdir(SB + '/tools'); sys.path.insert(0, SB + '/tools')
runpy.run_path(SB + '/tools/' + script, run_name='__main__')
