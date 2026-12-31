# Báo cáo của Codex

## Phần 2D · Nét mặt · 01/01/2027

**19/19 đạt**, không thiếu hoặc bị loại. Đã chạy `python tools/nap_codex.py out .thu` và xem đủ sáu hàng trong `out/preview/mat_*.jpg`. Mỗi hàng theo thứ tự thường, cười, sợ, buồn.

- `ban`, `dl`, `dn`, `co`, `nhai` có thêm ba biểu cảm mỗi người. Dùng ImageGen sửa từ đúng PNG thường đã giao trong phần 2A. Giữ lại nền da và mũi của bản gốc, chỉ ghép thay đổi quanh mắt, mày, môi và má. Hai trẻ cười gượng, buồn lặng. Không đưa lại năm bản thường vào lô này.
- `khach` có đủ bốn ảnh. Đã tạo khuôn mặt thường trước, rồi dùng chính ảnh đó cho ba bản sửa. Đã căn lại cao độ của mũi và khe môi.
- PNG RGB 1024×1024. Đã kiểm tra bốn dải mép 61 px khớp màu da tương ứng. Theo phép đo của công cụ nhận hàng, độ lệch lớn nhất theo từng trục của tâm mắt khoảng 1,15 điểm phần trăm, khe môi 0,25 điểm phần trăm. Môi khép ở tất cả ảnh, không thấy răng.
- `python tools/xem_2d.py` đọc ảnh thường có sẵn trong game. Có thể truyền đường dẫn tới thư mục PNG mặt phần 2A làm đối số để đối chiếu bản gốc như khi giao.

Chưa thử trên đầu 3D. Ở bản sợ, mắt mở khá lớn. Chi tiết da ngay trên nếp gấp di động và chân râu sát miệng có thay đổi nhỏ. Nhờ Claude thử chớp mắt khi sợ và chuyển từ thường sang cười ở `khach`, `dl`.
