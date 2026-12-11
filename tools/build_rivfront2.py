"""Lớp đá sông phía trước người bơi, KHOANH TAY từng hòn (máy không tách được: đá, bóng nước, cỏ dính liền nhau).
Mỗi hòn đá trước lấy TRỌN (đa giác bao theo nét viền, cắt bỏ phần mặt nước), cỏ mọc trước đá: chỉ lấy lá xanh trong vùng.
Toạ độ đa giác: ảnh dải sông x từ X0 = pierEnd-420, y từ TOP = 420 (thế giới = +X0, +TOP). Mép nước bơi y = 216."""
import json, os, cv2, numpy as np
from PIL import Image
LIVE = '/home/user/kiem-si-rung-tre/assets'; DEV = '/home/user/samurai-game/game/assets'; SC = '/tmp/claude-0/s/996860770612/scratchpad'
db = json.loads(open(os.path.join(LIVE, 'sprites.js')).read().split('=', 1)[1].strip().rstrip(';')); b = db['bg4']; R = db['river']
X0 = R['pierEnd'] - 420; X1 = X0 + 600;   # chỉ đá phía bến (bờ cũ tự ghép đã bỏ; bờ mới là đá trong ảnh p9_song_c)
TOP = 420; BOT = 720
ROCKS = {   # đá trước (lấy trọn)
  'bến: đá lớn lá phong': [(195,128),(233,121),(300,121),(335,128),(395,145),(432,165),(450,190),(460,230),(465,268),(464,300),(270,300),(262,255),(195,240)],
  'bến: đá trái': [(0,165),(30,158),(75,162),(105,178),(125,200),(138,230),(142,262),(110,300),(0,300)],
  'bến: đá nhỏ giữa': [(103,300),(108,250),(130,232),(160,221),(200,221),(240,229),(265,244),(283,262),(285,300)],
  'bến: đá nhỏ phải': [(452,216),(480,211),(512,214),(536,225),(553,240),(560,258),(560,300),(452,300)],
}
GRASS = [   # cỏ mọc trước đá: chỉ lấy lá xanh trong vùng
  [(80,0),(300,0),(300,245),(80,245)],
]
full = Image.new('RGBA', (X1 - X0, BOT - TOP)); wm = Image.new('RGBA', (X1 - X0, BOT - TOP))
for f, tx, tw in b['tiles']:
    if tx + tw < X0 or tx > X1: continue
    full.paste(Image.open(os.path.join(LIVE, f)).convert('RGBA').crop((0, TOP, tw, BOT)), (tx - X0, 0))
for f, tx, tw, y0 in b['water']:
    if tx + tw < X0 or tx > X1: continue
    c = Image.new('RGBA', (tw, BOT - TOP)); c.paste(Image.open(os.path.join(LIVE, f)).convert('RGBA'), (0, y0 - TOP)); wm.paste(c, (tx - X0, 0))
wa = np.asarray(wm)[..., 3]; non = wa < 128
rgb = np.asarray(full)[..., :3].astype(int)
H, W = non.shape
def poly(p): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(p, np.int32)], 1); return m > 0
rock = np.zeros((H, W), bool)
for p in ROCKS.values(): rock |= poly(p)
rock &= non
grass = np.zeros((H, W), bool)
green = (rgb[..., 1] > rgb[..., 0] + 30) & (rgb[..., 1] > rgb[..., 2] + 25) & (rgb[..., 1] > 110)
for p in GRASS: grass |= poly(p) & green
grass = cv2.morphologyEx(grass.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0
# lá cỏ: thêm nét viền tối sát lá (2px)
dark = rgb.mean(2) < 70
grass |= (cv2.dilate(grass.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & dark & non
front = rock | grass
a = cv2.GaussianBlur(front.astype(np.uint8) * 255, (3, 3), 0)
img = np.asarray(full).copy(); img[..., 3] = np.minimum(img[..., 3], np.maximum(a, front * 255))
for d in (LIVE, DEV): Image.fromarray(img).save(os.path.join(d, 'rivfront.webp'), quality=92, method=6)
R['front'] = {'x': X0, 'y': TOP}
for d in (LIVE, DEV):
    p = os.path.join(d, 'sprites.js'); t = open(p).read(); h, body = t.split('=', 1); dd = json.loads(body.strip().rstrip(';')); dd['river']['front'] = R['front']
    open(p, 'w').write(h + '= ' + json.dumps(dd) + ';\n')
v = np.asarray(full).astype(float).copy(); v[front, 0] = v[front, 0] * .4 + 150; v[216] = [255, 255, 0, 255]
Image.fromarray(v.astype(np.uint8)).save(SC + '/rivmask2.png')
print('xong', X0, TOP, int(front.sum()))
