# Kiếm Sĩ Rừng Tre

## Mỗi lần làm hoạt ảnh

- Xem hình gốc và hình cuối của đoạn trước, hình đầu của đoạn sau. Đo chiều cao đầu, thân, tóc, chân trụ, vị trí vũ khí và điểm chạm trên cùng tỉ lệ với idle. Vẽ nguyên nhân vật từng khung. Không ghép đầu, kéo méo hay nhân đôi hình để đủ số. Giữ ít nhất số khung đã có và nhắm từ 30 dáng cho một động tác đầy đủ.
- Trong yêu cầu vẽ, mô tả tiến trình theo hàng và hướng chuyển động từng mốc. Ghi rõ chân nào chịu lực, lúc nhấc chân, khi nào trọng tâm được đổi hướng, lúc nào nhả vũ khí. Đầu, vai, tay và vật tiếp xúc phải tiếp tục đúng hướng giữa hai hàng và giữa hai sheet. Không tự trở về tư thế đầu hàng. Bi có tổng cộng bốn chân. Kiếm của Nam phải liên tục.
- Gợi ý câu cho từng đoạn ép kiếm bằng tiếng Anh

  Continue from the previous drawing into the next with a new, visible change in every cell. Keep the load-bearing hind paw registered at the same coordinates until weight transfers. Keep the claws on the same blade until release. Lower muzzle, shoulders and paws in one continuous arc. No upward head snap, no pose resets at row or sheet boundaries. End close to the supplied next pose. Do not add holds or duplicate poses.

## Kiểm tra trước khi gửi

1. Xem cả chuỗi trong game ở tốc độ thường và chậm, cả hai phía. Kèm tối thiểu đoạn vào và ra, gồm thời điểm đổi sheet, dính đòn, chạm sàn và hồi phục. Đánh dấu chân trụ và điểm chạm trên nền cố định.
2. Dùng tools/continuity.cjs với dữ liệu ảnh đã render. Đo thời gian thực của từng dáng trong logic game ở 30, 60 và 120 Hz, kiểm tra giữ hình, hình trùng, nhảy cóc, lệch chân và đổi hướng đầu. Hai lần hiển thị trên màn hình 60 Hz cho một dáng 30 fps là bình thường. Kiểm tra thêm trường hợp thiếu hình do máy chậm.
3. Lệch do tọa độ thì sửa mốc neo của nguyên hình. Cần lùi thì vẽ bước lùi trước khi chân trụ đặt xuống. Sai nhịp thì sửa thời gian hoặc thứ tự và chuyển phần thời gian dư sang trạng thái sau. Dáng bị sai, thiếu trung gian, lệch khớp hoặc sai tỉ lệ thì vẽ lại, ráp thử và đo lại. Không bỏ qua lỗi hay tự nới chuẩn để vượt kiểm tra.
4. Bi đè kiếm dùng node tools/render.cjs sau khi dựng game, từ thư mục gốc của dự án. Với động tác khác, tạo bài kiểm tra cùng kiểu như tools/roof.body, đặt mốc cho từng pha và chạy cả bài cũ có liên quan. Xem lại đầu ra. Chỉ cập nhật trang riêng khi chủ game yêu cầu. Gửi đường dẫn xem hoạt ảnh và ghi rõ giới hạn kiểm tra trên điện thoại.

## Kiểm tra kích thước và vị trí khi đổi hoạt ảnh

Áp dụng cho mọi nhân vật, mọi động tác mới và mọi lần sửa động tác cũ. Coi đoạn chuyển giữa hai hoạt ảnh là một phần của cùng động tác.

- Khi yêu cầu vẽ, đưa cả dáng trước, dáng sau và ảnh chuẩn cùng tỉ lệ vào tham chiếu. Giữ cố định kích thước giải phẫu của đầu, vai, thân, tay chân và vũ khí. Giữ nguyên phối cảnh, đường sàn và chân chịu lực. Không ép chiều cao khung bao bằng nhau khi nhân vật cúi, nằm hoặc vươn người.
- Dựng lại với đúng nhịp, vị trí thế giới và tỉ lệ của game. Xem từng hình từ trước điểm nối đến khi động tác tiếp theo đã ổn định. Kiểm tra riêng từng người cả lúc tách khỏi hình ghép, đổi sang hoạt ảnh di chuyển, đứng dậy và trở về idle. Giữ nền cố định. Tránh lấy kích cỡ ảnh chụp đã cắt làm thước đo.
- Với từng nhân vật, dùng tools/seam.cjs đo riêng vùng có hình, chiều rộng và cao, tâm, mép sàn, vị trí chân trụ. Xem thêm đầu, vai, hông, tay và hướng vũ khí trên hình. Kiểm tra cả hai hướng và nhiều tốc độ làm mới. Chọn giới hạn theo động tác và tỉ lệ gốc trước khi thử. Diện tích chỉ là dấu hiệu sàng lọc, không thay thế kiểm tra giải phẫu. Đổi hướng bất thường, trượt chân, thay đổi độ lớn hay vận tốc đột ngột đều cần xem lại.
- Không dừng bài thử ở khung cuối của một sheet. Chạy qua cả nhánh điều khiển trong game lẫn xem lại. Đo trước và sau khi sửa ở cùng mốc. Tự sửa lỗi và chạy lại trước khi gửi. Giữ đủ số dáng, vẽ lại khi sai hình thể. Chỉ đổi đơn vị hiển thị đồng đều cho cả nhân vật khi đăng ký sheet, không nắn từng phần cho khớp.
