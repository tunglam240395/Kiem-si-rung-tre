"""Nam: nhảy xuống nước rồi bơi đi (namwf, ảnh gốc nam_wfall 4x3 kẻ ô). Khung đầu khớp khung 15 anim jump (sheet hero), khung cuối khớp khung 0 anim swim (sheet swim).
Toạ độ sheet theo NEO SHEET SWIM (game vẽ namwf đúng chỗ sheet bơi lúc nổi, z = -swim.depth). Lúc chân chạm mặt nước (z = -waterTop) neo hero
cao hơn neo swim lúc nổi (depth - waterTop) px -> dyA. Cỡ / vị trí đầu như build_nam_wjump.py; vị trí đầu đi nhanh lúc đầu, chậm dần (nước hãm).
  python build_nam_wfall.py [assets_dir ...]"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import build_nam_wjump as W
DY = W.db["swim"]["depth"] - W.db["river"]["waterTop"]
if __name__ == "__main__":
    W.save({"namwf": W.build("namwf", "nam_wfall", 4, 3, ("hero", "jump", 15), ("swim", "swim", 0), DY, ease=True)})
