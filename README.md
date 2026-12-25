# Kiếm Sĩ Rừng Tre · V104

Chơi tại: https://tunglam240395.github.io/Kiem-si-rung-tre/

Mở thư mục KSRT-V104 trong Claude Code. Đọc CLAUDE.md và ANIMATION.md trước khi sửa.

**Full** chứa game chạy được, mã nguồn, dữ liệu ảnh HD và mobile, phông chữ, công cụ và tư liệu chuyển động. **Claude** là bản nhỏ để đọc và đề xuất bản vá. Bản nhỏ thiếu public/packs và hai tệp play.js đã dựng. Nếu có cả hai ZIP, chỉ cần giải nén Full. Đừng giải nén đè lên thư mục đã sửa.

## Chơi trên máy tính

Từ thư mục chứa README.md, dùng Python 3.9 trở lên.

    python -m http.server 8765 --bind 127.0.0.1 --directory public

Mở http://127.0.0.1:8765/ trong trình duyệt. Dừng bằng Ctrl+C. Mở thẳng index.html bằng file:// có thể làm trình duyệt chặn tải ảnh. Máy chủ này chỉ phục vụ trên máy đang chạy lệnh.

| Đường dẫn | Mục đích |
|---|---|
| / | Menu và chọn chất lượng tự động |
| /?hd | Bản HD |
| /?lite | Bản điện thoại |
| /?bikhonglo | Vào trận Bi khổng lồ |
| /?xemdohai | Xem Bi dùng hai chân trước đè kiếm Nam |
| /?xemdohai&cham | Xem chậm, chạm để dừng hoặc tiếp tục |
| /?fps | Hiện số lượt vẽ mỗi giây khi chơi |
| /?nen=2d | Vẽ nền bằng lệnh 2D thay cho WebGL, để so sánh |

## Chỉnh sửa và kiểm tra

Chỉnh trong src rồi chạy lệnh dưới đây để tạo lại index.html và hai tệp play.js. Tải lại trang sau khi dựng.

    python -X utf8 tools/build.py

Gói đầy đủ chứa 252 tệp nhị phân trong public/packs. Các ảnh trùng nhau giữa hai cấu hình được dùng chung. Mỗi cấu hình có 338 mục ảnh. Kiểm tra mã băm gói, vùng dữ liệu và định dạng ảnh bằng lệnh sau.

    python tools/assets.py verify

Ví dụ tách sprite đè kiếm. Bỏ phần --only roof94 để lấy toàn bộ ảnh của cấu hình đó.

    python tools/assets.py extract hd --only roof94
    python tools/assets.py extract mobile --only roof94

Chỉnh các tệp trong artwork/hd/assets và artwork/mobile/assets theo đúng kích thước ảnh gốc từng cấu hình. Lệnh extract giữ tệp đã có. Một số tên PNG trên mobile chứa dữ liệu WebP nên công cụ xuất theo định dạng thực. Lệnh repack chỉ thay ảnh đã tách, giữ nguyên ảnh khác và tạo gói mới khi nội dung thay đổi. Công cụ không tự chỉnh kích thước, tọa độ khung hay điểm neo.

    python tools/assets.py repack hd --only roof94
    python tools/assets.py repack mobile --only roof94
    python tools/assets.py verify
    python -X utf8 tools/build.py

## Nền nhiều lớp

Cảnh ngoài trời gồm nhiều hình xếp theo độ xa, từ trời, núi, rừng tới mặt đường và cây sát máy quay. Hình nằm trong assets/bg14. Tốc độ trôi, chỗ đứng và thứ tự của từng hình ở S.bg14 trong src/sprites.js, phần vẽ ở mục "Nền nhiều lớp 14" trong src/game.js. Các lớp sau lưng nhân vật nằm trên canvas riêng dưới canvas game và do WebGL vẽ. Máy không có GPU hoặc GPU quá chậm thì tự chuyển sang lệnh 2D.

## Nối động tác của Nam

Khi Nam đổi động tác, game chen vài hình có sẵn vào giữa và giữ thân Nam đi liền một mạch. S.noi15 là bảng hình chen giữa, S.moc15 là điểm thân của từng hình, cách dùng ghi ở mục "nối động tác của Nam" trong src/game.js. Động tác mới chưa có trong S.moc15 vẫn chạy, chỉ là chưa được nối.

## Kiểm tra chuyển động

Chỉ bộ kiểm thử cần Node.js và npm. Dùng Node.js 20 trở lên, cài thư viện một lần trong thư mục dự án rồi chạy thử trên bản đầy đủ.

    npm install
    npm test

Bộ thử kiểm tra bộ phát hiện lỗi, cảnh Bi đè kiếm và một số tương tác khi chiến đấu. Xem thêm ANIMATION.md để rà soát hình, tỉ lệ và nhịp trên thiết bị thật.

## Phạm vi bàn giao

Đây là bản di chuyển dự án V104. Mã trò chơi và dữ liệu ảnh trong game được giữ nguyên. Trình tải dùng đường dẫn public/packs chung. Không kèm tài khoản, lịch sử Git, video tạm, bản dựng cũ hoặc toàn bộ bản vẽ nháp. Thư mục art có các sheet PNG gần nhất của cảnh Bi đè kiếm, bản xem nhanh và dữ liệu bố trí. Ảnh đang chạy trong game có thể tách bằng công cụ nêu trên.
