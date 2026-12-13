"""Nam: xoay người giữa không trung khi đang nhảy mà đổi hướng (namjturn, ảnh gốc nam_jturn 4x3).
Khung đầu khớp khung 9 anim jump (sheet hero, mặt phải); khung cuối khớp khung đó LẬT GƯƠNG (mặt trái).
Cỡ theo cỡ ĐẦU từng khung, vị trí theo đỉnh đầu (như build_nam_wjump.py, dùng chung hàm build).
  python build_nam_jturn.py [assets_dir ...]"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import build_nam_wjump as B
JK = 9   # khung jump gần đỉnh, co gối (prompt J1: frame 10)
B.save({"namjturn": B.build("namjturn", "nam_jturn", 4, 3, ("hero", "jump", JK), ("hero", "jump", JK), 0, True)})
