"""Cá sấu (bè cá sấu giữa sông): mỗi anim một sheet riêng (ô vừa khít anim đó -> nhẹ), cùng một quy ước điểm neo:
neo = (giữa thân theo chiều ngang, đáy móng/bụng) của khung chuẩn nằm thẳng (khung 0 mỗi anim), phóng cho cá sấu dài CROC_L px.
Khung trong anim giữ đúng vị trí trong ô gốc (họa sĩ vẽ tại chỗ). Sheet gốc nền xanh, hướng mặt sang TRÁI.
Tự tách khung (không dùng sheet_extract: sheet cá sấu xếp hàng sát nhau, xoá 'đường kẻ' theo mật độ nét tối sẽ cắt cụt móng):
chỉ xoá đường kẻ chạy gần trọn chiều ngang / dọc sheet.
  python build_croc.py [assets_dir ...]   (mặc định game/assets)"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "art", "raw", "ca_sau")
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
CROC_L = 545.0     # dài mõm -> chóp đuôi trong game (đo trên ảnh mẫu: 2.5 lần chiều cao Nam)
# sheet game, ảnh gốc, cột, hàng, khung chuẩn (nằm thẳng, đủ dài) để đo cỡ + neo
SRC = [("krtied", "k1_troi", 3, 6, 9), ("krfree", "k2_coi", 3, 8, 0), ("krleap", "k3_nhay", 3, 8, 0),
       ("krswim", "k4_boi", 3, 8, 0), ("krbite", "k5_dop", 3, 8, 0), ("krhurt", "k6_dau", 3, 5, 0), ("krdeath", "k7_chet", 3, 6, 0)]
FADE = {"krleap": 34}   # khung lặn chạm đáy ô (bị cắt thẳng): mờ dần phần đáy bấy nhiêu px gốc (dưới nước nên chỉ thấy mờ)

def key(rgb):
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    spill = G - np.maximum(R, B)
    al = np.clip((90.0 - spill) / 55.0, 0, 1)
    G2 = np.where(spill > 0, np.maximum(R, B) + spill * 0.15 * (al < 0.98), G)
    return np.dstack([R, G2, B]), al

def frames_of(raw, C, R):
    rgb = np.asarray(Image.open(os.path.join(RAW, raw + ".jpg")).convert("RGB")).astype(np.float32)
    H, W = rgb.shape[:2]; col, al = key(rgb)
    lum = rgb.mean(2); dark = (al > 0.5) & (lum < 110)
    for k in range(1, C):   # đường kẻ dọc: cột tối gần trọn chiều cao
        c0 = round(k * W / C)
        for x in range(max(0, c0 - 8), min(W, c0 + 9)):
            if dark[:, x].mean() > 0.8: al[:, max(0, x - 1):x + 2] = 0
    for k in range(1, R):   # đường kẻ ngang: hàng tối gần trọn chiều ngang
        r0 = round(k * H / R)
        for y in range(max(0, r0 - 8), min(H, r0 + 9)):
            if dark[y].mean() > 0.8: al[max(0, y - 1):y + 2] = 0
    for e in (0, 1, 2, 3, -1, -2, -3, -4):
        if dark[:, e].mean() > 0.6: al[:, e] = 0
        if dark[e].mean() > 0.6: al[e] = 0
    m = (al > 0.5).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), 8)
    cells = {}
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 150 or h <= 9: continue          # vụn / bóng đổ mỏng dưới bụng
        cells.setdefault((int(cen[i][1] // (H / R)), int(cen[i][0] // (W / C))), []).append(i)
    out = []
    for r in range(R):
        for c in range(C):
            ids = cells.get((r, c))
            if not ids: raise SystemExit(f"{raw}: thiếu khung {r},{c}")
            mm = np.isin(lab, ids); mm = cv2.dilate(mm.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
            a2 = np.where(mm, al, 0); ys, xs = np.nonzero(a2 > 0.02)
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            im = np.dstack([col[y0:y1, x0:x1], a2[y0:y1, x0:x1] * 255]).clip(0, 255).astype(np.uint8)
            out.append(dict(im=im, x=x0 - c * W / C, y=y0 - r * H / R, cb=(r + 1) * H / R - y0))   # toạ độ trong ô; cb: đáy ô tính từ đỉnh khung
    return out

sheets = {}
for nm, raw, C, R, ref in SRC:
    fr = frames_of(raw, C, R); f0 = fr[ref]
    k = CROC_L / f0["im"].shape[1]
    ax, ay = f0["x"] + f0["im"].shape[1] / 2, f0["y"] + f0["im"].shape[0]    # neo trong toạ độ ô (gốc)
    ims = []
    for f in fr:
        a = f["im"].copy()
        if nm in FADE and f["cb"] - a.shape[0] < 3:   # chạm đáy ô
            L = FADE[nm]; g = np.clip(np.arange(a.shape[0])[::-1] / L, 0, 1)
            a[..., 3] = (a[..., 3] * g[:, None]).astype(np.uint8)
        im = Image.fromarray(a); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        ims.append((im, (f["x"] - ax) * k, (f["y"] - ay) * k))
    x0 = min(p[1] for p in ims); y0 = min(p[2] for p in ims)
    x1 = max(p[1] + p[0].width for p in ims); y1 = max(p[2] + p[0].height for p in ims)
    cw, ch = round(x1 - x0) + 4, round(y1 - y0) + 4; axp, ayp = -x0 + 2, -y0 + 2
    COLS = max(1, min(len(ims), 4000 // cw)); rows = -(-len(ims) // COLS)
    sh = Image.new("RGBA", (cw * COLS, ch * rows))
    for n, (im, fx, fy) in enumerate(ims): sh.alpha_composite(im, ((n % COLS) * cw + round(axp + fx), (n // COLS) * ch + round(ayp + fy)))
    hr = ims[ref][0].height   # cao khung chuẩn (đáy -> đỉnh gai lưng)
    sheets[nm] = (sh, {"cell": cw, "cellH": ch, "cols": COLS, "anchor": [round(axp, 1), round(ayp, 1)],
                       "anims": {"a": {"frames": list(range(len(ims))), "count": len(ims)}}, "h": hr, "k": round(k, 4)})
    print(nm, "x%.3f" % k, "ô", cw, ch, "sheet", sh.size, "khung", len(ims), "cao", hr)
# ---- bè cá sấu (ảnh tĩnh nền hồng #FF00FF): tách nền, khử viền hồng, dài RAFT_W px, lưu gấp đôi cho nét như bè gỗ
RAFT_W, RAFT_X, DECK_Y = 593.0, 19000, 268   # DECK_Y: giữa dải mặt sàn trong ảnh gốc (chỗ người đứng / bụng cá sấu)
WATER_Y = 432   # mặt nước cắt ngang giữa lớp gỗ tối dưới đáy (như ảnh mẫu) -> bè nổi cao hơn bè gỗ thường (lift)
a = np.asarray(Image.open(os.path.join(RAW, "r1_be.jpg")).convert("RGB")).astype(np.float32)
pk = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]                       # độ hồng
al = np.clip((120.0 - pk) / 60.0, 0, 1)
bg = np.array([255.0, 0, 255.0]); c = (a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], 0.05)   # khử màu nền lem ở mép
m = al > 0.5; n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
big = 1 + int(np.argmax(st[1:, 4])); keep = cv2.dilate((lab == big).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
al = np.where(keep, al, 0); ys, xs = np.nonzero(al > 0.02); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
rim = Image.fromarray(np.dstack([c, al * 255])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8))
kr = RAFT_W / rim.width; raft = rim.resize((round(RAFT_W * 2), round(rim.height * kr * 2)), Image.LANCZOS)
RAFT = {"nm": "crocraft", "x": RAFT_X, "w": RAFT_W, "h": round(rim.height * kr, 1), "ay": float(round((DECK_Y - y0) * kr, 1)), "croc": 1}
print("bè", RAFT, raft.size)
for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); db = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items():
        sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); db[nm] = meta
    raft.save(os.path.join(A, "crocraft.webp"), quality=92, method=6)
    if "river" in db: RV_ = db["river"]; RAFT["lift"] = round((WATER_Y - DECK_Y) * kr - (RV_["waterTop"] + 10 - RV_["raftDrop"]), 1)   # mép lớp nước phủ = waterTop+10
    if "river" in db: db["river"]["rafts"] = [r for r in db["river"]["rafts"] if r["nm"] != "crocraft"] + [RAFT]   # (build_river.py ghi lại river thì chạy lại file này)
    open(p, "w").write(h + "= " + json.dumps(db, indent=1) + ";\n")
