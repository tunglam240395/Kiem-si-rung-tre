"""Cá sấu (bè cá sấu giữa sông): mỗi anim một sheet riêng (ô vừa khít anim đó -> nhẹ), cùng một quy ước điểm neo:
neo = (giữa thân theo chiều ngang, đáy móng/bụng) của khung chuẩn nằm thẳng (khung 0 mỗi anim), phóng cho cá sấu dài CROC_L px.
Khung trong anim giữ đúng vị trí trong ô gốc (họa sĩ vẽ tại chỗ). Sheet gốc nền xanh, hướng mặt sang TRÁI.
Tự tách khung (không dùng sheet_extract: sheet cá sấu xếp hàng sát nhau, xoá 'đường kẻ' theo mật độ nét tối sẽ cắt cụt móng):
chỉ xoá đường kẻ chạy gần trọn chiều ngang / dọc sheet.
  python build_croc.py [assets_dir ...]   (mặc định game/assets)
  KR_ONLY=krswim,krtread python build_croc.py ...  -> chỉ ghi các sheet đó (không ghi bè)"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "art", "raw", "ca_sau")
OUT = sys.argv[1:] or [os.path.join(ROOT, "game", "assets")]
CROC_L = 545.0     # dài mõm -> chóp đuôi trong game (đo trên ảnh mẫu: 2.5 lần chiều cao Nam)
# sheet game, ảnh gốc, cột, hàng, khung chuẩn (nằm thẳng, đủ dài) để đo cỡ + neo
# (krturn: vẽ lại k9b_xoay -> build_croc_tr.py, khớp đầu / cuối với krtread)
SRC = [("krtied", "k1_troi", 3, 6, 9), ("krfree", "k2_coi", 3, 8, 0), ("krleap", "k3_nhay", 3, 8, 0),
       ("krswim", "k4b_boi", 3, 8, 0), ("krbite", "k5b_dop", 3, 8, 0), ("krhurt", "k6b_dau", 3, 6, 0), ("krdeath", "k7_chet", 3, 6, 0),
       ("krtread", "k8b_boidung", 3, 8, 0),
       ("krbite2", "k5c_dop2", 3, 8, 0), ("krbite3", "k5e_dopmanh", 3, 8, 0), ("krdive", "k10_lan", 3, 8, 0)]   # (krbite cũ: k5_dop -> vẽ lại k5b_dop: đớp lúc đang bơi)   # (krswim cũ: k4_boi -> vẽ lại k4b_boi; krtread cũ k8_boidung giống đứng trên đất -> vẽ lại k8b_boidung)
ONLY = set(os.environ["KR_ONLY"].split(",")) if os.environ.get("KR_ONLY") else None
TOP = {"krtread", "krturn"}   # neo theo ĐỈNH LƯNG khung chuẩn, đặt cao hơn neo đúng bằng chiều cao khung chuẩn krswim -> lưng ngang mặt nước như krswim
# sheet xoay người: ô ảnh gốc 7:1 (không phải 3:1) -> hình bị ép dẹt theo chiều dọc; khung cuối (đã quay phải) vẽ dài hơn khung đầu.
# Kéo giãn lại cho đúng tỉ lệ dài/cao của ảnh chuẩn k0_chuan (3.88), dài bằng CROC_L ở cả khung đầu lẫn khung cuối; khung giữa: nội suy theo thứ tự khung.
TURN_AR = {"krturn": 3.88}
FADE = {"krleap": 34}
# CỠ THÂN ĐỒNG ĐỀU: ChatGPT vẽ mỗi sheet một tạng khác (cùng dài nhưng béo / gầy khác nhau) -> chỉ khớp chiều dài thì lúc chuyển sheet cá sấu phình / xẹp.
# Đo độ dày thân (đỉnh lưng -> bụng, bỏ chân: phân vị 25 các cột 30-62% thân) rồi phóng thêm g = sqrt(dày chuẩn / dày sheet)
# (trung bình nhân giữa khớp dài và khớp dày). Chuẩn: krswim. krfree khớp khung cuối krtied (cùng tư thế), krleap khớp khung cuối krfree.
# Trong nước phóng quanh mặt nước (DEPTH px trên neo) để mắt / lưng vẫn ngang mặt nước; trên bè phóng quanh neo (bụng chạm sàn).
# PER: phóng riêng từng khung: krleap (khung bay người vẽ thon dần -> nhỏ đi; sau khung LEAP_AIR giữ nguyên cỡ), krturn (khung quay vẽ gầy hơn).
DEPTH = 66
SIZE_REF = {"krfree": ("krtied", -1), "krleap": ("krfree", -1)}   # mặc định: krswim khung 0
PER = {"krleap", "krturn"}; LEAP_AIR = 12

def torso(al):   # độ dày thân (px ảnh) của khung, alpha bool
    xs = np.nonzero(al.any(0))[0]; x0, L = xs.min(), xs.max() - xs.min(); hs = []
    for x in range(x0 + int(L * .3), x0 + int(L * .62)):
        c = al[:, x]; ys = np.nonzero(c)[0]
        if not len(ys): continue
        t = b = ys[0]
        while b + 1 < len(c) and c[b + 1]: b += 1
        hs.append(b - t)
    return float(np.percentile(hs, 25))   # khung lặn chạm đáy ô (bị cắt thẳng): mờ dần phần đáy bấy nhiêu px gốc (dưới nước nên chỉ thấy mờ)

MAG_KEY = False   # sheet có khối HỒNG #FF00FF giữ chỗ (mép bè): xoá khối hồng + viền pha hồng / xanh quanh nó (giữ nét viền tối, da nâu của cá sấu)
def key(rgb):
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    spill = G - np.maximum(R, B)
    al = np.clip((90.0 - spill) / 55.0, 0, 1)
    if MAG_KEY:
        M = ((R > 150) & (B > 150) & (G < 120)).astype(np.uint8); D = cv2.dilate(M, np.ones((5, 5), np.uint8)) > 0
        al = np.where(D & (B > 0.75 * R) & (B > 80), 0, al)
    G2 = np.where(spill > 0, np.maximum(R, B) + spill * 0.15 * (al < 0.98), G)
    return np.dstack([R, G2, B]), al

def grid_lines(rgb, C, R):   # đường kẻ ô thật (xanh lá đậm, chạy trọn chiều ngang / dọc): sheet ChatGPT vẽ ô KHÔNG đều nhau
    ln = (rgb[..., 1] < 215) & (rgb[..., 0] < 60) & (rgb[..., 2] < 60)
    def cl(p, N, L):
        g = []
        for i in np.nonzero(p > 0.9)[0]:
            if g and i - g[-1][-1] <= 2: g[-1].append(int(i))
            else: g.append([int(i)])
        mids = [(q[0], q[-1]) for q in g if 3 < q[0] and q[-1] < L - 4]
        if len(mids) != N - 1: raise SystemExit(f"đường kẻ ô: tìm được {len(mids)}, cần {N - 1}")
        return [(0 if k == 0 else mids[k - 1][1] + 1, L if k == N - 1 else mids[k][0]) for k in range(N)]   # (đầu, cuối) từng hàng / cột
    return cl(ln.mean(0), C, rgb.shape[1]), cl(ln.mean(1), R, rgb.shape[0])

def thick(f, band=0.06, top=False):   # độ dày thân ở giữa khung (đỉnh lưng -> bụng, bỏ qua gai lẻ: trung vị các cột giữa); top: đỉnh lưng giữa khung
    a = f["im"][..., 3] > 128; w = a.shape[1]; th = []
    for x in range(int(w * (0.5 - band)), int(w * (0.5 + band))):
        ys = np.nonzero(a[:, x])[0]
        if len(ys): th.append(ys.min() if top else ys.max() - ys.min())
    return float(np.median(th))

def frames_of(raw, C, R, grid=False):
    rgb = np.asarray(Image.open(os.path.join(RAW, raw + ".jpg")).convert("RGB")).astype(np.float32)
    H, W = rgb.shape[:2]; col, al = key(rgb)
    if grid: return frames_grid(rgb, col, al, C, R)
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

def frames_grid(rgb, col, al, C, R):   # như frames_of nhưng theo đường kẻ ô thật; x, y tính từ góc ô thật; row: hàng
    cs, rs = grid_lines(rgb, C, R)
    ln = (rgb[..., 1] < 215) & (rgb[..., 0] < 60) & (rgb[..., 2] < 60)
    for y in np.nonzero(ln.mean(1) > 0.9)[0]: al[max(0, y - 1):y + 2] = 0
    for x in np.nonzero(ln.mean(0) > 0.9)[0]: al[:, max(0, x - 1):x + 2] = 0
    out = []
    for r, (y0c, y1c) in enumerate(rs):
        for c, (x0c, x1c) in enumerate(cs):
            a = al[y0c:y1c, x0c:x1c]; m = (a > 0.5).astype(np.uint8)
            n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), 8)
            ids = [i for i in range(1, n) if st[i][4] >= 150 and st[i][3] > 9]
            if not ids: raise SystemExit(f"thiếu khung {r},{c}")
            mm = cv2.dilate(np.isin(lab, ids).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
            a2 = np.where(mm, a, 0); ys, xs = np.nonzero(a2 > 0.02)
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            im = np.dstack([col[y0c:y1c, x0c:x1c][y0:y1, x0:x1], a2[y0:y1, x0:x1] * 255]).clip(0, 255).astype(np.uint8)
            out.append(dict(im=im, x=float(x0), y=float(y0), cb=y1c - y0c - y0, row=r, rh=y1c - y0c))
    return out

def row_fix(fr, nm):
    """hàng ô bị ép thấp (thường mấy hàng cuối) -> hình trong đó bị ép dẹt theo chiều dọc: hệ số kéo giãn lại từng hàng (sy).
    Bơi / bơi đứng: thân không đổi độ dày -> so độ dày thân giữa khung với hàng đầu. Xoay người (thân đổi dáng): theo chiều cao hàng."""
    rows = sorted({f["row"] for f in fr}); fix = {}
    if nm == "krturn":
        h0 = max(f["rh"] for f in fr)
        for r in rows: fix[r] = h0 / [f["rh"] for f in fr if f["row"] == r][0]
    else:
        t0 = np.median([thick(f) for f in fr if f["row"] == rows[0]]); md = float(np.median([f["rh"] for f in fr]))
        for r in rows: fix[r] = t0 / np.median([thick(f) for f in fr if f["row"] == r]) if [f["rh"] for f in fr if f["row"] == r][0] < md * 0.95 else 1.0   # chỉ hàng bị ép (thấp hơn hẳn): hàng thường thân mỏng / dày là do dáng vẽ
    for r in rows:
        if abs(fix[r] - 1) < 0.03: fix[r] = 1.0
    print(nm, "kéo giãn dọc từng hàng", {r: round(v, 3) for r, v in fix.items()})
    for f in fr: f["sy"] = fix[f["row"]]
    if nm != "krturn":   # hàng bị ép: hình đặt lệch trong ô (không theo đỉnh ô) -> đưa lưng giữa thân về đúng mức các hàng bình thường (vẫn giữ nhấp nhô giữa các khung trong hàng)
        rh = {f["row"]: f["rh"] for f in fr}; md = float(np.median(list(rh.values())))
        mt = {r: float(np.median([(f["y"] + thick(f, top=True)) * f["sy"] for f in fr if f["row"] == r])) for r in rows}
        ok = [r for r in rows if abs(rh[r] - md) / md < 0.05]; ref = float(np.median([mt[r] for r in ok]))
        for f in fr: f["dy"] = 0.0 if f["row"] in ok else ref - mt[f["row"]]
        print("   dời hàng bị ép", {r: round(ref - mt[r], 1) for r in rows if r not in ok})

GRID = {"krswim", "krtread", "krturn", "krbite", "krbite2", "krbite3", "krdive", "krhurt"}   # (krhurt cũ k6_dau chân chống như đứng trên đất -> vẽ lại k6b_dau)
NOFIX = {"krbite2", "krdive", "krbite3", "krhurt"}   # ô đều nhau (hoặc ô cao thấp theo dáng vẽ, krbite3): không kéo giãn từng hàng
# ô bị ép dẹt cả sheet (k5c ô 8:1, k5d ô 5:1 thay vì 3:1, 2:1): kéo giãn dọc cả sheet cho khung 0 (dáng bơi thẳng) đúng tỉ lệ dài / dày thân như krswim
ASPECT = {"krbite2", "krbite3"}
ALIGN = {}   # {sheet: (hàng chuẩn, hàng cần dời)}: hàng vẽ lệch cao trong ô -> đưa lưng giữa thân về mức hàng chuẩn
KEEP = {}   # (k5d cũ: chỉ dùng 16 khung đầu, bỏ đoạn lăn -> vẽ lại k5e_dopmanh, dùng đủ)   # chỉ dùng N khung đầu: k5d vồ mạnh xong (khung 15 đã bơi thẳng lại); bỏ đoạn lăn tử thần (khung 16-29, người dùng chê xấu)
BACK = {"krswim": 143, "krbite": 143, "krbite2": 143, "krbite3": 143, "krdive": 143, "krhurt": 143}   # đỉnh lưng khung chuẩn cao hơn neo bấy nhiêu px (krswim cũ k4_boi: 143, krbite: 146)   # sheet vẽ lại (ChatGPT): ô không đều -> theo đường kẻ thật
sheets = {}; TORSO = {}
for nm, raw, C, R, ref in SRC:
    if ONLY and nm not in ONLY and nm not in ("krswim", "krtied", "krfree"): continue
    fr = frames_of(raw, C, R, nm in GRID)[:KEEP.get(nm)]; f0 = fr[ref]
    if nm == "krswim": ASW = f0["im"].shape[1] / torso(f0["im"][..., 3] > 128)
    if nm in GRID and nm not in NOFIX: row_fix(fr, nm)
    if nm in ASPECT:
        a0 = f0["im"][..., 3] > 128; s0 = (f0["im"].shape[1] / torso(a0)) / ASW
        for f in fr: f["sy"] = f.get("sy", 1) * s0
        print(nm, "kéo giãn dọc cả sheet x%.3f" % s0)
    if nm in ALIGN:
        rr, rows = ALIGN[nm]; mt = lambda r: float(np.median([f["y"] + thick(f, top=True) for f in fr if f["row"] == r]))
        ref_t = float(np.median([mt(r) for r in rr])); dd = {r: ref_t - mt(r) for r in rows}
        for f in fr:
            if f["row"] in dd: f["dy"] = dd[f["row"]] * f.get("sy", 1)
        print("   dời hàng", {r: round(v, 1) for r, v in dd.items()})
    k = CROC_L / f0["im"].shape[1]
    ax, ay = f0["x"] + f0["im"].shape[1] / 2, f0["y"] + f0["im"].shape[0]    # neo trong toạ độ ô (gốc)
    if nm in BACK: ay = f0["y"] + BACK[nm] / k   # vẽ lại không chân chống: neo theo đỉnh lưng cho lưng / mắt ngang mặt nước như bản cũ
    geo = []   # (ảnh gốc, phóng x, phóng y, x, y góc trên-trái so với neo)
    if nm in TOP:
        fE = fr[-1] if nm in TURN_AR else f0; HS = sheets["krswim"][1]["h"]; n1 = max(1, len(fr) - 1)
        for i, f in enumerate(fr):
            u = i / n1 if nm in TURN_AR else 0
            L = lambda a, b: a + (b - a) * u
            w0, h0, wE, hE = f0["im"].shape[1], f0["im"].shape[0], fE["im"].shape[1], fE["im"].shape[0]
            kx = L(CROC_L / w0, CROC_L / wE)
            ky = kx * (CROC_L / TURN_AR[nm] / h0 / (CROC_L / w0) if nm in TURN_AR else 1)   # ô 7:1 -> kéo giãn dọc cho khung đầu đúng tỉ lệ ảnh chuẩn
            sy = f.get("sy", 1); axr, top = L(f0["x"] + w0 / 2, fE["x"] + wE / 2), L(f0["y"] * f0.get("sy", 1), fE["y"] * fE.get("sy", 1))
            geo.append((f["im"], kx, ky * sy, (f["x"] - axr) * kx, (f["y"] * sy + f.get("dy", 0) - top) * ky - HS))
    for f in (fr if nm not in TOP else ()):
        a = f["im"].copy()
        if nm in FADE and f["cb"] - a.shape[0] < 3:   # chạm đáy ô
            L = FADE[nm]; g = np.clip(np.arange(a.shape[0])[::-1] / L, 0, 1)
            a[..., 3] = (a[..., 3] * g[:, None]).astype(np.uint8)
        sy = f.get("sy", 1)
        geo.append((a, k, k * sy, (f["x"] - ax) * k, (f["y"] * sy + f.get("dy", 0) - ay) * k))
    # cỡ thân đồng đều (xem SIZE_REF): g từng khung, phóng MỘT lần từ ảnh gốc (không mất nét)
    T = [torso(a[..., 3] > 128) * syk for a, _, syk, _, _ in geo]
    if nm in ("krswim", "krtied"): g = [1.0] * len(geo)
    else:
        rn, ri = SIZE_REF.get(nm, ("krswim", 0)); g0 = np.sqrt(TORSO[rn][ri] / T[ref])
        if nm == "krleap":
            g = [g0 * max(1.0, np.sqrt(T[0] / T[min(i, LEAP_AIR)])) for i in range(len(geo))]
            for i in range(1, len(g)): g[i] = max(g[i], g[i - 1])
        elif nm in PER:
            raw_g = [np.sqrt(TORSO["krswim"][0] / t) for t in T]
            g = [float(np.mean(raw_g[max(0, i - 2):i + 3])) for i in range(len(geo))]
        else: g = [g0] * len(geo)
    TORSO[nm] = [t * gi for t, gi in zip(T, g)]
    ims = []
    for (a, sx, syk, px, py), gi in zip(geo, g):
        im = Image.fromarray(a).resize((round(a.shape[1] * sx * gi), round(a.shape[0] * syk * gi)), Image.LANCZOS)
        if nm == "krleap": cx, cy = px + a.shape[1] * sx / 2, py + a.shape[0] * syk / 2   # bay người: phóng quanh tâm khung (giữ quỹ đạo)
        elif nm in ("krtied", "krfree"): cx, cy = 0.0, 0.0
        else: cx, cy = 0.0, -DEPTH
        ims.append((im, cx + (px - cx) * gi, cy + (py - cy) * gi))
    print("   cỡ thân: dày", [round(t) for t in TORSO[nm][::4]], "g", [round(x, 3) for x in g[::4]])
    x0 = min(p[1] for p in ims); y0 = min(p[2] for p in ims)
    x1 = max(p[1] + p[0].width for p in ims); y1 = max(p[2] + p[0].height for p in ims)
    cw, ch = round(x1 - x0) + 4, round(y1 - y0) + 4; axp, ayp = -x0 + 2, -y0 + 2
    COLS = max(1, min(len(ims), 4000 // cw)); rows = -(-len(ims) // COLS)
    sh = Image.new("RGBA", (cw * COLS, ch * rows))
    for n, (im, fx, fy) in enumerate(ims): sh.alpha_composite(im, ((n % COLS) * cw + round(axp + fx), (n // COLS) * ch + round(ayp + fy)))
    hr = ims[ref][0].height if nm not in TOP and nm not in BACK else round(-ims[ref][2])   # (neo theo lưng: cao từ neo tới đỉnh lưng)   # cao khung chuẩn (đáy -> đỉnh gai lưng)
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
        if ONLY and nm not in ONLY: continue
        sh.save(os.path.join(A, nm + ".webp"), quality=92, method=6); db[nm] = meta
    if ONLY: open(p, "w").write(h + "= " + json.dumps(db, indent=1) + ";\n"); continue
    raft.save(os.path.join(A, "crocraft.webp"), quality=92, method=6)
    if "river" in db: RV_ = db["river"]; RAFT["lift"] = round((WATER_Y - DECK_Y) * kr - (RV_["waterTop"] + 10 - RV_["raftDrop"]), 1)   # mép lớp nước phủ = waterTop+10
    if "river" in db: db["river"]["rafts"] = [r for r in db["river"]["rafts"] if r["nm"] != "crocraft"] + [RAFT]   # (build_river.py ghi lại river thì chạy lại file này)
    open(p, "w").write(h + "= " + json.dumps(db, indent=1) + ";\n")
