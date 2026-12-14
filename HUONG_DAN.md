# Kiếm Sĩ Rừng Tre: cấu trúc mã nguồn

Game 2D đi cảnh chạy trên trình duyệt bằng HTML5 Canvas và JavaScript thuần (không dùng framework, không có bước build).
Samurai Nam đi qua rừng, cầu gỗ, rồi tới sông (bơi, bám bè, ninja nước, cá sấu), sau đó vào đại sảnh đánh boss Chú và con chó Bi.

## Chạy thử
Phải chạy qua web server. Mở thẳng file index.html (file://) thì trình duyệt chặn đọc điểm ảnh của canvas.
    python3 -m http.server 8000      # rồi mở http://localhost:8000
Thêm `?debug` vào URL thì có `window.DBG` để điều khiển trong console (DBG.P = Nam, DBG.go(x) = dịch tới toạ độ x, DBG.ts = tốc độ thời gian,
DBG.spawn / DBG.kill / DBG.enemies, DBG.camFix = ghim camera...). Ở màn hình tiêu đề, phím 1-9 chọn màn (3 = sông).

## Tệp chính
- `index.html`: trang, khung game 16:9, nút cảm ứng (điện thoại nằm ngang thì phủ kín màn hình).
  `window.GV` cùng tham số `?v=` của sprites.js và game.js là số phiên bản để phá cache: đổi số này mỗi khi cập nhật.
- `game.js`: toàn bộ game, chia theo các mục `/* ==== ... */`:
  sprites (vẽ sprite, bảng fps từng anim) · audio (âm thanh tổng hợp bằng WebAudio, không dùng file) · background · game state ·
  effects · combat · update (Nam, bơi, bám bè, kẻ địch, cá sấu, boss...) · render · loop & input · boot (tải ảnh theo đợt).
- `assets/sprites.js`: `window.SPRITES` chứa dữ liệu mọi sheet.
  - Sheet lưới: `cell`, `cellH`, `cols`, `anchor`, `anims{tên:{frames,count}}`, ảnh `<tên>.webp`.
  - Sheet đã xếp gọn: thêm `fr{chỉ số: [x,y,w,h,ox,oy]}`, `ph` (chiều cao 1 trang), ảnh `<tên>.a0.webp`, `.a1.webp`, ...
    Trang của một khung = y // ph; ox, oy = vị trí khung trong ô gốc.
  - `namScale[sheet][anim][khung]`: hệ số phóng / thu khi vẽ Nam (quanh điểm neo), dùng để giữ cỡ đầu Nam bằng nhau giữa các anim.
  - `river`: dữ liệu màn sông (bè, bến, mặt nước). `hall`: đại sảnh.
- `assets/*.webp, *.png`: ảnh sprite, nền, hiệu ứng.

## Thư mục khác
- `tools/`: script Python dựng sheet từ ảnh gốc (tách ô, xoá nền xanh, căn neo, đóng gói trang).
  Cần Python 3 với numpy, opencv-python, Pillow. Ví dụ `build_nam_wjump.py` / `build_nam_wfall.py`: anim chuyển tiếp của Nam;
  `nam_head.py` / `check_nam_heads.py`: đo cỡ đầu Nam; `pack_sheets.py`: đóng gói trang.
- `art/raw/`: ảnh gốc (nền xanh) do hoạ sĩ vẽ.
- `noi_anim/`: prompt vẽ anim (prompts.md) và ảnh tham chiếu đi kèm.

## Quy ước đã dùng
- Nam: sheet `hero` (đứng / chạy / nhảy / chém, neo ở chân), `swim` (bơi, neo ở cằm, chìm thêm DIP_C=170px khi đổi sheet),
  `cling` (bám bè), `glide` (lượn), cùng các sheet chuyển tiếp (`namwj`, `namwj2`: bật khỏi nước; `namwf`: rơi xuống nước rồi bơi;
  `namjturn`: xoay giữa không trung; `namgo` / `namstop`: đứng bơi ↔ bơi).
- Đổi dáng giữa hai hình dùng `xfade()` (hình dưới luôn đậm, không nhìn xuyên).
- Sheet của sông / sảnh được tải ngầm sau khi vào game (RIVER_LATE, HALL_ONLY trong mục boot).
