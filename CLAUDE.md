# Bàn giao Kiếm Sĩ Rừng Tre V104

Dự án game 2D dùng Canvas và JavaScript. Trao đổi với chủ game bằng tiếng Việt. Đọc README.md và ANIMATION.md. Giữ dự án riêng tư. Chỉ xuất bản hay gửi ra ngoài khi chủ game yêu cầu rõ ràng.

## Bắt đầu

- Kiểm tra public/packs. Nếu thiếu, đây là gói nhỏ. Có thể đọc mã, dựng JavaScript và chuẩn bị bản vá. Cần gói Full để chơi và xác nhận hình ảnh. Không báo đã chạy thử khi chưa có dữ liệu.
- Dùng README.md để chạy game cục bộ. Giữ bản gốc để so sánh. Chỉ thay đổi phần được yêu cầu.
- Sửa src/game.js cho logic, trạng thái, va chạm và vẽ. Dữ liệu sprite ở src/sprites.js và các phần bổ sung trực tiếp trong src/game.js. Tìm cả hai nơi theo tên hoạt ảnh.
- tools/build.py thay phần tải ảnh và phần khởi động bằng src/lite-loader.js và src/levels.js, lấy giao diện từ src/index-base.html. Tránh sửa trực tiếp public/mobile/play.js và public/high/play.js vì khi dựng sẽ ghi đè. Kiểm tra cả hai bản nếu thay đoạn mã mà script dựng tìm theo chuỗi.
- src/map.json là bản mobile, src/hd.json là bản HD. Mỗi mục gồm chiều rộng và cao logic, nhóm tải, vị trí byte, số byte, mã gói. Dùng tools/assets.py theo README.md. Giữ đúng hệ tọa độ, màu và chất lượng. Không nén lại hàng loạt.

## Mốc gần nhất

V104 xử lý đoạn Bi khổng lồ đè kiếm bằng hai chân trước, Nam ngã và Bi bước tiếp. Tìm roof94, roofStep103, roofDraw103, drawFall và movePose66 trong src/game.js. Xem art/preview.jpg và art/roof104.json. Các sheet art/start.png, press.png, landing.png là tư liệu, game chạy bằng atlas trong packs.

## Tiêu chí bàn giao tiếp

- Vẽ từng khung nguyên nhân vật. Đo theo idle và cả hai động tác liền kề. Giữ nhận diện, vóc dáng, tóc, kiếm, số chân, chân trụ và vị trí tiếp xúc. Giữ ít nhất số khung cũ và từ 30 dáng cho một động tác đầy đủ. Không ghép đầu, kéo méo hay lặp hình để đủ số.
- Xem cả đoạn vào và ra, đặc biệt lúc đổi từ hình ghép sang hai nhân vật tách riêng. Kiểm tra vị trí thế giới, kích thước từng người, hướng chuyển động, nhịp giữ hình và điểm tiếp đất ở cả hai hướng. Xem lại cả tốc độ chậm lẫn bình thường.
- Chạy kiểm thử phù hợp và kiểm tra trong game. Kèm bản xem anim sau mỗi thay đổi hình ảnh. Nêu rõ thiết bị, dữ liệu thực đã đo và điều chưa kiểm tra. Trình duyệt mô phỏng không chứng minh hiệu năng trên iPhone thật.
