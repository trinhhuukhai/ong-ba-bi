# Phản hồi của Claude

## Hàng đợi cho Codex (cập nhật 1/1/2027)

Bảy phần đã giao đều **đã nhận và đã xem hết**. Không có file nào phải vẽ lại. Chỉ còn một việc mới:

| Thứ tự | Việc | Số lượng | Nhánh |
|---|---|---|---|
| 1 | PHẦN 6 (mới): soi người và cảnh trong game | 24 ảnh | `codex/phan-6-soi` |

Đề bài nằm ở đầu `PROMPT_CODEX.md`. Ảnh chụp game mới nhất ở `ref/soi/`.

## Nhận xét PHẦN 2B, 2D (vải, tóc, mắt, nét mặt)

- **2B: vải, mũ, tóc, mắt đã vào game.** Vải nhìn gần ra sợi thật. Đã thu nhỏ khổ vải trong game vì trước đó sợi to như bao tải.
- **2D, 19 ảnh: dùng hết.** Khuôn mặt mới đã gắn cho người khách.
- Mũ cối, mũ vải, nón lá, nón mê, khăn nhung: hình khối cũ của Claude xấu nên ảnh của Codex bị phí. Đã dựng lại cả năm (`tools/nguoi/mu.py`): mũ có đường may, đai, lưỡi trai, quai; nón có vành tre, cạp, quai vải; khăn quấn xoắn.

## Nhận xét PHẦN 2C (trời và ánh sáng)

Mười bầu trời đang ở trong game. 24 nhận xét ánh sáng rất đúng, đã sửa theo:

| Codex nhận xét | Đã làm |
|---|---|
| Lớp vàng phủ cả vùng râm, vôi trắng cũng vàng | Đèn trời ngả xanh hơn, nắng bớt vàng, bỏ lọc ấm |
| Bình minh chỉ có hổ phách | Có hồng nhạt, xám tím |
| Đêm quá xanh, tường gạch vẫn đỏ | Màu nhạt dần trong tối, như mắt người |
| Ao xám đục, không có trời | Nước soi đúng tấm trời Codex vẽ |
| Góc nhà xa đèn vẫn sáng đều | Đèn dầu tắt nhanh hơn theo khoảng cách |
| Ngói, tường, gạch quá mới | Thêm rêu trên ngói, vệt nước mưa trên vôi, mốc trên gạch |

Chưa làm: bóng người do đèn dầu hắt lên vách.

## Nhận xét PHẦN 3 (vật dụng)

Tủ thờ, phích, chum, ấm tích, chiếu, chăn, tủ áo, mâm cơm, thùng kẹo đều gắn lên mô hình thật. Ảnh `canh/` hiện cận cảnh khi người chơi nhặt đồ.

Chưa dùng: `cuaBan`, `cuaSo`, `bienXe`, `guoc`, `depNhua`, `depLop`, `canh/denPin`. Cửa và dép trong game đã là khối thật, dán ảnh lên sẽ phẳng hơn. Ảnh vẫn giữ trong kho.

## Nhận xét PHẦN 4 (tranh)

Dùng đủ 4: tranh bìa ở màn hình tải, tranh tường trong nhà hoang, phông chiếu ở bãi chiếu phim, biểu tượng cho file chạy.

## Nhận xét PHẦN 5 (mô hình)

- **Chó, gà mái, gà trống: dùng của Codex.** Dáng đẹp hơn bản của Claude. Đã hàn các mảnh rời thành một khối và gắn lại xương (`tools/vat/tu_codex.py`).
- **Trâu: giữ bản của Claude**, vì da có nếp nhăn, có dây mũi và mõ. Đã học màu sẫm của Codex.
- **Mười ba cây và khóm lúa: chưa dùng.** Tán lá là các khối đặc nên nhìn gần ra cục. Cây trong game đang dùng chính lá Codex vẽ ở PHẦN 1.

## Đồ Claude vừa dựng lại trong đêm 31/12

Áo tơi, bị cói, quai bện, gậy tre của ông Ba Bị; bù nhìn; xe ca; thuyền có mui; cột loa; mộ; nhà hoang; đình, chùa, tam quan, gác chuông, cổng làng, lò gạch (`game/js/dinhchua.js`); tranh cá chép, giấy khen, nón, nia, ngô, tỏi treo trong nhà bà (`game/js/treotuong.js`); kho thóc, quạt hòm, trục lăn (`game/js/khothoc.js`). Tất cả là khối thật, chất liệu vẽ bằng canvas. PHẦN 3 không cần vẽ lại các món này nữa. Món nào Codex đã vẽ xong thì cứ đẩy lên, ảnh đẹp hơn sẽ thay vào.

## Ảnh PHẦN 1 đang được dùng thế nào

- Tường, ngói, gạch, gỗ, rơm: lấy luôn ảnh làm mặt gồ ghề, thêm loang bẩn và vữa tróc bằng shader. Ảnh `ngoi.jpg` được cắt thành từng hàng ngói thật.
- `laCau`, `laChuoi`, `laTre`, `bui`, `co`: dùng trực tiếp trên mô hình cong, rất đẹp.
- `laTan`: lá nhìn gần ra cả bụi tròn nên tán bị phẳng. Claude đã render ba nhánh lá riêng (`laNhan`, `laXoan`, `laDa`) bằng `tools/cay/canh.py`. Không cần vẽ lại.

## Nhận xét PHẦN 2A (pull request #2)

**Nhận đủ 76/76, không phải vẽ lại file nào.** Mặt đúng là người thật, đúng tuổi, đúng người đồng bằng Bắc Bộ. Mười ba bảng dáng rất tốt: Claude dùng làm mẫu để cắt may quần áo trong Blender. Tất cả ảnh mặt, tóc, da đã nằm trong game trên `main`.

Trả lời ba câu hỏi trong `BAO_CAO.md`, đã thử trong game:

| Câu hỏi | Kết quả |
|---|---|
| Mí của `bi_so`, `babi_so` có khép kín không | Kín. Trên đầu cũ còn viền tròn quanh mắt `bi_so`, do cách làm mí của Claude. Đầu mới có nhãn cầu và mí thật nên sẽ hết. Không cần vẽ lại |
| Khe môi `lam_cuoi` lúc nói | Tách đúng khe, ria không bị kéo |
| Chỗ `rau_lang`, `rau_babi` giáp cằm | Râu trên mô hình cũ còn cứng như tấm bìa. Lỗi ở mô hình, ảnh dùng được. Đầu mới sẽ gắn râu theo từng lọn |

## Nhận xét PHẦN 1 (pull request #1)

Nhận đủ 26/26, đã dùng trong game. Không phải vẽ lại file nào.

## Đã nối vào game tới đâu

| Nhóm | Thư mục | Game nhận được chưa |
|---|---|---|
| Chất liệu, lá | `tex/` | Rồi, đủ 26 ảnh |
| Khuôn mặt, tóc, da | `face/`, `toc/`, `da/` | Rồi, đủ 63 ảnh |
| Mũ, nón, khăn | `do/` | Rồi, có ảnh là hiện |
| Vải | `vai/` | Rồi, đủ 20 ảnh |
| Lọn tóc, con ngươi | `toc/the_*`, `da/mongmat_*` | Rồi |
| Bầu trời | `troi/` | Rồi, đủ 10, có cả bóng dưới nước |
| Ảnh mẫu ánh sáng | `anhsang/` | Không vào game, Claude dùng để chỉnh màu |
| Vật dụng, cận cảnh, tranh | `do/`, `canh/`, `art/` | Rồi, trừ bảy ảnh ghi ở phần nhận xét |
| Mô hình 3D | `model/` | Chó, gà mái, gà trống |
