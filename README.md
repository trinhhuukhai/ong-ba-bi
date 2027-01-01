# Ông Ba Bị

Game PC góc nhìn thứ nhất, lấy chuyện dọa trẻ con "ông ba bị chín quai mười hai con mắt". Bảy ngày ở một làng quê Bắc Bộ, tháng Tám năm 1989. Có lồng tiếng, khớp khẩu hình, nhiều đoạn kết.

> ⚠️ `KICH_BAN.md` và `game/js/lines.js` tiết lộ toàn bộ cốt truyện. Muốn bị bất ngờ thì chơi trước.

## Chơi

**Windows:** chạy `BaBi.exe` (dựng bằng `sh tools/exe/dung.sh dist`, cần Go). File chưa ký số nên Windows có thể hỏi: bấm **More info → Run anyway**.

**Trình duyệt, có mạng (cả điện thoại):** bật GitHub Pages cho kho này (Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save), đợi một hai phút rồi mở `https://trinhhuukhai.github.io/ong-ba-bi/`. Mỗi lần đẩy lên `main`, trang tự cập nhật. Điện thoại có nút bấm trên màn hình và tự dùng bộ ảnh nhẹ `game/nhe/`.

**Trình duyệt máy tính, không cần mạng:** `python3 tools/mot_tep.py BaBi_Web.html` (cần Node) ra một tệp duy nhất, bấm đúp là chơi.

**Khi sửa mã:** chạy một máy chủ web nhỏ, không mở thẳng `index.html` được:

```bash
python3 -m http.server 8000 --directory game
```

Rồi mở `http://localhost:8000` bằng Chrome hoặc Edge. Nên đeo tai nghe.

| Phím | Việc |
|---|---|
| W A S D | Đi |
| Shift | Chạy |
| Ctrl hoặc C | Ngồi |
| E | Nhặt, mở, nói chuyện |
| Chuột phải hoặc V | Che ngọn đèn |
| Khoảng trắng hoặc Enter | Qua câu thoại |
| Esc | Tạm dừng, chỉnh âm thanh và đồ hoạ |

Máy yếu thì vào Cài đặt, hạ mức đồ hoạ.

## Thư mục

| Thư mục | Nội dung |
|---|---|
| `game/` | Game: Three.js, không cần bước build |
| `game/nguoi/`, `game/vat/` | Người và con vật đã dựng xong |
| `game/assets/` | Ảnh vẽ ngoài đã qua kiểm tra. Thiếu ảnh nào thì game dùng bản tự vẽ bằng mã |
| `codex/` | Chỗ làm việc của Codex. Bắt đầu từ `codex/PROMPT_CODEX.md` |
| `tools/nguoi/`, `tools/vat/` | Script Blender dựng người, trâu, gà, chó |
| `tools/exe/` | Đóng gói cho Windows |
| `tools/goi_web.py` | Đóng gói cho trang web chỉ nhận tệp chữ, ảnh, âm thanh |
| `tools/mot_tep.py` | Gói cả trò chơi vào một tệp html |
| `tools/anh_nhe.py` | Dựng bộ ảnh nhẹ cho điện thoại. Thêm hay sửa ảnh trong `game/` thì chạy lại |
| `tools/` | Script dựng bản đồ và giọng đọc |

Nguồn dữ liệu và giấy phép: xem [NGUON.md](NGUON.md).
