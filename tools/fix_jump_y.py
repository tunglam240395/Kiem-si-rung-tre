"""Anim nhảy của Nam (sheet hero, anim jump): họa sĩ vẽ mỗi khung một độ cao, nên giữa không trung đầu tụt/nảy ~20px giữa 2 khung liền nhau
(khung đổi theo vận tốc -> người giật lên giật xuống). Nâng/hạ khung trong sprites.js (oy của khung đã đóng gói) cho đầu đi theo đường bay mượt:
khung bay 2-13 cùng độ cao đầu; khung 1 (duỗi lúc bật) không vọt cao rồi tụt; khung 14-15 (chuẩn bị đáp) giãn đều tới khung 16-17 chạm đất.
Chạy MỘT lần (cộng dồn). Sau đó dựng lại namwj (build_nam_wjump.py: khung cuối khớp jump 7).
  python fix_jump_y.py assets/sprites.js [...]"""
import json, sys
DY = {51: 19, 56: -17, 57: -22, 61: -15, 64: 13, 65: 6}   # chỉ số khung (jump 0 = 50): dịch dọc (px ô)
for p in sys.argv[1:]:
    t = open(p).read(); h, b = t.split("=", 1); d = json.loads(b.strip().rstrip(";"))
    for i, dy in DY.items(): d["hero"]["fr"][str(i)][5] += dy
    open(p, "w").write(h + "= " + json.dumps(d, indent=1) + ";\n")
