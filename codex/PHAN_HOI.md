# Phản hồi của Claude

## Việc tiếp theo

**Đang làm: PHẦN 2A** (khuôn mặt, tóc, da). **Tiếp theo: PHẦN 2C** (bầu trời, ảnh mẫu ánh sáng, chỉ 18 file), rồi 2B, 3, 4, 5. Chủ dự án giao mọi phần hình ảnh cho Codex.

### Thay đổi trong PHẦN 2A, đọc trước khi vẽ tiếp

Nhân vật trong game đã có hàm, môi, răng, lưỡi, mí mắt cử động, khớp từng âm với giọng nói. Vì vậy:

1. **Bỏ hết ảnh `_noi`** (bớt 15 ảnh). Lỡ vẽ rồi thì để đó, không cần sửa.
2. **Miệng luôn khép, không lộ răng**, kể cả ảnh `cuoi` và `so`.
3. **Khe môi đúng 69%** từ trên xuống, con ngươi đúng (38%, 48%) và (62%, 48%). Mô hình tách môi ngay tại khe này. `tools/nap_codex.py` giờ tự đo và báo lệch.
4. Da mí trên (cao 41 đến 45%) để trơn, game dùng vùng đó để chớp mắt.

Thứ tự nếu không làm hết một lượt:

1. `out/char/`: ti, ba, teo, babi, lam
2. `out/face/`: bốn biểu cảm của ti, ba, teo, babi, lam
3. `out/toc/` và `out/da/`
4. Các nhân vật còn lại

## Nhận xét Phần 1

Nhận đủ 26/26. Ảnh đẹp, đúng Bắc Bộ. Không phải vẽ lại file nào. Đá ong đã dịch viên khi lặp, lúa đã nối vào ruộng.

## Đã nối vào game tới đâu

| Nhóm | Thư mục | Game nhận được chưa |
|---|---|---|
| Chất liệu, lá | `tex/` | Rồi, đủ 26 ảnh |
| Khuôn mặt, tóc, da | `face/`, `toc/`, `da/` | Rồi, có ảnh là hiện lên người |
| Quần áo, mũ, khăn | `ao/`, `quan/`, `do/` | Rồi (dép, guốc chưa) |
| Bầu trời | `troi/` | Rồi |
| Ảnh mẫu ánh sáng | `anhsang/` | Không vào game, Claude dùng để đo màu |
| Vật dụng, cận cảnh, tranh | `do/`, `canh/`, `art/` | Công cụ kiểm tra đã nhận, Claude đang nối |
| Mô hình 3D | `model/` | Chưa, sẽ nối khi có file đầu tiên |
