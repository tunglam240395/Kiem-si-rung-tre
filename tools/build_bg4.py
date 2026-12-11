"""Nền v4: các cảnh vẽ sẵn (16:9) xếp nối từ trái sang phải, cuộn 1:1 theo camera.
- Mỗi ảnh: phóng sao cho hàng đặt chân = GROUND (hoặc tỉ lệ/dời dọc riêng để khớp cầu), cắt cao 720.
- CHỖ NỐI: nếu có ảnh nối do người vẽ (art/raw/bg4/noi_bg_XX.png: trái = mép phải ảnh trước, giữa = phần vẽ nối,
  phải = mép trái ảnh sau, cùng tỉ lệ game) thì chèn khoảng GAP vào giữa và đặt ảnh nối đè lên, hoà mép hẹp trong
  phần trùng. Chưa có thì tạm hoà mép OV px. Đồng thời xuất ảnh đầu vào cho từng chỗ nối (noi_anim/bg/).
- Lớp NƯỚC: tách các điểm ảnh mặt nước (dưới mép WATER_Y riêng từng ảnh) -> ô RGBA riêng, game làm gợn sóng.
Ra: game/assets/bg4/t*.webp (+ w*.webp), thông số 'bg4' + 'river' trong sprites.js."""
import json
import os

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "art", "raw", "bg4")
A = os.path.join(ROOT, "game", "assets")
NOI = os.path.join(ROOT, "noi_anim", "bg")
H, GROUND, OV, TILE = 720, 540, 240, 2048
EDGE, GAP = 400, 480          # ảnh nối: 400 mép ảnh trước + 480 vẽ mới + 400 mép ảnh sau = 1280x720
WATER_TOP = 86
# tên, hàng chân (%) hoặc dict {walk|s,dy,warp,crop}, lật gương, mép trên mặt nước (y game) hoặc None
PANELS = [("p1_lang", 74.1, 0, None), ("p2_rung", dict(walk=64.0, crop=0.28), 0, None),
          ("p3_dau_cau", dict(s=1.344, dy=37, warp=(0.28, 0.46, -44)), 0, 585), ("p4_tren_cau", 61.0, 0, 585),
          ("p5_cuoi_cau", dict(s=1.314, dy=-31), 0, 585), ("p6_rung_song", 63.0, 0, 600),
          ("p7b_duong_ra_song", 67.9, 0, 590), ("p7_song_phong", 72.0, 0, 445), ("p8_song_trong", 72.0, 0, 425),
          # sông nối tiếp (3 ảnh người vẽ): b -> a trùng tự nhiên; c có bờ đá thật ở cuối (bờ sang sảnh)
          ("p9_song_b", dict(s=1.08), 0, 432), ("p9_song_a", dict(s=1.08), 0, 432), ("p9_song_c", dict(s=1.12), 0, 432)]
# chỗ nối i (giữa ảnh i và i+1) -> tên ảnh nối; chỗ nối lật gương dùng lại ảnh nối tương ứng (lật)
SEAM_FILE = {i: f"noi_bg_{i + 1:02d}" for i in (0, 1, 2, 3, 4, 5, 8, 10)}


def path_end(im):
    a = np.asarray(im).astype(int); Hh = a.shape[0]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (r > 150) & (g > 120) & (b < 150) & (r > b + 40) & (r >= g)
    c = np.convolve(m[int(Hh * .64):int(Hh * .71)].mean(0), np.ones(50) / 50, "same")
    return np.nonzero(c > 0.25)[0].max() / a.shape[1]


def panel(n, walk, mir):
    im = Image.open(os.path.join(RAW, n + ".png")).convert("RGB")
    o = walk if isinstance(walk, dict) else dict(walk=walk)
    if o.get("crop"):
        im = im.crop((round(im.width * o["crop"]), 0, im.width, im.height))
    if mir:
        im = ImageOps.mirror(im)
    s = o.get("s") or GROUND / (o["walk"] / 100 * im.height); dy = o.get("dy", 0)
    big = np.asarray(im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)).astype(np.float32)
    Wp = big.shape[1]; shift = np.full(Wp, float(dy))
    if o.get("warp"):
        xa, xb, d = o["warp"]
        if mir:
            xa, xb = 1 - xb, 1 - xa
        t = np.clip((np.arange(Wp) / Wp - xa) / (xb - xa), 0, 1); t = t * t * (3 - 2 * t)
        shift += d * ((1 - t) if not mir else t)
    mx, my = np.meshgrid(np.arange(Wp, dtype=np.float32), np.arange(H, dtype=np.float32))
    return cv2.remap(big, mx, my - shift[None, :].astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT), s


def water_mask(a, top):
    """mặt nước: xanh lam / xanh ngọc hoặc bọt trắng, dưới mép top; mép mềm"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = (r + g + b) / 3
    m = ((b > r + 25) & (b > g - 30) & (lum > 35)) | ((r > 175) & (g > 195) & (b > 200) & (b >= r))
    m[:top] = False
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(np.float32)
    m = cv2.GaussianBlur(m, (5, 5), 0)
    ramp = np.clip((np.arange(H) - top) / 30.0, 0, 1)[:, None]      # mờ dần ở mép trên (đường chân trời)
    return m * ramp


# chỗ nối có PHẦN TRÙNG TỰ NHIÊN (đầu ảnh sau = cuối ảnh trước): khớp SIFT, chỉnh tỉ lệ/dời dọc ảnh sau cho trùng
# khít rồi cắt theo đường may ít khác biệt nhất -> không cần ảnh nối
DIRECT = {6, 7, 9}          # 9: p9_song_b -> p9_song_a
SIFT = cv2.SIFT_create(6000)


def match(A, B, win):
    """B -> A: y_A = s*y_B + ty, x_A = s*x_B + tx (toạ độ trong A)"""
    wa = min(A.shape[1], win); a = A[:, -wa:].clip(0, 255).astype(np.uint8); b = B[:, :win].clip(0, 255).astype(np.uint8)
    ka, da = SIFT.detectAndCompute(cv2.cvtColor(a, cv2.COLOR_RGB2GRAY), None)
    kb, db = SIFT.detectAndCompute(cv2.cvtColor(b, cv2.COLOR_RGB2GRAY), None)
    good = [x for x, y in cv2.BFMatcher().knnMatch(db, da, k=2) if x.distance < 0.72 * y.distance]
    pb = np.float32([kb[x.queryIdx].pt for x in good]); pa = np.float32([ka[x.trainIdx].pt for x in good])
    M, inl = cv2.estimateAffinePartial2D(pb, pa, method=cv2.RANSAC, ransacReprojThreshold=3)
    s = float(np.hypot(M[0, 0], M[1, 0]))
    return s, float(M[0, 2] + A.shape[1] - wa), float(M[1, 2]), int(inl.sum())


def seam_path(A, B):
    """đường may dọc (DP) qua vùng trùng A|B cùng kích thước, chi phí = khác biệt màu"""
    d = np.abs(A - B).sum(2); d = cv2.GaussianBlur(d, (5, 5), 0); h, w = d.shape
    edge = np.clip(1 - np.minimum(np.arange(w), w - 1 - np.arange(w)) / (w * .2), 0, 1) * 600   # tránh sát mép
    c = d[0] + edge; back = np.zeros((h, w), np.int32)
    for y in range(1, h):
        l = np.r_[np.inf, c[:-1]]; r = np.r_[c[1:], np.inf]; st = np.stack([l, c, r]); k = st.argmin(0)
        back[y] = np.arange(w) + k - 1; c = st[k, np.arange(w)] + d[y] + edge
    path = np.zeros(h, np.int32); path[-1] = int(c.argmin())
    for y in range(h - 1, 0, -1):
        path[y - 1] = back[y, path[y]]
    return path


ims = []
for n, w, m, _ in PANELS:
    ims.append(panel(n, w, m))
os.makedirs(NOI, exist_ok=True)
pano = ims[0][0]; wmask = water_mask(ims[0][0], PANELS[0][3]) if PANELS[0][3] else np.zeros((H, ims[0][0].shape[1]), np.float32)
xs = [0]; seams = []
for i in range(1, len(ims)):
    if PANELS[i][2]:          # ảnh lật gương: dùng đúng tỉ lệ/dời dọc (đã chỉnh) của ảnh gốc
        j = next(j for j in range(i) if PANELS[j][0] == PANELS[i][0] and not PANELS[j][2])
        PANELS[i] = (PANELS[i][0], PANELS[j][1], 1, PANELS[j][3]); ims[i] = panel(PANELS[i][0], PANELS[j][1], 1)
    a, s = ims[i]; prev = ims[i - 1][0]
    am = water_mask(a, PANELS[i][3]) if PANELS[i][3] else np.zeros((H, a.shape[1]), np.float32)
    # ảnh đầu vào cho người vẽ đoạn nối (cùng tỉ lệ game)
    inp = np.zeros((H, EDGE * 2 + GAP, 3), np.float32); inp[:] = (255, 0, 255)
    inp[:, :EDGE] = prev[:, -EDGE:]; inp[:, EDGE + GAP:] = a[:, :EDGE]
    if i - 1 in DIRECT:
        o = PANELS[i][1] if isinstance(PANELS[i][1], dict) else dict(walk=PANELS[i][1])
        sB = ims[i][1]; dyB = o.get("dy", 0)
        sm, tx, ty, ni = match(prev, a, 700 if i - 1 == 2 else 1500)
        o2 = dict(o); o2.pop("walk", None); o2["s"] = sB * sm; o2["dy"] = sm * dyB + ty
        PANELS[i] = (PANELS[i][0], o2, PANELS[i][2], round(PANELS[i][3] * sm + ty) if PANELS[i][3] else None)
        ims[i] = panel(PANELS[i][0], o2, PANELS[i][2]); a, s = ims[i]
        am = water_mask(a, PANELS[i][3]) if PANELS[i][3] else np.zeros((H, a.shape[1]), np.float32)
        ov = prev.shape[1] - round(tx); x0 = pano.shape[1] - ov
        print(f"  trùng tự nhiên: {ni} điểm khớp, tỉ lệ x{sm:.3f}, dời dọc {ty:+.1f}, trùng {ov}px")
        path = seam_path(pano[:, x0:], a[:, :ov])
        k = np.clip((np.arange(ov)[None, :] - path[:, None] + 6) / 12.0, 0, 1)      # hoà 12px quanh đường may
        mid = pano[:, x0:] * (1 - k[..., None]) + a[:, :ov] * k[..., None]
        pano = np.concatenate([pano[:, :x0], mid, a[:, ov:]], 1)
        wmask = np.concatenate([wmask[:, :x0], wmask[:, x0:] * (1 - k) + am[:, :ov] * k, am[:, ov:]], 1)
        xs.append(x0); seams.append("trùng tự nhiên")
        print(f"{PANELS[i][0]}{' (lật)' if PANELS[i][2] else ''}: x {xs[-1]} rộng {a.shape[1]} tỉ lệ {s:.3f}  [{seams[-1]}]")
        continue
    sf = SEAM_FILE.get(i - 1); conn = None
    if isinstance(sf, str):
        Image.fromarray(inp.astype(np.uint8)).save(os.path.join(NOI, sf + "_dau_vao.png"))
        fp = os.path.join(RAW, sf + ".png")
        if os.path.exists(fp):
            conn = np.asarray(Image.open(fp).convert("RGB").resize((EDGE * 2 + GAP, H), Image.LANCZOS)).astype(np.float32)
    elif sf:
        fp = os.path.join(RAW, SEAM_FILE[sf[1]] + ".png")
        if os.path.exists(fp):
            conn = np.asarray(ImageOps.mirror(Image.open(fp).convert("RGB").resize((EDGE * 2 + GAP, H), Image.LANCZOS))).astype(np.float32)
    if conn is not None:
        # đặt ảnh nối: [mép phải ảnh trước 400][vẽ mới 480][mép trái ảnh sau 400]; hoà hẹp 160px trong phần trùng
        x0 = pano.shape[1] - EDGE; BL = 160
        ext = np.concatenate([pano, conn[:, EDGE:]], 1); extm = np.concatenate([wmask, np.zeros((H, EDGE + GAP), np.float32)], 1)
        t = np.linspace(0, 1, BL)[None, :, None]; t = t * t * (3 - 2 * t)
        # dùng trọn mép trái của ảnh nối (ảnh nối đã xoá torii trong mép này), chỉ hoà 120px ngoài cùng
        t = np.linspace(0, 1, 120)[None, :, None]; t = t * t * (3 - 2 * t)
        ext[:, x0:x0 + 120] = pano[:, x0:x0 + 120] * (1 - t) + conn[:, :120] * t
        ext[:, x0 + 120:x0 + EDGE] = conn[:, 120:EDGE]
        t = np.linspace(0, 1, BL)[None, :, None]; t = t * t * (3 - 2 * t)
        cm = water_mask(conn, min(PANELS[i - 1][3] or H, PANELS[i][3] or H)) if (PANELS[i - 1][3] or PANELS[i][3]) else np.zeros((H, conn.shape[1]), np.float32)
        extm[:, x0 + 120:] = np.maximum(extm[:, x0 + 120:], cm[:, 120:])
        xb = x0 + EDGE + GAP          # ảnh sau bắt đầu ở đây; hoà từ ảnh nối sang ảnh sau trong 160px đầu
        tb = t
        mix = conn[:, EDGE + GAP + 40:EDGE + GAP + 40 + BL] * (1 - tb) + a[:, 40:40 + BL] * tb
        pano = np.concatenate([ext[:, :xb + 40], mix, a[:, 40 + BL:]], 1)
        cmb = cm[:, EDGE + GAP + 40:EDGE + GAP + 40 + BL] * (1 - tb[..., 0]) + am[:, 40:40 + BL] * tb[..., 0]
        wmask = np.concatenate([extm[:, :xb + 40], cmb, am[:, 40 + BL:]], 1)
        xs.append(xb); seams.append("nối vẽ")
    else:
        x0 = pano.shape[1] - OV
        t = np.linspace(0, 1, OV)[None, :, None]; t = t * t * (3 - 2 * t)
        pano = np.concatenate([pano[:, :x0], pano[:, x0:] * (1 - t) + a[:, :OV] * t, a[:, OV:]], 1)
        wmask = np.concatenate([wmask[:, :x0], wmask[:, x0:] * (1 - t[..., 0]) + am[:, :OV] * t[..., 0], am[:, OV:]], 1)
        xs.append(x0); seams.append("tạm hoà mép")
    print(f"{PANELS[i][0]}{' (lật)' if PANELS[i][2] else ''}: x {xs[-1]} rộng {a.shape[1]} tỉ lệ {s:.3f}  [{seams[-1]}]")
W_ALL = pano.shape[1]

BANK_C = 0.9      # chỗ bờ đá (ngang mặt đường) trong ảnh p9_song_c, đo trên ảnh
PE = path_end(Image.open(os.path.join(RAW, "p7b_duong_ra_song.png")).convert("RGB"))
i7 = 6; pier_end = round(xs[i7] + PE * ims[i7][0].shape[1]) - 30
pier_end += 460          # đi tiếp trên tảng đá sát hồ (đá có lá phong) rồi mới xuống nước
il = len(PANELS) - 1; bank_solid = round(xs[il] + BANK_C * ims[il][0].shape[1])   # bờ đá cuối ảnh p9_song_c
print("bến", pier_end, "bờ", bank_solid, "sông dài", bank_solid - pier_end)

os.makedirs(os.path.join(A, "bg4"), exist_ok=True)
for f in os.listdir(os.path.join(A, "bg4")):
    os.remove(os.path.join(A, "bg4", f))
img = Image.fromarray(pano.clip(0, 255).astype(np.uint8))
wal = (wmask.clip(0, 1) * 255).astype(np.uint8)
tiles, wtiles = [], []
for k, tx in enumerate(range(0, W_ALL, TILE)):
    tw = min(TILE, W_ALL - tx); nm = f"bg4/t{k:02d}.webp"
    img.crop((tx, 0, tx + tw, H)).save(os.path.join(A, nm), quality=82, method=6)
    tiles.append([nm, tx, tw])
    al = wal[:, tx:tx + tw]
    ys = np.nonzero(al.max(1) > 8)[0]
    if len(ys):
        y0 = int(ys.min()); wn = f"bg4/w{k:02d}.webp"
        rgba = np.dstack([np.asarray(img)[y0:, tx:tx + tw], al[y0:]])
        Image.fromarray(rgba, "RGBA").save(os.path.join(A, wn), quality=85, method=6)
        wtiles.append([wn, tx, tw, y0])
img.resize((W_ALL // 8, H // 8)).save(os.path.join(ROOT, "art", "bg4_preview.png"))

db_path = os.path.join(A, "sprites.js")
db = json.loads(open(db_path).read().split("=", 1)[1].strip().rstrip(";"))
# 1 bè duy nhất giữa sông, tỉ lệ như ảnh mẫu: bè rộng ~1.75 lần chiều cao Nam (217px) -> 380px; mặt bè thấp hơn mặt đường
RAFT_W, RAFT_DROP = 380, 73
k = RAFT_W / 1884       # art/raw/raft_moi_cut.png 1884x277, chỗ đặt chân y=70
rafts = [{"nm": "raft", "x": round((pier_end + bank_solid) / 2 - RAFT_W / 2), "w": RAFT_W, "h": round(277 * k, 1), "ay": round(70 * k, 1)}]
db["bg4"] = {"tiles": tiles, "water": wtiles, "w": W_ALL, "panels": [[p[0], x, im[0].shape[1]] for p, x, im in zip(PANELS, xs, ims)]}
# cầu gỗ (không có bụi đất): đầu cầu ở 46.6% ảnh p3, cuối cầu ở 80.5% ảnh p5 (đo trên nền)
_px = {p[0]: (x, im[0].shape[1]) for p, x, im in zip(PANELS, xs, ims)}
db["bg4"]["bridgeDrop"] = 18      # đi giữa mặt ván cầu
db["bg4"]["xfade"] = [[x, x + OV] for x, sm in zip(xs[1:], seams) if sm == "tạm hoà mép"]
db["bg4"]["bridge"] = [round(_px["p3_dau_cau"][0] + 0.466 * _px["p3_dau_cau"][1]), round(_px["p5_cuoi_cau"][0] + 0.805 * _px["p5_cuoi_cau"][1])]
db["river"] = {"waterTop": WATER_TOP, "raftDrop": RAFT_DROP, "pierEnd": pier_end, "rafts": rafts, "bank": {"x": bank_solid, "solid": bank_solid}, "end": W_ALL}
open(db_path, "w").write("window.SPRITES = " + json.dumps(db, indent=1) + ";\n")
print("nền", W_ALL, "x", H, "ô", len(tiles), "ô nước", len(wtiles))
# lớp che phía trước của cầu
import subprocess, sys
subprocess.run([sys.executable, os.path.join(ROOT, "tools", "build_front.py"), A], check=True)

# lá phong nổi trên hồ -> sprite riêng (lá trôi khi có người bơi tới); ô nước vừa dựng lại nên bỏ bản gốc cũ
import shutil, subprocess, sys
shutil.rmtree(os.path.join(ROOT, "art", "raw", "bg4_water_orig"), ignore_errors=True)
subprocess.run([sys.executable, os.path.join(ROOT, "tools", "build_leaves.py")], cwd=ROOT, check=True)
