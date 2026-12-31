# Báo cáo của Codex

## Phần 5 · Đợt 1 · Con vật · 01/01/2027

**Đạt kỹ thuật 4/4** theo `python tools/kiem_glb.py out`. 26 mục còn thiếu thuộc hai đợt sau. Đã chạy cả `python tools/nap_codex.py out .thu`, công cụ này chỉ đếm các ảnh đặt hàng, không đếm GLB và sáu ảnh chất liệu phụ `out/tex/vat_*.jpg`.

| GLB | Tam giác | Chiều cao | Dung lượng |
|---|---:|---|---:|
| trau | 10.836 | Vai 1,45 m, tới đầu sừng 1,60 m | 763 KiB |
| cho | 5.000 | Vai khoảng 0,45 m, tới tai 0,63 m | 780 KiB |
| ga | 2.730 | 0,42 m | 682 KiB |
| ga_trong | 2.870 | 0,55 m | 582 KiB |

Dựng bằng Blender 5.3.1, sáu bề mặt do ImageGen tạo mới. Mỗi GLB dùng một ảnh màu nhúng 1024×1024, đã nhân AO cục bộ theo từng phần chuyển động để tránh bóng đứng yên trên thân khi xoay chân. Đã kiểm riêng các ảnh nhúng.

Đã xem ba góc và dáng bước ±25° của từng con trong `out/preview/model_*.jpg`. Đã sửa phần nhô ở vai và đùi trâu, chỉnh tai và đuôi chó, hướng lông cánh và dáng đuôi gà, giảm số mặt của gà trống. Không thấy khe xuyên qua khớp ở góc thử. Khi nhìn sát còn thấy ranh giới giữa các khối cứng, nhất là vai chó và đùi trâu. Đuôi gà trống vẫn có thể thấy cạnh ở góc nghiêng. Chưa kiểm tra chuyển động trong Three.js.

- Trâu và chó có `than`, `dau`, `duoi`, `chan_1` đến `chan_4` theo thứ tự trước trái, trước phải, sau trái, sau phải của con vật. Thử xoay chân quanh X.
- Với hai con gà, dáng bước thử trong Blender trước khi nhập chân vào thân. GLB chỉ có `than` và `dau` theo yêu cầu. Không có clip hoạt hình nhúng.
- Dựng lại từ thư mục codex bằng `blender --background --factory-startup --python-exit-code 1 --python tools/con_vat.py -- trau cho ga ga_trong`.
- Nhờ Claude thử độ sát đất và các khớp khi đổi hướng, đặc biệt ở chân sau trâu.
