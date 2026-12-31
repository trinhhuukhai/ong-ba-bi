# PROMPT CHO CODEX: tài nguyên game Ông Ba Bị

## Dành cho bạn (chủ dự án)

Kho chung: https://github.com/trinhhuukhai/ong-ba-bi (nhánh chính `main`). Cho Codex mở kho này, rồi gửi từng câu, xong câu trước mới gửi câu sau:

1. `Đọc AGENTS.md và codex/PROMPT_CODEX.md, rồi làm PHẦN 1. Xong thì mở pull request vào main.`
2. `Cập nhật từ main, đọc codex/PHAN_HOI.md và bình luận trong pull request, sửa các file chưa đạt.` (lặp lại đến khi đạt)
3. `Làm PHẦN 2.` rồi `Làm PHẦN 3.`

Phần 1 và 2 cần Codex có công cụ tạo ảnh. Nếu bản bạn dùng không có, dán từng mục sang ChatGPT để vẽ rồi lưu đúng tên vào `out/`.
Phần 3 cần máy có Blender. Không có thì bỏ qua.

---

## QUY TẮC PHỐI HỢP (Codex đọc kỹ)

Dự án có hai AI làm chung. Claude viết game: mã, kịch bản, bản đồ, âm thanh. Codex vẽ: chất liệu, khuôn mặt, tranh, mô hình. Hai bên không nhắn trực tiếp cho nhau mà trao đổi qua file trong thư mục này:

| File, thư mục | Ai ghi | Để làm gì |
|---|---|---|
| `out/` | Codex | Hàng giao, đúng tên và đúng cỡ như mô tả |
| `BAO_CAO.md` | Codex | Đã làm gì, file nào chưa ưng, câu hỏi cho Claude |
| `PHAN_HOI.md` | Claude | Nhận xét sau khi lắp thử vào game: file nào phải sửa, sửa gì, việc tiếp theo |
| `KIEM_TRA.md` | Công cụ kiểm tra | Tự sinh mỗi lần chạy, liệt kê file đạt và chưa đạt |
| `ref/` | Claude | Ảnh chụp trong game để so màu và tỉ lệ |
| `tools/nap_codex.py` | Claude | Công cụ kiểm tra. Codex chạy được, không sửa |

Trước khi báo xong, Codex phải:

1. Chạy `python tools/nap_codex.py out .thu` (cần Python và Pillow). Đây đúng là công cụ Claude dùng khi nhận hàng. File "chưa đạt" sẽ không được đưa vào game. File thuộc phần chưa làm tới hiện "thiếu" là bình thường.
2. Tự mở xem ảnh trong `out/preview/`. Công cụ chỉ bắt được lỗi kỹ thuật, không biết ảnh có đẹp hay đúng Bắc Bộ không.
3. Cập nhật `BAO_CAO.md`: ghi trung thực file nào chưa ưng. Không ghi "đạt" khi chưa mở xem.

Khi làm trong kho GitHub chung (mọi đường dẫn dưới đây và trong các PHẦN tính từ thư mục `codex/`):

- Chỉ sửa trong thư mục `codex/`. Không động vào `game/`. Không kể lại nội dung `KICH_BAN.md` và `game/js/lines.js` cho chủ dự án, vì họ muốn được bất ngờ khi chơi.
- Làm trên nhánh `codex/ten-viec`, xong thì mở pull request vào nhánh chính. Mỗi PHẦN một pull request. Claude sẽ kiểm tra, lắp thử vào game rồi ghi kết quả vào `PHAN_HOI.md` và pull request đó.
- Đọc `PHAN_HOI.md` và bình luận mới nhất trước mỗi lượt làm.

Nếu không đẩy lên GitHub được: nén `out/` và `BAO_CAO.md` lại, chủ dự án sẽ chuyển cho Claude.

---

## PHẦN 1: Chất liệu và cây lá (làm trước, lợi nhất)

```text
Bạn là hoạ sĩ chất liệu cho một game 3D góc nhìn thứ nhất, bối cảnh làng quê đồng bằng Bắc Bộ, Việt Nam, năm 1989. Game chạy bằng Three.js. Hãy TẠO ẢNH THẬT bằng công cụ tạo ảnh của bạn, không vẽ bằng code, không để file giữ chỗ. Nếu bạn không có công cụ tạo ảnh thì dừng lại và báo tôi ngay.

Xem ảnh trong ref/ trước để nắm màu và tỉ lệ đang có.

PHONG CÁCH CHUNG
- Tả thực, hơi vẽ tay. Cũ, bạc nắng, có rêu và bụi. Màu quê: rơm, vôi, đất, khói bếp. Không rực, không bóng bẩy.
- Đúng Bắc Bộ Việt Nam. KHÔNG lẫn Nhật, Trung Quốc, Thái Lan hay Bali.
- Không có chữ, logo, chữ ký hay khung viền trong bất kỳ ảnh nào.
- Tự vẽ mới hoàn toàn, không chép ảnh, tranh hay game có sẵn.

A. CHẤT LIỆU LẶP -> out/tex/<tên>.jpg, 1024x1024, JPG chất lượng 90
Yêu cầu: nhìn thẳng góc 90 độ, phẳng, ánh sáng đều. KHÔNG bóng đổ, không phối cảnh, không tối góc, không có vết nổi bật khiến lộ chỗ lặp. Bốn mép phải nối liền khi lát. Đúng số hàng, số viên ghi dưới đây vì trong game đã tính tỉ lệ theo đó.

1.  ngoi: mái ngói mũi hài, 8 hàng x 8 viên, hàng chẵn lệch nửa viên, mũi ngói hướng xuống, đỏ nâu bạc, lác đác viên rêu xám
2.  gach: tường gạch chỉ nung thủ công, 12 hàng x 5 viên, lệch nửa viên, mạch vữa vôi, nâu đỏ bụi
3.  daong: tường đá ong xứ Bắc, 5 hàng x 3 viên lớn, lệch nửa viên, nâu cam, bề mặt lỗ chỗ
4.  san: sân gạch bát, 4 x 4 viên vuông, mạch có rêu, đỏ nâu mòn chân
5.  voiVang: tường quét vôi vàng nhạt, ố nước, bong nhẹ, vết nứt mảnh
6.  voiTrang: như trên, vôi trắng ngà
7.  voiXanh: như trên, vôi xanh ve nhạt
8.  xm: xi măng cũ xám, rêu nhẹ
9.  rom: mái rạ nhìn thẳng, sợi rạ chạy dọc từ trên xuống, 4 lớp chồng ngang
10. phen: phên nứa đan nong mốt, nan to
11. coi: bao cói đan, sợi thô, nâu vàng cũ
12. go: ván gỗ xoan sẫm, 8 tấm dọc
13. vo: vỏ cây đa già, thớ chạy dọc
14. cau: thân cau xám, 12 ngấn ngang
15. coNen: cỏ thấp lẫn đất nhìn từ trên xuống, xanh ngả vàng, độ sáng rất đều
16. dat: đường đất nện, nâu nhạt, sỏi li ti, độ sáng rất đều
17. bun: bùn ruộng ẩm, nâu sẫm, gốc rạ nhỏ, độ sáng rất đều

B. LÁ CẮT NỀN -> out/tex/<tên>.png, 1024x1024, nền TRONG SUỐT thật (kênh alpha), viền sắc, không quầng trắng hay đen, ánh sáng đều, không có bóng đổ trên nền
1.  laTan: một chùm lá đa/nhãn dày, tròn, toả đều quanh tâm, chiếm 85% khung, có khe hở giữa các lá
2.  laTre: một chùm lá tre rủ, gốc ở giữa, lệch về phía dưới (72% chiều cao), lá nhọn dài toả lên và ra hai bên
3.  laCau: MỘT tàu lá cau lông chim nằm NGANG, cuống sát mép TRÁI đúng giữa chiều cao, ngọn ở mép PHẢI
4.  laChuoi: MỘT tàu lá chuối nằm NGANG, cuống mép TRÁI giữa chiều cao, ngọn mép PHẢI, mép lá rách theo gân
5.  bui: bụi râm bụt có vài hoa đỏ, gốc chạm mép DƯỚI
6.  co: khóm cỏ lau, gốc chạm mép DƯỚI, bông lau phía trên
7.  luaXanh: khóm lúa đang thì con gái, gốc chạm mép DƯỚI
8.  luaChin: khóm lúa chín, bông trĩu vàng, gốc chạm mép DƯỚI
9.  toi: lớp lá áo tơi buông dọc, mép dưới tua rách, nối liền theo chiều NGANG

TỰ KIỂM TRA (bắt buộc)
- Chạy tools/nap_codex.py như QUY TẮC PHỐI HỢP.
- Viết tools/xem_truoc.py (Python + Pillow): lát 3x3 mỗi ảnh nhóm A thành out/preview/<tên>_3x3.jpg; ghép mỗi ảnh nhóm B lên nền xanh nhạt thành out/preview/<tên>_bg.jpg.
- Ảnh tạo ra thường KHÔNG tự nối mép. Hãy xử lý (dịch nửa ảnh rồi vẽ lại hoặc trộn vùng nối), sau đó MỞ XEM từng ảnh 3x3. Còn thấy đường nối, vệt tối hay số hàng sai thì làm lại.
- Gộp tất cả vào out/preview/tong_hop_1.jpg.
- Ghi BAO_CAO.md.
```

---

## PHẦN 2: Khuôn mặt, bảng nhân vật, tranh bìa

```text
Tiếp tục dự án trên, cùng phong cách, cùng các quy tắc (không chữ, không logo, tự vẽ mới, tạo ảnh thật).

C. BẢNG THAM KHẢO NHÂN VẬT -> out/char/<tên>.png, 1536x1024
Mỗi ảnh một nhân vật, vẽ ba góc cạnh nhau: chính diện, nghiêng, sau lưng. Đứng thẳng, hai tay hơi dang, nền xám nhạt trơn, ánh sáng đều. Dáng cách điệu nhẹ như tượng đất nung sơn màu: đầu hơi to, tay chân gọn, áo vải có nếp. Người Việt nông thôn 1989, áo quần cũ có miếng vá.
1.  ti: bé gái 9 tuổi từ thành phố về, tóc tết hai bên buộc nơ đỏ, sơ mi trắng, khăn quàng đỏ, quần xanh, dép nhựa trắng
2.  ba: bà nội 70 tuổi, tóc bạc vấn khăn đen, áo cánh nâu, quần lụa đen, chân đất, răng đen, mắt hiền
3.  teo: bé trai 11 tuổi, da nâu, áo may ô cháo lòng, quần soóc xanh
4.  him: bé gái 10 tuổi, áo hồng bạc màu, quần đen, nón lá, tóc hai bím
5.  bi: bé trai 5 tuổi, áo vàng, quần soóc nâu, má lem nhọ
6.  suu, dan (chung một ảnh, mỗi bé ba góc): hai anh em sinh đôi 8 tuổi, một áo xanh lá, một áo cam nâu, quần soóc
7.  lam: chú bán kẹo kéo 40 tuổi, ria mép, mũ vải bộ đội cũ, sơ mi xanh xám, tươi cười
8.  truong: bác trưởng xóm 50 tuổi, mũ cối, áo quần bộ đội cũ
9.  lang: cụ thầy thuốc 75 tuổi, râu trắng dài, áo the đen, quần trắng
10. babi: Ông Ba Bị, cao lênh khênh hơn hai mét, lưng còng, nón mê rách che nửa mặt, áo tơi lá, chống gậy tre, đeo BA bao cói lớn có quai (hai bên hông và sau lưng). Qua kẽ bao cói thấp thoáng những ĐỐM MẮT sáng, mỗi bao hai đôi. Đáng sợ kiểu truyện dân gian, không máu me, không kiểu quỷ phương Tây

D. MẶT DÁN LÊN ĐẦU 3D -> out/face/<tên>_<biểu cảm>.png, 1024x1024
Chỉ vẽ ngũ quan trên nền da phủ KÍN khung hình: không tóc, không tai, không cổ, không viền khuôn mặt, không nền. Nhìn thẳng, đối xứng, không bóng đổ. Màu da ở bốn mép phải đúng mã màu ghi dưới.
Vị trí bắt buộc: tâm hai mắt ở (38%, 48%) và (62%, 48%) tính từ góc trên trái, mỗi mắt rộng 12%; lông mày cao 38%; đầu mũi (50%, 59%); miệng giữa (50%, 69%), rộng 16%.
- Năm biểu cảm: thuong (bình thường), cuoi (cười), so (sợ), buon (buồn), noi (miệng hé như đang nói). Năm ảnh của một người phải trùng khít vị trí, chỉ đổi mắt, mày, miệng.
- Nhân vật và màu da: ti #d4a070, ba #c49268, teo #b87844, him #cb925e, bi #c48a58, suu #bd8048 (dùng chung cho dan), lam #c99a70, truong #b07848, lang #c09468, babi #9a7a5c (già, hốc hác, mắt buồn).

E. TRANH -> out/art/
1. bia.jpg, 1920x1080: tranh bìa. Đường làng lúc chạng vạng, cổng làng, luỹ tre, cánh đồng; bóng Ông Ba Bị với ba cái bị đứng xa cuối đường; một bé gái nhỏ cầm đèn dầu quay lưng về phía ta. Chừa khoảng trống bên trái cho tên game. Không có chữ.
2. tranh_tuong.jpg, 1024x1024: tranh dân gian kiểu Đông Hồ trên giấy dó: ông già đeo ba cái bị
3. giay_keo.png, 512x512: tờ giấy gói kẹo màu đỏ nhàu, nền trong suốt
4. phong_phim.jpg, 1024x1024, nối liền bốn mép: vải phông màn chiếu bóng lưu động, trắng ngà, nhăn nhẹ

TỰ KIỂM TRA: chạy tools/nap_codex.py. Thêm vào tools/xem_truoc.py: với nhóm D, ghép năm biểu cảm của mỗi người thành một hàng, kẻ vạch tại các vị trí bắt buộc, lưu out/preview/mat_<tên>.jpg rồi MỞ XEM. Lệch quá 2% thì chỉnh lại. Ghi BAO_CAO.md.
```

---

## PHẦN 3: Mô hình 3D (chỉ khi máy có Blender)

```text
Tiếp tục dự án trên. Viết script Python cho Blender, chạy blender --background để dựng mô hình và xuất GLB vào out/model/. Dùng bảng nhân vật trong out/char/ và chất liệu trong out/tex/. Nếu máy không có Blender thì dừng và báo tôi.

QUY CÁCH CHUNG
- Đơn vị mét. Trong file GLB: trục Y hướng lên, mặt trước nhìn về +Z, gốc toạ độ ở giữa hai bàn chân, sát đất.
- Áp dụng hết transform: mọi node có rotation bằng 0 và scale bằng 1.
- Vật liệu Principled đơn giản, ảnh nhúng tối đa 1024x1024, không nén Draco. Mỗi file dưới 4 MB.

NHÂN VẬT: ti, ba, teo, him, bi, suu, dan, lam, truong, lang, babi
KHÔNG dùng xương, KHÔNG skin. Làm kiểu con rối: mỗi bộ phận là một mesh riêng, gốc của node đặt ĐÚNG KHỚP, tư thế đứng thẳng, tay buông xuôi. Cây node bắt buộc, đúng tên:
  root > hip > tor > head
  tor > aL > eL     (vai trái > khuỷu tay trái, gồm cả bàn tay)
  tor > aR > eR
  hip > lL > kL     (háng trái > đầu gối trái, gồm cả bàn chân)
  hip > lR > kR
"L" là phía -X, "R" là phía +X. Hai đầu mỗi khúc phải bo tròn và lồng vào nhau để khi gập không hở.
Mặt trước của đầu là vật liệu riêng tên "mat_mat", UV trải vừa khít ảnh vuông trong out/face/.
Chiều cao: ti 1.16, ba 1.50, teo 1.24, him 1.18, bi 0.98, suu 1.12, dan 1.10, lam 1.68, truong 1.66, lang 1.58, babi 1.98. Mỗi người 6.000 đến 12.000 tam giác.
Riêng babi: thêm ba node con của tor tên bi_1, bi_2, bi_3 (ba bao cói) và node gay (gậy) là con của eR.

VẬT VÀ CẢNH (mỗi thứ một file)
- trau: trâu đen, cao vai 1.45, node: than, dau, chan_1 đến chan_4, duoi, gốc node ở khớp. Tối đa 8.000 tam giác
- ga: gà ri, cao 0.42, node: than, dau. Tối đa 1.500
- cay_da: đa cổ thụ, thân nhiều múi, rễ phụ buông, cao 10, tán rộng 14. Tối đa 15.000, lá dùng laTan.png
- cay_nhan cao 5, cay_xoan cao 6.6, cay_cau cao 6.6, bui_chuoi cao 3.4, bui_tre cao 6: mỗi cây tối đa 1.500, lá dùng ảnh cắt nền
- xe_dap: xe đạp thồ có thùng kẹo kéo phía sau và chuông nhỏ. Tối đa 6.000

TỰ KIỂM TRA: script thứ hai mở lại từng GLB, in tên node, số tam giác, chiều cao, hướng mặt, dung lượng; render ba góc của mỗi mô hình và một ảnh babi đang bước (xoay lL, lR, kL, kR, aL, aR 30 độ) để xem khớp có hở không, lưu vào out/preview/. MỞ XEM ảnh, sửa chỗ hở, rồi ghi BAO_CAO.md.
```
