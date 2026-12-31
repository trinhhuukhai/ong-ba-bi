# Báo cáo của Codex

## Phần 2C · 01/01/2027

Đã giao 10 bầu trời 2048×1024 và 8 mẫu ánh sáng 1536×864, JPEG 92. ImageGen tạo mới phần trời và chỉnh từng ảnh gốc tương ứng trong `ref/anhsang/`. Đã xử lý vùng nối ngang, làm dịu thiên đỉnh và căn vùng sáng quanh giữa ảnh. Đã sửa lại chỗ chuyển sáng ở mây giông.

- Chạy `python tools/xem_2c.py` rồi `python tools/nap_codex.py out .thu`. **Đạt 18/18**, không có file 2C bị loại hoặc thiếu. Các phần khác thuộc nhánh riêng.
- Đã xem 10 cặp trời ghép ngang, 8 cặp game trên và mẫu dưới, cùng bảng tổng hợp. Không thấy đường cắt đứng rõ. Vị trí các mốc chính và góc máy khớp để so màu. Chi tiết nhỏ như lá, bề mặt và tóc được tái tạo nên lấy mẫu theo vùng, tránh trừ từng điểm ảnh.
- Chưa thử trong Three.js. Đề nghị kiểm tra cực trên của trời trưa và dải vàng sát chân trời giông khi xoay camera. Tám ảnh mẫu chỉ dùng đối chiếu ánh sáng. Khi nạp trời, giữ các mục từ phần trước trong manifest.

### So sánh ánh sáng hiện tại trong game với cảnh thực

| Ảnh | Nhận xét 1 | Nhận xét 2 | Nhận xét 3 |
|---|---|---|---|
| binhminh | Sắc hổ phách lên quá cao, thiếu chuyển từ hồng vàng sang xanh nhạt | Sương xa phẳng, cần tăng dần theo khoảng cách | Bóng dài gần máy đen gắt, thiếu ánh xanh từ trời hắt xuống |
| sang | Ánh vàng mật ong phủ cả vùng khuất nắng | Cỏ xỉn đều, thiếu đốm nắng qua tán | Tán xa và mái nhà gần có độ tương phản quá giống nhau |
| trua | Cỏ ít chênh sáng, ngọn cỏ bị ám vàng | Bóng dưới hiên quá mềm và phẳng | Ao xám đục, thiếu phản chiếu xanh và vệt sáng nhỏ trên gợn nước |
| chieu | Lớp vàng phủ tiền cảnh làm nhạt màu vôi | Lá chuối trong bóng vẫn vàng, thiếu sắc lạnh | Mái ngói thiếu viền sáng của nắng xiên |
| hoanghon | Vùng trắng quanh mặt trời gắt và quá rõ biên | Bầu trời gần như chỉ có cam, thiếu sắc tím trên cao | Ruộng bị nhuộm cam cả mảng, cần giữ lá xanh thẫm để nổi bông vàng |
| dem | Nền trời sáng đục và xanh quá đậm quanh sao | Tường gạch gần máy còn đỏ, thiếu viền lạnh ở cạnh trên | Cửa nhà thiếu một quầng sáng đèn dầu nhỏ và ấm |
| trongnha | Góc tường xa nguồn đèn còn sáng đều | Nền gạch đỏ đồng đều, thiếu vệt phản sáng gần đèn | Thiếu bóng tiếp xúc và bóng dài ở chân giường và chân người |
| matnguoi | Mặt trong bóng tối phẳng, thiếu ánh phản xạ từ sân | Tóc thiếu viền sáng từ phía sau | Áo trắng và khăn bị ám vàng, khó thấy chuyển sắc theo thớ vải |
