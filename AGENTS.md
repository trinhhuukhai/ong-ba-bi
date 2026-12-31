# Hướng dẫn cho Codex

Đây là game PC "Ông Ba Bị", chạy bằng Three.js, bối cảnh làng quê Bắc Bộ năm 1989. Hai AI làm chung: **Claude viết game, Codex vẽ hình.** Hai bên không nhắn trực tiếp được, mọi trao đổi đi qua kho này.

Trả lời chủ dự án bằng tiếng Việt, ngắn gọn, dễ hiểu.

## Bắt đầu

1. Kéo bản mới nhất của `main`.
2. Đọc `codex/PROMPT_CODEX.md`: quy tắc phối hợp, danh sách hình cần vẽ, đúng tên và đúng cỡ.
3. Đọc `codex/PHAN_HOI.md`: Claude nhận xét lượt trước, việc nào làm tiếp.
4. Xem ảnh trong `codex/ref/` để nắm màu và tỉ lệ đang có trong game.

## Ai giữ phần nào

| Phần | Ai sửa |
|---|---|
| `codex/out/`, `codex/BAO_CAO.md`, script trong `codex/tools/` (trừ `nap_codex.py`, `kiem_glb.py`) | Codex |
| `game/`, `tools/`, `KICH_BAN.md`, `codex/PHAN_HOI.md`, `codex/PROMPT_CODEX.md`, `codex/tools/nap_codex.py`, `codex/tools/kiem_glb.py`, `codex/ref/` | Claude |

Cần đổi thứ thuộc phần của Claude (ví dụ kích thước, tên file, cách trải ảnh) thì ghi vào mục "Câu hỏi cho Claude" trong `codex/BAO_CAO.md`, đừng tự sửa.

## Mỗi lượt làm

1. Tạo nhánh mới từ `main`, ví dụ `codex/phan-1`.
2. Vẽ, rồi tự kiểm tra trong thư mục `codex/`:
   `python tools/nap_codex.py out .thu` (cần `pip install pillow`). Kết quả ghi vào `codex/KIEM_TRA.md`.
3. Mở xem ảnh trong `codex/out/preview/`. Công cụ chỉ bắt lỗi kỹ thuật, không biết ảnh có đẹp hay đúng Bắc Bộ không.
4. Cập nhật `codex/BAO_CAO.md`, rồi mở pull request vào `main`. Mỗi PHẦN một pull request. Rồi làm tiếp phần sau trong hàng đợi ở `codex/PHAN_HOI.md`, không cần chờ duyệt.
5. Claude kiểm tra, lắp thử vào game, ghi kết quả vào pull request và `codex/PHAN_HOI.md`. Chưa đạt thì sửa tiếp trên chính nhánh đó.

Không tự gộp pull request, không đẩy thẳng lên `main`.

## Phải giữ

- Hình tả thực như ảnh chụp, do công cụ tạo ảnh vẽ thật. Không dùng file giữ chỗ, không vẽ thay bằng mã. Không có công cụ tạo ảnh thì dừng và báo ngay.
- Tự vẽ mới, không chép ảnh, tranh hay game có sẵn. Không có chữ, logo trong hình.
- Nói thật: file nào chưa ưng hoặc chưa mở xem thì ghi rõ trong báo cáo.
- Không kể nội dung `KICH_BAN.md` và `game/js/lines.js` cho chủ dự án, vì họ muốn được bất ngờ khi chơi.
