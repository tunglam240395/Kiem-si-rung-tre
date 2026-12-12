"""3 ninja ở cảnh bè cá sấu (A dao xăm rồng, B sẹo ngực, C búi tóc): kéo bè (lặp), cắt dây / tháo rọ mõm, lặn biến mất.
Mỗi anim một sheet (anim 'a'). Phóng theo chiều cao đầu (đỉnh mũ trùm, không tính búi -> đáy khăn che mặt) = 62px như 'wninja'.
Neo = (giữa đầu theo chiều ngang, ngực = đỉnh mũ + CHEST lần chiều cao đầu) của khung 0 -> trong game đặt neo ở mặt nước.
Khung giữ đúng vị trí trong ô gốc. Sheet kéo bè: ghi điểm dây ra khỏi mép phải ô từng khung ('rope', toạ độ game so với neo)
và cắt một đoạn dây thẳng trong ảnh (cnrope.webp) để nối dây tới cọc bè.
  python build_cninja.py [assets_dir ...]   (mặc định game/assets)"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "art", "raw", "ca_sau")
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
HEAD = 62.0
CHEST = 1.5   # mặt nước ngang ngực (dưới cơ ngực) như ảnh mẫu: đỉnh mũ + 1.5 lần chiều cao đầu
# sheet game, ảnh gốc, cột, hàng, cao đầu gốc (đo tay, chỉnh theo bề ngang mũ trùm cho 3 sheet mỗi ninja bằng nhau), đỉnh mũ cách đỉnh khung 0 (búi tóc C), số khung dùng (None = hết)
SRC = [("cnAkeo", "na_keo", 6, 4, 75, 0, None), ("cnAcut", "na_catday", 6, 4, 66, 0, None), ("cnAlan", "na_lan", 6, 3, 80, 0, 7),
       ("cnBkeo", "nb_keo", 6, 4, 72, 0, None), ("cnBcut", "nb_thaomom", 6, 4, 67, 0, None), ("cnBlan", "nb_lan", 6, 3, 67, 0, 7),
       ("cnCkeo", "nc_keo", 6, 4, 65, 15, None), ("cnCcut", "nc_catday", 6, 4, 58, 15, None), ("cnClan", "nc_lan", 6, 3, 68, 15, None)]
# A3, B3 vẽ sai (nhảy lên thay vì lặn cắm đầu): tạm chỉ dùng 7 khung đầu (đứng nước -> hít -> cúi), phần lặn do code dìm xuống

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
    for e in (0, 1, 2, 3, -1, -2, -3, -4):
        if dark[:, e].mean() > 0.6: al[:, e] = 0
        if dark[e].mean() > 0.6: al[e] = 0
    for k in range(1, C):   # mép ô dọc: xoá đường kẻ (nếu có) + cắt dây kéo sang ô bên
        c0 = round(k * W / C)
        for x in range(max(0, c0 - 8), min(W, c0 + 9)):
            if dark[:, x].mean() > 0.8: al[:, max(0, x - 1):x + 2] = 0
        al[:, c0 - 2:c0 + 2] = 0
    for k in range(1, R):
        r0 = round(k * H / R)
        for y in range(max(0, r0 - 8), min(H, r0 + 9)):
            if dark[y].mean() > 0.8: al[max(0, y - 1):y + 2] = 0
        al[r0 - 2:r0 + 2] = 0
    m = (al > 0.5).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), 8)
    cells = {}
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 150 or h <= 9: continue
        cells.setdefault((int(cen[i][1] // (H / R)), int(cen[i][0] // (W / C))), []).append(i)
    out = []
    for r in range(R):
        for c in range(C):
            ids = cells.get((r, c))
            if not ids: raise SystemExit(f"{raw}: thiếu khung {r},{c}")
            big = max(ids, key=lambda i: st[i, 4]); cx0, cx1 = c * W / C + 4, (c + 1) * W / C - 4
            # mảnh rời chạm mép ô (rọ mõm bay qua 2 ô) là của khung kề bên -> bỏ
            ids = [i for i in ids if i == big or (st[i, 0] > cx0 and st[i, 0] + st[i, 2] < cx1)]
            mm = np.isin(lab, ids); mm = cv2.dilate(mm.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
            a2 = np.where(mm, al, 0); ys, xs = np.nonzero(a2 > 0.02)
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            im = np.dstack([col[y0:y1, x0:x1], a2[y0:y1, x0:x1] * 255]).clip(0, 255).astype(np.uint8)
            out.append(dict(im=im, x=x0 - c * W / C, y=y0 - r * H / R, cr=(c + 1) * W / C - x0))
    return out

def head_cx(im, top, hh):   # giữa khăn che mặt: hàng cằm (dưới đuôi khăn) -> tâm dải tối
    a = im[..., 3] > 128; lum = im[..., :3].astype(float).mean(2)
    xs = []
    for y in range(int(top + 0.8 * hh), int(top + 0.95 * hh)):
        d = np.nonzero(a[y] & (lum[y] < 70))[0]
        if len(d): xs.append((d.min() + d.max()) / 2)
    return float(np.median(xs))

sheets = {}; rope_tile = None
for nm, raw, C, R, hh, top, use in SRC:
    fr = frames_of(raw, C, R)[:use]; f0 = fr[0]; k = HEAD / hh
    ax = f0["x"] + head_cx(f0["im"], top, hh); ay = f0["y"] + top + CHEST * hh
    ims = []; rope = []
    for f in fr:
        im = Image.fromarray(f["im"]); w0 = im.width
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        ims.append((im, (f["x"] - ax) * k, (f["y"] - ay) * k))
        if nm.endswith("keo"):   # dây ra mép phải ô: cột phải cùng của khung
            a = f["im"][..., 3] > 128; xr = w0 - 1
            while not a[:, xr].any(): xr -= 1
            ys = np.nonzero(a[:, xr - 2])[0]; yc = ys.mean()
            rope.append([round((f["x"] + xr - ax) * k, 1), round((f["y"] + yc - ay) * k, 1)])
            if rope_tile is None and nm == "cnAkeo":   # đoạn dây thẳng sát mép phải khung 0
                th = int(ys.max() - ys.min() + 1); y0 = int(ys.min()) - 2
                rope_tile = Image.fromarray(f["im"][y0:y0 + th + 4, xr - 70:xr - 2]).copy(); rope_k = k
    x0 = min(p[1] for p in ims); y0 = min(p[2] for p in ims)
    x1 = max(p[1] + p[0].width for p in ims); y1 = max(p[2] + p[0].height for p in ims)
    cw, ch = round(x1 - x0) + 4, round(y1 - y0) + 4; axp, ayp = -x0 + 2, -y0 + 2
    COLS = max(1, min(len(ims), 4000 // cw)); rows = -(-len(ims) // COLS)
    sh = Image.new("RGBA", (cw * COLS, ch * rows))
    for n, (im, fx, fy) in enumerate(ims): sh.alpha_composite(im, ((n % COLS) * cw + round(axp + fx), (n // COLS) * ch + round(ayp + fy)))
    meta = {"cell": cw, "cellH": ch, "cols": COLS, "anchor": [round(axp, 1), round(ayp, 1)],
            "anims": {"a": {"frames": list(range(len(ims))), "count": len(ims)}}, "k": round(k, 4)}
    if rope: meta["rope"] = rope
    sheets[nm] = (sh, meta)
    print(nm, "x%.3f" % k, "ô", cw, ch, "sheet", sh.size, "khung", len(ims))
rt = rope_tile.resize((round(rope_tile.width * rope_k * 2), round(rope_tile.height * rope_k * 2)), Image.LANCZOS)   # lưu gấp đôi
print("dây", rt.size)
for A in OUT:
    p = os.path.join(A, "sprites.js"); t = open(p).read(); h, b = t.split("=", 1); db = json.loads(b.strip().rstrip(";"))
    for nm, (sh, meta) in sheets.items():
        sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); db[nm] = meta
    rt.save(os.path.join(A, "cnrope.webp"), quality=92, method=6)
    db["cnrope"] = {"w": rt.width / 2, "h": rt.height / 2}
    open(p, "w").write(h + "= " + json.dumps(db, indent=1) + ";\n")
