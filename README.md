# Ông Ba Bị

Game PC góc nhìn thứ nhất, lấy chuyện dọa trẻ con "ông ba bị chín quai mười hai con mắt". Mười ngày ở một làng quê Bắc Bộ, tháng Tám năm 1989.

**Trạng thái: đang làm.** Bản đồ, nhân vật, lời thoại và giọng đọc đã có. Phần chơi đang được viết.

> ⚠️ `KICH_BAN.md` và `game/js/lines.js` tiết lộ toàn bộ cốt truyện.

## Chạy thử

Game cần một máy chủ web nhỏ (không mở thẳng file `index.html` được):

```bash
python3 -m http.server 8000 --directory game
```

Rồi mở `http://localhost:8000` bằng Chrome hoặc Edge.

## Thư mục

| Thư mục | Nội dung |
|---|---|
| `game/` | Game: Three.js, không cần bước build |
| `game/assets/` | Ảnh vẽ ngoài đã qua kiểm tra. Thiếu ảnh nào thì game dùng bản tự vẽ bằng mã |
| `codex/` | Chỗ làm việc của Codex. Bắt đầu từ `codex/PROMPT_CODEX.md` |
| `tools/` | Script dựng bản đồ và giọng đọc |

Nguồn dữ liệu và giấy phép: xem [NGUON.md](NGUON.md).
