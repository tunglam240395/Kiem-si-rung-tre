"""Cá sấu ngoi lên cắn nát bè gỗ: 2 sheet chạy cùng nhịp (cùng 24 khung).
  krsmash  (k11b_canbe, 6x5 = 30 khung; k11_canbe cũ 6x4 tụt xuống đáy rồi mới bơi -> giật): cá sấu thẳng đứng, neo = mặt nước (45% chiều cao ô, theo prompt) giữa ô.
           Cắn xong ĐỔ người nằm ngang nổi: từ khung TOP0 dời / phóng dần sang phép đặt khớp khung cuối với khung 0 krtread (như build_croc_tr) -> nối thẳng sang bơi đứng.
  raftbreak (r2_benat, 6x4): bè gỗ thường vỡ, neo = điểm vẽ bè trong game (giữa bè, mặt sàn: raft.ay), khung 0 khớp đúng bè trong game.
Cỡ cá sấu: trung bình nhân giữa khớp dài (khung 9 duỗi thẳng = CROC_L) và khớp dày thân (= dày thân krswim) như build_croc.py.
  python build_smash.py [assets_dir ...]"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, "build_croc.py")).read()
exec(_src[_src.index("ROOT ="):_src.index("GRID = {")].replace("OUT = sys.argv[1:]", "_OUT = sys.argv[1:]"))   # dùng chung key / frames_grid / torso của build_croc
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
WATER = 0.45       # mặt nước trong ô K11b (theo prompt)
RAWK, KC, KR_ = "k11b_canbe", 6, 5
TOP0 = 20          # khung bắt đầu đổ người (trước đó: đặt theo ô như cũ)
SWIM_T = 112.0     # dày thân krswim trong game (build_croc: TORSO krswim khung 0)
REF = 9            # khung duỗi thẳng nhất (đo dài)
FADE_B = 40        # khung chạm đáy ô (đuôi bị cắt thẳng, dưới nước): mờ dần phần đáy bấy nhiêu px gốc

def wid(al):   # dày thân dọc: độ rộng dải liền từ mép lưng (phải) ở 45-70% chiều cao, phân vị 25 (bỏ tay)
    ys = np.nonzero(al.any(1))[0]; y0, L = ys.min(), ys.max() - ys.min(); ws = []
    for y in range(y0 + int(L * .45), y0 + int(L * .7)):
        r = al[y]; xs = np.nonzero(r)[0]
        if not len(xs): continue
        b = t = xs[-1]
        while t - 1 >= 0 and r[t - 1]: t -= 1
        ws.append(b - t)
    return float(np.percentile(ws, 25))

def sheet(ims, pad=2):   # ims: (PIL ảnh, x, y góc trên-trái so với neo)
    x0 = min(p[1] for p in ims); y0 = min(p[2] for p in ims); x1 = max(p[1] + p[0].width for p in ims); y1 = max(p[2] + p[0].height for p in ims)
    cw, ch = round(x1 - x0) + 2 * pad, round(y1 - y0) + 2 * pad; ax, ay = -x0 + pad, -y0 + pad
    C = max(1, min(len(ims), 4000 // cw)); R = -(-len(ims) // C); sh = Image.new("RGBA", (cw * C, ch * R))
    for n, (im, fx, fy) in enumerate(ims): sh.alpha_composite(im, ((n % C) * cw + round(ax + fx), (n // C) * ch + round(ay + fy)))
    return sh, {"cell": cw, "cellH": ch, "cols": C, "anchor": [round(ax, 1), round(ay, 1)], "anims": {"a": {"frames": list(range(len(ims))), "count": len(ims)}}}

# ---- K11
fr = frames_grid(*(lambda rgb: (rgb, *key(rgb)))(np.asarray(Image.open(os.path.join(RAW, RAWK + ".jpg")).convert("RGB")).astype(np.float32)), KC, KR_)
cs, _ = grid_lines(np.asarray(Image.open(os.path.join(RAW, RAWK + ".jpg")).convert("RGB")).astype(np.float32), KC, KR_)
CW = float(np.median([b - a for a, b in cs]))
kl = CROC_L / fr[REF]["im"].shape[0]; kt = SWIM_T / float(np.median([wid(f["im"][..., 3] > 128) for f in fr[:TOP0]])); k = float(np.sqrt(kl * kt))
print("krsmash: khớp dài x%.3f, khớp dày x%.3f -> x%.3f" % (kl, kt, k))
_db = json.loads(open(os.path.join(OUT[0], "sprites.js")).read().split("=", 1)[1].strip().rstrip(";")); _m = _db["krtread"]
_x, _y, _w, _h, _ox, _oy = _m["fr"][str(_m["anims"]["a"]["frames"][0])]
lB, tB, wB = _ox - _m["anchor"][0], _oy - _m["anchor"][1] + DEPTH, _w   # khung 0 krtread so với mặt nước (game vẽ krtread neo dưới mặt nước DEPTH px)
fb = fr[-1]; sB = wB / fb["im"].shape[1]; n = len(fr)
print("krsmash: khung cuối khớp krtread x%.3f (phép đặt theo ô x%.3f)" % (sB, k))
ims = []
for i, f in enumerate(fr):
    a = f["im"].copy()
    if f["cb"] - a.shape[0] < 3:
        g = np.clip(np.arange(a.shape[0])[::-1] / FADE_B, 0, 1); a[..., 3] = (a[..., 3] * g[:, None]).astype(np.uint8)
    u = float(np.clip((i - TOP0) / (n - 1 - TOP0), 0, 1)); u = u * u * (3 - 2 * u); s = k + (sB - k) * u
    xa, ya = (f["x"] - CW / 2) * k, (f["y"] - WATER * f["rh"]) * k
    xb, yb = (f["x"] - fb["x"]) * sB + lB, (f["y"] - fb["y"]) * sB + tB
    im = Image.fromarray(a).resize((round(a.shape[1] * s), round(a.shape[0] * s)), Image.LANCZOS)
    ims.append((im, xa + (xb - xa) * u, ya + (yb - ya) * u))
sheets = {"krsmash": sheet(ims)}
sheets["krsmash"][1]["k"] = round(k, 4)
# ---- R2: không có đường kẻ ô -> chia đều; giữ cả mảnh vụn nhỏ (dăm gỗ)
rgb = np.asarray(Image.open(os.path.join(RAW, "r2_benat.jpg")).convert("RGB")).astype(np.float32); col, al = key(rgb)
H, W = al.shape; C, R = 6, 4; fr2 = []
for r in range(R):
    for c in range(C):
        y0c, y1c, x0c, x1c = round(r * H / R), round((r + 1) * H / R), round(c * W / C), round((c + 1) * W / C)
        a = al[y0c:y1c, x0c:x1c].copy(); a[:2] = 0; a[-2:] = 0; a[:, :2] = 0; a[:, -2:] = 0   # mép ô
        m = (a > 0.5).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
        ids = [i for i in range(1, n) if st[i][4] >= 6]
        mm = cv2.dilate(np.isin(lab, ids).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        a = np.where(mm, a, 0); ys, xs = np.nonzero(a > 0.02)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        fr2.append(dict(im=np.dstack([col[y0c:y1c, x0c:x1c][y0:y1, x0:x1], a[y0:y1, x0:x1] * 255]).clip(0, 255).astype(np.uint8), x=float(x0), y=float(y0)))
p = os.path.join(OUT[0], "sprites.js"); db = json.loads(open(p).read().split("=", 1)[1].strip().rstrip(";"))
RF = next(q for q in db["river"]["rafts"] if q["nm"] == "raft")
f0 = fr2[0]; kr = RF["w"] / f0["im"].shape[1]; sy = RF["h"] / (f0["im"].shape[0] * kr)
print("raftbreak: x%.3f (dài bè %s), cao khung 0 / cao bè trong game %.3f" % (kr, RF["w"], 1 / sy))
ax, ay = f0["x"] + f0["im"].shape[1] / 2, f0["y"] + RF["ay"] / kr   # neo: giữa bè, mặt sàn (như game vẽ bè: dịch lên r.ay)
# khung cuối họa sĩ vẽ mảnh nổi thấp quá (lớp nước game che hết): nâng dần từ khung SETTLE[0] tới khung cuối cho giữa dải mảnh nổi nằm đúng mặt nước game
# (mặt nước: dưới mặt sàn bè waterTop + 10 - raftDrop px) -> nửa trên mảnh gỗ nhô khỏi nước như khúc gỗ nổi
SETTLE = (17, 23); RVd = db["river"]; wl = ay + (RVd["waterTop"] + 10 - RVd["raftDrop"]) / kr
fl = fr2[-1]; rows = np.nonzero(fl["im"][..., 3] > 128)[0]; dB = fl["y"] + float(np.median(rows)) - wl
for i, f in enumerate(fr2): f["y"] -= dB * float(np.clip((i - SETTLE[0]) / (SETTLE[1] - SETTLE[0]), 0, 1))
print("raftbreak: nâng mảnh nổi khung cuối %.1f px gốc" % dB)
ims = [(Image.fromarray(f["im"]).resize((max(1, round(f["im"].shape[1] * kr)), max(1, round(f["im"].shape[0] * kr))), Image.LANCZOS), (f["x"] - ax) * kr, (f["y"] - ay) * kr) for f in fr2]
sheets["raftbreak"] = sheet(ims)
_sh, _meta = sheets["raftbreak"]; _c, _r = divmod(len(ims) - 1, _meta["cols"])[::-1]
_a = np.asarray(_sh.crop((_c * _meta["cell"], _r * _meta["cellH"], (_c + 1) * _meta["cell"], (_r + 1) * _meta["cellH"])))[..., 3]
_n, _lab, _st, _ = cv2.connectedComponentsWithStats(cv2.dilate((_a > 20).astype(np.uint8), np.ones((3, 3), np.uint8)), 8)
_meta["bits"] = [[int(q[0]), int(q[1]), int(q[2]), int(q[3])] for q in _st[1:] if q[4] >= 12]   # [x, y, w, h] trong ô khung cuối: từng mảnh gỗ / dăm
print("raftbreak: tách", len(_meta["bits"]), "mảnh")
for nm, (sh, meta) in sheets.items(): print(nm, "ô", meta["cell"], meta["cellH"], "sheet", sh.size, "neo", meta["anchor"])
for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); db = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items(): sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); db[nm] = meta
    open(p, "w").write(h + "= " + json.dumps(db, indent=1) + ";\n")
