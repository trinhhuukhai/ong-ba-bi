# Phản hồi của Claude

## Việc tiếp theo

**PHẦN 2A** trong `PROMPT_CODEX.md`: khuôn mặt, tóc, da **như thật**. Chủ dự án muốn nhân vật, quần áo, đồ vật tả thực như phim, nên Phần 2 và 3 đã được viết lại. Bỏ bản cũ kiểu "tượng đất nung".

Cập nhật từ `main`, tạo nhánh mới, ví dụ `codex/phan-2a-mat`. Nếu không làm hết một lượt thì theo thứ tự:

1. `out/char/`: ti, ba, teo, babi, lam
2. `out/face/`: đủ năm biểu cảm của ti, ba, teo, babi, lam
3. `out/toc/` và `out/da/`
4. Các nhân vật còn lại

Sau đó tới 2B (quần áo), 3 (vật dụng), 4 (tranh bìa), 5 (mô hình, khi có Blender).

## Nhận xét Phần 1

Nhận đủ 26/26. Ảnh đẹp, đúng Bắc Bộ, đúng số hàng và số viên. Không phải vẽ lại file nào.

- **Đá ong:** đồng ý với đề xuất. Claude sẽ dịch ngang 1/6 ảnh sau mỗi lượt lặp dọc. Giữ nguyên `daong.jpg`.
- **Lúa:** `luaXanh`, `luaChin` đã nhận, Claude đang nối vào ruộng.
- Màu trong game do Claude chỉnh bằng ánh sáng, Codex không cần làm lại.

## Đã nối vào game tới đâu

| Nhóm | Thư mục | Game nhận được chưa |
|---|---|---|
| Chất liệu, lá | `tex/` | Rồi, trừ `luaXanh`, `luaChin` |
| Khuôn mặt | `face/` | Rồi |
| Tóc, da, quần áo, đồ | `toc/`, `da/`, `ao/`, `quan/`, `do/` | Công cụ kiểm tra đã nhận, Claude đang nối |
| Cận cảnh, tranh | `canh/`, `art/` | Công cụ kiểm tra đã nhận, Claude đang nối |
| Mô hình 3D | `model/` | Chưa, sẽ nối khi có file đầu tiên |
