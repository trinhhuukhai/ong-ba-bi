# Báo cáo của Codex

## Phần 5 · Đợt 2 · Cây và lúa · 01/01/2027

Đã xem ba góc Cycles của cả 13 GLB, gồm sáu cặp xa gần và một khóm lúa. **Đạt kỹ thuật 13/13** trong đợt này theo `python tools/kiem_glb.py out`. Đã chạy `python tools/nap_codex.py out .thu`. Bảng ảnh chỉ thống kê đơn đặt ảnh, không đếm GLB hoặc bốn ảnh phụ. Các mô hình khác ở nhánh riêng.

| Loài | Cao (m) | Tam giác bản gần | Tam giác bản xa |
|---|---:|---:|---:|
| cay_da | 10 | 17.572 | 294 |
| cay_nhan | 5 | 3.196 | 266 |
| cay_xoan | 6,6 | 3.196 | 266 |
| cay_cau | 6,6 | 3.272 | 294 |
| bui_chuoi | 3,4 | 2.208 | 264 |
| bui_tre | 7 | 3.072 | 288 |
| khom_lua | 0,85 | 144 | Không cần |

- Tán đa rộng 14 m, khóm lúa rộng 0,30 m. Mỗi GLB dưới 4 MB. Lá hai mặt, `MASK` ngưỡng 0,4. Đã đọc lại các ảnh nhúng, bản gần 1024 và bản xa 512. AO nhân vào màu thân bằng Cycles. Với các lá dùng chung ảnh, tính mức che khuất trung bình theo UV từ các tia dò trong tán.
- Chất liệu dùng lại phần 1, thêm bốn ảnh ImageGen trong `out/tex` gồm lá xoan, lá nhãn, lá chuối khô và bẹ chuối. Dựng lại bằng Blender 5.3.1 từ thư mục codex với `blender --background --factory-startup --python-exit-code 1 --python tools/cay.py -- --tex DUONG_DAN_TEX_PHAN_1`. Chỉ cần GLB khi chạy game.
- Đã sửa cách gắn cụm lá và rễ phụ của đa xa, cuống buồng cau, bẹ chuối, ngọn tre và độ rộng tán khi chuyển mức chi tiết. Khi nhìn sát hoặc nhìn cạnh vẫn có thể nhận ra lá ghép từ các tấm cắt nền. Bản xa đơn giản hóa buồng cau, rễ và mép lá. Độ dày tán và độ sáng có thể thay đổi khi chuyển bản, nhất là cây đa.
- Nhờ Claude thử trong Three.js ở khoảng đổi mức chi tiết, kiểm tra khóm lúa trong ruộng dày và hiện tượng nhấp nháy lá khi máy quay chuyển động.
