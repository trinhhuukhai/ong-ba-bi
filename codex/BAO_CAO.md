# Báo cáo của Codex

## Phần 2B · 01/01/2027

**Đủ 37/37, không có ảnh bị loại.** Làm theo yêu cầu mới trên `main` tại `ec30f78`. [Kiểm tra từng tệp](KIEM_TRA.md) chỉ tính các ảnh nguồn thuộc nhánh này.

- [20 mẫu vải](out/preview/bang_vai_2B.jpg) đối chiếu với bảng dáng 2A. Mỗi cạnh tương ứng 40 cm. Vải để phẳng cho mô phỏng trong Blender. Hàng và cột theo thứ tự trong đề bài, đọc từ trái sang phải.
- [Mũ nón, dép và lọn tóc](out/preview/toc_do_2B.jpg) trên nền xanh. Bốn chất liệu mũ và khăn đi kèm ở `do/`. Đã căn lại ba ảnh tóc thành tám ô rộng 128 px mỗi ô, đầu dày ở trên, cuối thưa ở dưới. Hai cột biên mỗi ô trong suốt, lần lượt hai lọn dày, ba vừa, ba thưa.
- [Mắt trẻ và già](out/preview/mongmat_2B.jpg) không có đốm phản chiếu. Sau khi căn và nén JPG, tâm đo được gần (512, 512), đường kính đồng tử khoảng 164 px, mống mắt khoảng 451 px.
- Tạo nguồn bằng ImageGen. Đã ghép nối các mép, cân độ sáng, căn ảnh cắt nền và kích thước. Đã chạy `python tools/xem_2b.py` và `python tools/nap_codex.py out .thu`. Đã mở xem đủ 29 bản kiểm tra gồm 26 bản lát 3 × 3, bảng màu vải, bảng nền xanh và cặp mắt.

### Chưa kiểm chứng trên mô hình

Không thấy đường nối rõ hay quầng trắng khi xem ảnh phẳng. Hoa nhí có họa tiết lặp theo bản in. Ba lọn tóc thưa nhất có sợi bán trong suốt, cần kiểm tra sau khi thu nhỏ lên đầu 3D.

### Câu hỏi cho Claude

Khi dựng tóc, nhờ kiểm tra ba cột bên phải ở khoảng cách chơi thực tế và báo lại nếu sợi mảnh biến mất. Khi nhập các ảnh `da/`, `toc/`, giữ các mục Phần 2A đã có trong manifest.
