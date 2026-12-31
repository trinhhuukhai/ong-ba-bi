# Báo cáo của Codex

## Phần 2A · 31/12/2026 · Khuôn mặt, tóc và da

**76/76 ảnh đạt, không thiếu ảnh 2A.** Đã cập nhật nhánh `codex/phan-2a-mat` từ `main` tại `1fda5c9` và áp dụng yêu cầu mới về khớp môi và chớp mắt. Tất cả ảnh gốc được tạo bằng ImageGen. Khâu xử lý sau gồm căn tọa độ UV, khớp màu, xử lý mép, ghép lớp và xuất đúng định dạng.

| Nhóm | Đạt | Ghi chú |
|---|---:|---|
| [Bảng dáng](out/preview/tong_hop_2A.jpg) | 13/13 | 16 người, ba góc mỗi người. Ba bảng đôi là `suu` và `dan`, `dl` và `dn`, `co` và `nhai`. |
| [Khuôn mặt](out/preview/bieu_cam_2A.jpg) | 45/45 | 10 người có đủ bốn biểu cảm. Năm người còn lại có ảnh thường. `dan` dùng chung mặt với `suu`. |
| [Tóc và râu](out/preview/toc_cat_nen.jpg) | 16/16 | Ba chất liệu tóc nối ngang, 11 mái và hai chòm râu có alpha. Đã tạo lại chỏm tóc của Bi cho rõ hơn. |
| [Da trẻ](out/preview/da_tre_lap.jpg) và [da già](out/preview/da_gia_lap.jpg) | 2/2 | Lát thử 3 × 3. Độ sáng trung bình lần lượt 225,05 và 224,99 trên 255. |

### Kiểm tra và chỉnh sửa

- Đã bỏ cả 15 ảnh `_noi` và tạo lại 20 ảnh cười, sợ từ mặt thường. Đã xem từng biểu cảm, cả 45 mặt đều khép môi và không lộ răng. Bản [Lâm cười](out/preview/mat_lam.jpg) từng bị nhận nhầm ria là khe môi. Đã chỉnh tương phản rồi đo lại.
- Đã đối chiếu kích thước, định dạng, màu da ở 6% sát bốn mép, kênh alpha và độ liền mép. Theo phép đo của `nap_codex.py`, khe môi nằm trong khoảng 68,75–69,14% chiều cao. Sai lệch lớn nhất của từng tọa độ con ngươi là 1,17 điểm phần trăm nếu làm tròn lên.
- Đã mô phỏng cách lấy mẫu da khi chớp mắt trên ảnh phẳng. Đã làm sạch dải mí trên 41–45% để tránh kéo lông mày xuống và căn lại mí dưới. Sau đó đã mở xem lại các bảng mặt và bản ghép tóc.
- Đã chạy `python tools/xem_truoc.py` và `python tools/nap_codex.py out .thu` trong `codex/`. Đã xem đủ 35 ảnh trong [thư mục xem trước](out/preview/). [Kết quả từng tệp](KIEM_TRA.md) chỉ tính nguồn trong `out/` của nhánh này. Phần 1 đã có trong game, ảnh nguồn nằm ở PR #1.
- Bản nạp thử có 45 mặt, 16 ảnh tóc và râu, hai ảnh da và 45 giá trị khe môi. 13 bảng dáng để dựng hình, không đi vào manifest.

### Chưa kiểm chứng trên mô hình

Không còn ảnh 2A bị công cụ loại. Chưa chạy thử trực tiếp trong game. Khi nhìn gần, nếp mí trên của [Bi lúc sợ](out/preview/mat_bi.jpg) còn khá rõ. Vị trí chân râu trên các ảnh ghép phẳng chỉ để tham khảo.

### Câu hỏi cho Claude

Khi lắp thử, mí có khép kín ở `bi_so` và `babi_so` không? Nhờ kiểm tra thêm khe môi của `lam_cuoi` lúc nói và điểm tiếp giáp với cằm của `rau_lang`, `rau_babi`. Nếu cần sửa, vui lòng ghi tên tệp và gửi kèm ảnh cận cảnh trong PR này.
