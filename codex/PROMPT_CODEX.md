# PROMPT CHO CODEX: tài nguyên game Ông Ba Bị

## Dành cho bạn (chủ dự án)

Kho chung: https://github.com/trinhhuukhai/ong-ba-bi (nhánh chính `main`). Phần 1 và 2A đã giao đủ. Từ giờ chỉ cần **một câu dùng mãi** cho Codex:

`Cập nhật từ main, đọc AGENTS.md và codex/PHAN_HOI.md, làm việc tiếp theo trong hàng đợi ở đó, xong thì đẩy nhánh và mở pull request vào main.`

Cần gì thêm tôi sẽ ghi vào `PHAN_HOI.md` rồi đẩy lên. Phần 2B, 2C, 3, 4 cần Codex tạo được ảnh. Phần 5 dùng Blender trên máy bạn.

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
| `tools/nap_codex.py`, `tools/kiem_glb.py` | Claude | Công cụ kiểm tra ảnh và mô hình. Codex chạy được, không sửa |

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

## PHONG CÁCH CHUNG CHO PHẦN 2, 3, 4: NHƯ THẬT

```text
- TẢ THỰC NHƯ ẢNH CHỤP. Người thật, vải thật, đồ thật, như cảnh trong một bộ phim điện ảnh Việt Nam quay ở quê năm 1989. KHÔNG hoạt hình, không anime, không 3D nhựa bóng, không tượng đất nung, không da mịn như búp bê.
- Con người là người Việt đồng bằng Bắc Bộ: da rám nắng, có lỗ chân lông, tàn nhang, vết sạm; người già có nếp nhăn, đồi mồi; trẻ con môi khô, má bụi. Là người bình thường, không phải người mẫu, không trang điểm.
- Quần áo thời bao cấp: phin, pô-pơ-lin, kaki, lụa, vải thô nhuộm nâu. Giặt nhiều nên bạc, sờn gấu, có đường khâu tay, miếng vá khác màu. Không có khoá kéo, không áo phông in hình, không nhãn mác.
- Đồ vật dùng lâu năm: xước, móp, ố, sứt miệng, tay cầm mòn bóng.
- Màu trầm, hơi ngả vàng như phim nhựa cũ, khớp với 26 ảnh Phần 1 trong out/tex/.
- Ánh sáng ĐỀU VÀ MỀM trong mọi ảnh dán lên mô hình: không nắng gắt, không bóng đổ, không sáng một bên. Game tự chiếu sáng.
- Không chữ, không số, không logo, không chữ ký, không khung viền.
- Tự tạo mới. Không lấy mặt người có thật, không chép phim, tranh hay game có sẵn.
```

---

## PHẦN 6 (thêm 1/1/2027): Soi người và cảnh, 24 ảnh

Mục đích: chỉ cho Claude thấy chỗ nào còn giả. Không phải ảnh dùng trong game.

Trong `codex/ref/soi/` có 24 ảnh chụp thẳng từ game: 16 ảnh người (`nguoi_<tên>.jpg`) và 8 ảnh cảnh (`canh_<tên>.jpg`).

Với mỗi ảnh, làm hai việc:

1. **Vẽ lại đúng góc đó cho như ảnh chụp thật.** Giữ nguyên vị trí người, khung hình, quần áo, giờ trong ngày. Chỉ sửa những gì làm nó trông giả: da, tóc, nếp vải, mũ nón, lá cây, đất, ánh sáng. Lưu `codex/out/soi/<cùng tên>.jpg`, cùng cỡ với ảnh gốc.
2. **Ghi 3 chỗ giả nhất** vào `BAO_CAO.md`, xếp từ nặng tới nhẹ. Mỗi chỗ một dòng: ở đâu, sai thế nào, ngoài đời ra sao. Ví dụ: "Chân tóc mai của Tèo cắt thẳng như dán; tóc thật thưa dần trong khoảng 1 cm".

Người thật để so là người nông thôn đồng bằng Bắc Bộ năm 1989, da rám nắng, quần áo cũ. Không làm người đẹp lên hay trẻ ra.

Xong thì đẩy nhánh `codex/phan-6-soi` và mở pull request như các phần trước.

## PHẦN 2D (thêm 1/1/2027): Nét mặt còn thiếu, 19 ảnh

```text
Người trong game giờ dựng bằng Blender: đầu 3D nắn theo từng ảnh mặt, game trộn từ ảnh thường sang ảnh cười, sợ, buồn. Năm người mới có ảnh thuong nên mặt họ đứng im khi vui hay sợ. Cần thêm biểu cảm cho họ, và một người đàn ông mới.

Quy cách y hệt mục B của PHẦN 2A: 1024x1024, da phủ kín khung, hai mắt (38%, 48%) và (62%, 48%), khe môi ngang 69%, miệng khép, bốn mép chuyển êm về mã màu da.

A. SỬA TỪ ẢNH thuong ĐÃ GIAO, giữ nguyên lỗ chân lông, nốt ruồi, nếp nhăn -> out/face/<tên>_<biểu cảm>.png
   Mỗi người ba ảnh: cuoi, so, buon. Tên: ban #cf9c70, dl #b07848, dn #c49268, co #9c7c60, nhai #b48a64
   co và nhai là hai đứa trẻ đói: cười phải gượng và mệt, buồn thì lặng, không khóc nhè.

B. NGƯỜI MỚI -> out/face/khach_thuong.png, khach_cuoi.png, khach_so.png, khach_buon.png. Da #a87248
   Đàn ông nông dân Bắc Bộ khoảng 30 tuổi, năm đói. Gầy, má hóp, gò má cao, râu lún phún vài ngày, mắt to sâu và hiền, quầng mắt tối vì thiếu ngủ. Không giống dl hay lam. Người xem phải thấy thương trước khi thấy sợ.

TỰ KIỂM TRA: python3 codex/tools/nap_codex.py out. Ghép bốn biểu cảm của mỗi người thành một hàng rồi mở xem.
```

## PHẦN 2C: Bầu trời và ánh sáng (làm ngay sau 2A)

Game đã tự tính bóng nắng, tia nắng xuyên sương, xoá phông. Còn thiếu bầu trời thật và ảnh mẫu để chỉnh màu.

```text
Theo PHONG CÁCH CHUNG, riêng phần này ĐƯỢC có ánh sáng mạnh.

A. BẦU TRỜI -> out/troi/<tên>.jpg, 2048x1024, JPG 92
Ảnh chụp trời thật ở đồng bằng Bắc Bộ, trải vòng quanh 360 độ theo chiều ngang. Mép DƯỚI là đường chân trời, mép TRÊN là đỉnh đầu.
- CHỈ có trời và mây. Không mặt đất, không cây, nhà, dây điện, chim. KHÔNG vẽ đĩa mặt trời hay mặt trăng (game tự vẽ), chỉ có vùng trời sáng lên quanh chỗ đó.
- Vùng sáng nhất (hướng mặt trời) nằm ĐÚNG GIỮA chiều ngang (50%). Hai mép trái phải là hướng ngược mặt trời và phải nối liền.
- 25% trên cùng thật êm, ít chi tiết, vì chỗ đó bị bóp lại quanh đỉnh đầu. Mây nhỏ dần và dẹt dần khi xuống gần chân trời.
- Trong trẻo như ảnh chụp, có dải sáng tối thật: mây có viền sáng phía mặt trời, bụng mây sẫm.
  sang: 7 giờ sáng tháng 8, trời xanh nhạt, mây mỏng, chân trời hơi sương
  trua: 12 giờ, xanh trong, mây tích trắng rải rác
  chieu: 5 giờ chiều, nắng xiên vàng, mây viền vàng
  hoanghon: mặt trời sát chân trời, cam đỏ, mây tím hồng
  xamtoi: vừa tắt nắng, dải cam mỏng sát chân trời, phía trên xanh tím sẫm
  dem: đêm rằm, xanh đen, mây mỏng sáng viền, KHÔNG vẽ sao
  suong: sáng sớm sương mù dày, trắng xám ngà, gần như không thấy mây
  giong: trước cơn giông, mây đen chì cuộn, một khoảng sáng vàng ở chân trời
  bao: đêm bão, mây đen dày đặc, rất tối
  binhminh: rạng đông, chân trời vàng hồng, trên cao xanh nhạt

B. ẢNH MẪU ÁNH SÁNG -> out/anhsang/<tên>.jpg, 1536x864, JPG 92
Trong codex/ref/anhsang/ có ảnh chụp trong game cùng tên. SỬA TỪ CHÍNH ẢNH ĐÓ thành một khung hình phim chụp thật: giữ nguyên bố cục, vị trí nhà, cây, người, máy quay; chỉ làm cho ánh sáng, màu, chất liệu, không khí giống thật. Claude sẽ đo màu hai ảnh để chỉnh ánh sáng trong game theo ảnh của bạn.
  sang, trua, chieu, hoanghon, dem, binhminh, trongnha (trong nhà ban đêm, chỉ có một ngọn đèn dầu), matnguoi (cận mặt một bé gái)
- Đêm phải là đêm ở quê chưa có điện: ánh trăng lạnh, đèn dầu ấm, chỗ tối vẫn đoán ra hình.
- Ghi trong BAO_CAO.md mỗi ảnh ba nhận xét: ánh sáng trong game đang sai ở đâu so với ngoài đời.

TỰ KIỂM TRA
- Chạy tools/nap_codex.py.
- Ghép mỗi ảnh trời cạnh chính nó theo chiều ngang thành out/preview/troi_<tên>.jpg, MỞ XEM, thấy đường nối thì sửa.
- Ghép ảnh game và ảnh mẫu trên dưới thành out/preview/anhsang_<tên>.jpg, MỞ XEM: bố cục lệch thì làm lại.
- Ghi BAO_CAO.md.
```

---

## PHẦN 2B (bản mới 31/12): Vải, mũ dép, sợi tóc, con ngươi

Người trong game giờ dựng bằng Blender, quần áo cắt may và cho rơi bằng mô phỏng vải thật nên đã có sẵn nếp gấp. Vì vậy **bỏ hết ảnh thân áo, tay áo, ống quần của bản cũ**, chỉ cần tấm vải phẳng.

```text
Theo PHONG CÁCH CHUNG. Nhìn các bảng dáng đã giao (out/char/ ở nhánh codex/phan-2a-mat) để vải đúng màu từng người.

A. TẤM VẢI -> out/vai/<tên>.jpg, 1024x1024, JPG 90, nối liền BỐN mép
Ảnh chụp thẳng từ trên xuống một mảnh vải cũ trải phẳng, khung ảnh rộng 40 cm ngoài đời. Thấy rõ sợi dệt, chỗ sợi dày sợi mỏng, xù lông, bạc màu loang rất nhẹ.
- KHÔNG nếp nhăn, không đường may, không khuy, không túi, không bóng đổ, không vết bẩn to (lát ra sẽ lộ lặp).
- Độ sáng đều khắp khung, bốn góc và giữa như nhau.
  phinTrang: phin trắng ngà giặt nhiều (áo ti)
  nauNon: vải nâu non bạc (áo ba)
  detKim: dệt kim may ô màu cháo lòng, thấy mắt dệt dọc (áo teo)
  hoaNhi: hồng bạc, hoa trắng nhỏ 1 đến 1,5 cm rải thưa (áo him)
  vangUa: cotton vàng úa (áo bi)
  xanhLa: xanh lá bạc (áo suu). camNau: cam nâu bạc (áo dan)
  xanhXam: pô-pơ-lin xanh xám (áo lam)
  kaki: kaki bộ đội xanh cỏ úa, vân chéo (áo quần truong)
  theDen: the đen mỏng, hoa chìm rất nhẹ (áo lang)
  xanhNhat: xanh da trời nhạt (áo ban)
  nauSong: nâu sồng sẫm (áo dl). nauDo: nâu đỏ (áo dn)
  thoNau: vải thô nâu dệt tay, sợi to, xơ (co, nhai)
  tuiRach: vải nâu đất mục, sờn thưa, xơ sợi (áo quần babi)
  luaDen: lụa đen hơi bóng (quần ba, him, ban)
  xanhThan: vải xanh tím than (quần ti)
  xam: vải xám sợi chéo (quần lam, suu)
  xanhBac: vải xanh công nhân bạc phếch (soóc teo)
  trangNga: vải trắng ngà sợi thô (quần lang)

B. MŨ, NÓN, KHĂN, DÉP -> out/do/
1. nonLa.png, 1024x1024, nền trong suốt: nón lá nhìn THẲNG TỪ TRÊN XUỐNG, tròn, chóp đúng tâm, vành chạm bốn mép, lá xếp toả từ chóp
2. nonLa_trong.png: như trên, nhìn từ dưới lên vào lòng nón, thấy khung nan
3. nonMe.png: nón mê của babi nhìn từ trên xuống, xám đen, mốc, thủng, vành tơi
4. muCoi.jpg: vải bọc mũ cối, xanh bộ đội bạc, kín khung, nối liền bốn mép
5. muVai.jpg: vải mũ mềm bộ đội, như trên
6. khanDo.jpg: vải khăn quàng đỏ phai, kín khung, nối liền bốn mép
7. khanNhung.jpg: nhung đen vấn tóc, kín khung, nối liền bốn mép
8. depNhua.png, 1024x1024, nền trong suốt: MỘT chiếc dép nhựa trắng ngà quai ngang có lỗ, chân phải, nhìn từ trên xuống, mũi hướng LÊN, đúng tâm
9. guoc.png: một chiếc guốc mộc quai da, cùng cách vẽ
10. depLop.png: một chiếc dép lốp đen quai cao su bắt chéo, cùng cách vẽ

C. SỢI TÓC -> out/toc/
1. the_den.png, 1024x1024, nền trong suốt: TÁM lọn tóc đen thẳng đặt cạnh nhau, mỗi lọn đúng một phần tám chiều ngang, không chạm lọn bên cạnh. Gốc ở mép TRÊN, đầy và kín; ngọn ở mép DƯỚI, thưa dần, sợi lơ thơ. Từ trái sang phải: hai lọn dày, ba lọn vừa, ba lọn chỉ vài chục sợi
2. the_bac.png: như trên, tóc bạc trắng xen sợi xám. 3. the_chay.png: như trên, tóc nâu đen cháy nắng
4. dinh_den.jpg, 1024x1024, nối liền bốn mép: da đầu cắt cua nhìn thẳng góc, tóc đen ngắn 4 mm mọc xuôi XUỐNG dưới, thấp thoáng da đầu. Khung ảnh rộng 8 cm ngoài đời
5. dinh_bac.jpg: như trên, tóc bạc

D. CON NGƯƠI -> out/da/
1. mongmat_tre.jpg, 1024x1024, kín khung: mặt trước một con mắt KHÔNG có mí, nhìn thẳng. Đồng tử đen đúng tâm, đường kính 16% khung; mống mắt nâu sẫm gần đen, đường kính 44% khung, viền ngoài mờ; phần còn lại là lòng trắng hơi ngà, mạch máu rất nhạt. KHÔNG có đốm sáng phản chiếu (game tự làm)
2. mongmat_gia.jpg: như trên, mắt người già: mống nâu nhạt hơn, có vòng xám mờ quanh mống, lòng trắng ngả vàng

TỰ KIỂM TRA
- Chạy tools/nap_codex.py.
- Lát 3x3 mỗi tấm vải thành out/preview/vai_<tên>.jpg. MỞ XEM: thấy ô lặp hoặc vệt sáng tối thì làm lại.
- Đặt tóc và mũ dép lên nền xanh nhạt thành out/preview/toc_do_2B.jpg, MỞ XEM viền có bị ám trắng không.
- Ghi BAO_CAO.md.
```

---

## PHẦN 3: Vật dụng thời bao cấp

```text
Theo PHONG CÁCH CHUNG.

A. MẶT PHẲNG KÍN KHUNG -> out/do/<tên>.jpg, nhìn thẳng góc, không nền, không phối cảnh
1.  tuTho 1536x1024: mặt trước tủ thờ gỗ gụ, ba ô cánh, khảm trai đơn giản
2.  tuAo 1024x1024: mặt trước tủ gỗ hai cánh có tấm gương cũ mờ
3.  cuaBan 1024x1024: hai cánh cửa bức bàn gỗ xoan, song tiện phía trên, đóng kín
4.  cuaSo 1024x1024: cửa sổ gỗ chấn song, hai cánh chớp
5.  chieuHoa 1024x1536: chiếu cói in hoa đỏ xanh, hai đầu có viền
6.  chanCong 1024x1024: vỏ chăn con công thời bao cấp
7.  manTuyn 1024x1024: vải màn tuyn trắng ngà, lưới mắt nhỏ, nối liền bốn mép
8.  dai 1024x512: mặt trước đài bán dẫn vỏ gỗ, lưới loa, hai núm vặn, thang sóng không chữ
9.  thungKeo 1024x1024: mặt bên thùng gỗ xe kẹo kéo, sơn xanh tróc
10. lich 512x768: tờ lịch bloc giấy ngà, dải đỏ trên đầu, KHÔNG có số
11. tranhGa 1024x1024: tranh gà kiểu Đông Hồ trên giấy dó, vẽ mới

B. QUẤN QUANH VẬT TRÒN -> out/do/<tên>.jpg, 1024x1024, kín khung, nối liền trái phải, mép trên là miệng
1. phich: vỏ phích nước nhựa hoa đỏ nền xanh. 2. chumSanh: chum sành nâu, vệt men chảy. 3. voDat: vò đất nung. 4. xoNhom: xô nhôm móp. 5. amTich: ấm tích sứ hoa lam. 6. dongTre: ống điếu cày tre lên nước nâu. 7. baoThoc: bao tải thóc đay, có đường khâu

C. VẬT DẸT CẮT NỀN, NHÌN TỪ TRÊN XUỐNG -> out/do/<tên>.png, 1024x1024, nền trong suốt, đúng tâm, chiếm 95% khung
1. mamNhom: mâm nhôm tròn móp. 2. nia: nia tre. 3. quatNan: quạt nan, cán hướng xuống. 4. giayKeo: tờ giấy gói kẹo đỏ nhàu, mở phẳng. 5. bienXe: vành xe đạp có nan hoa, nhìn ngang. 6. longBan: lồng bàn tre đan

D. CẬN CẢNH KHI NHẶT LÊN XEM -> out/canh/<tên>.png, 1024x1024, nền trong suốt
Ảnh sản phẩm tả thực, góc nhìn chếch 3/4, ánh sáng cửa sổ mềm từ bên trái, vật chiếm 80% khung.
1. giayKeo: tờ giấy kẹo đỏ nhàu. 2. depDut: chiếc dép nhựa trẻ con đứt quai. 3. biVe: ba viên bi ve trong có vân. 4. chiaKhoa: chìa khoá sắt gỉ to. 5. denDau: đèn dầu Hoa Kỳ bằng thuỷ tinh, đang cháy nhỏ. 6. denPin: đèn pin sắt mạ kền. 7. quaiBi: đoạn quai bao cói bện tay, đứt. 8. voChai: vỏ chai thuỷ tinh xanh không nhãn. 9. longVit: túm lông vịt buộc rơm. 10. keoKeo: thanh kẹo kéo bọc lạc, gói mẩu giấy. 11. dayThung: cuộn dây thừng dắt trâu. 12. thuoc: ấm đất sắc thuốc và gói thuốc nam giấy bản

TỰ KIỂM TRA: chạy tools/nap_codex.py, ghép tất cả vào out/preview/tong_hop_3.jpg, MỞ XEM, ghi BAO_CAO.md.
```

---

## PHẦN 4: Tranh bìa và tranh trong game

```text
Theo PHONG CÁCH CHUNG, xuất vào out/art/:
1. bia.jpg, 1920x1080: ảnh bìa như áp phích phim điện ảnh. Đường làng lúc chạng vạng, cổng làng, luỹ tre, cánh đồng, sương; bóng Ông Ba Bị với ba cái bị đứng xa cuối đường; một bé gái nhỏ cầm đèn dầu quay lưng về phía ta. Chừa khoảng trống bên TRÁI cho tên game. Không có chữ.
2. tranh_tuong.jpg, 1024x1024: tranh dân gian kiểu Đông Hồ trên giấy dó, ông già đeo ba cái bị (ảnh duy nhất KHÔNG tả thực)
3. phong_phim.jpg, 1024x1024, nối liền bốn mép: vải phông màn chiếu bóng lưu động, trắng ngà, nhăn nhẹ
4. bieu_tuong.png, 1024x1024, nền trong suốt: biểu tượng game, bóng nón rộng vành và ba cái bị, hai đốm mắt sáng, nhìn rõ cả khi thu còn 32x32
TỰ KIỂM TRA: chạy tools/nap_codex.py, MỞ XEM, ghi BAO_CAO.md.
```

---

## PHẦN 5 (bản mới 31/12): Con vật, cây và đồ đạc 3D

Người do Claude dựng, Codex **không làm người** nữa. Máy của chủ dự án có Blender.

```text
Viết script Python cho Blender, chạy blender --background để dựng mô hình và xuất GLB vào out/model/<tên>.glb. Chất liệu lấy từ out/tex/, thiếu thì vẽ thêm. Chạy blender --version trước (Windows: thường ở C:\Program Files\Blender Foundation\), không có thì dừng và báo tôi.

MỤC TIÊU: nhìn gần vẫn như thật. Cạnh gỗ vát nhẹ, tròn thì phải tròn, đồ cũ thì méo và mòn, vỏ cây sần, lá cong. Không kiểu đồ chơi ít mặt.

QUY CÁCH CHUNG
- Đơn vị mét, đúng cỡ thật. Trong GLB: trục Y hướng lên, mặt trước nhìn về +Z, gốc toạ độ ở giữa đáy, sát đất.
- Áp dụng hết transform: mọi node có rotation bằng 0 và scale bằng 1.
- Vật liệu Principled: một ảnh màu, thêm ảnh normal nếu cần, tối đa 1024x1024, nhúng trong file. Không Draco, không meshopt. Mỗi file dưới 4 MB. Bake bóng khe kẽ (AO) nhân vào ảnh màu.
- Lá cây là tấm cắt nền: alpha kiểu MASK, ngưỡng 0.4, hai mặt.

LÀM THEO THỨ TỰ, mỗi đợt một pull request:
Đợt 1, con vật
- trau: trâu đen trưởng thành, cao vai 1.45, sừng cong ra sau, da nhăn, dính bùn. Node: than, dau, chan_1 đến chan_4 (trước trái, trước phải, sau trái, sau phải), duoi. Gốc mỗi node ở đúng khớp, đầu khúc lồng vào nhau để khi xoay không hở. Tối đa 16.000 tam giác
- ga: gà ri mái, cao 0.42. Node: than, dau. Tối đa 3.000. ga_trong: gà trống, cao 0.55, cùng node
- cho: chó ta vàng, cao vai 0.45. Node: than, dau, chan_1 đến chan_4, duoi. Tối đa 6.000
Đợt 2, cây. Mỗi cây hai file: <tên>.glb và bản nhìn xa <tên>_xa.glb (tối đa 300 tam giác, cùng dáng, cùng màu)
- cay_da: đa cổ thụ, thân nhiều múi, rễ phụ buông, cao 10, tán rộng 14. Tối đa 24.000
- cay_nhan cao 5, cay_xoan cao 6.6, cay_cau cao 6.6 (thân có vòng, tàu lá cong rủ, buồng quả), bui_chuoi cao 3.4 (lá rách, có lá khô rủ), bui_tre cao 7 (thân nghiêng ra ngoài, ngọn rủ): tối đa 4.000 mỗi cây
- khom_lua: một khóm lúa trổ bông cao 0.85, rộng 0.3, lá mảnh dựng, bông trĩu đầu. Tối đa 160 tam giác, không cần bản xa
Đợt 3, đồ đạc, tối đa 5.000 mỗi thứ
- xe_dap: xe đạp thồ cũ có thùng kẹo kéo phía sau và chuông nhỏ, cao 1.05. Node: xe, banh_truoc, banh_sau. Tối đa 14.000
- den_dau (đèn Hoa Kỳ cao 0.28, thông phong là node thuy_tinh riêng), den_pin, phich, am_tich, coi_da (cối đá giã gạo), quang_ganh (đôi quang gánh và đòn), dieu_cay, giuong (giường gỗ bốn cọc màn, 1.9 x 1.4), tu_tho (tủ thờ 1.6 x 0.55, cao 1.15, có bát hương, hai lọ, chân nến), cho_ban_nuoc (chõng tre bán nước), chum (chum sành cao 0.8), gieng (thành giếng đất gạch cao 0.75, có gàu)

TỰ KIỂM TRA
- Chạy python tools/kiem_glb.py out (Claude viết sẵn, không cần cài gì): báo tên node, số tam giác, kích thước, dung lượng, chỗ sai.
- Render ba góc mỗi mô hình bằng Cycles vào out/preview/model_<tên>.jpg. Con vật thêm một ảnh đang bước (xoay chân 25 độ) để xem khớp có hở không. MỞ XEM, sửa, rồi ghi BAO_CAO.md.
```

---

<details>
<summary>PHẦN 1 (đã giao đủ 26 ảnh, giữ lại để tra cứu)</summary>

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

</details>

<details>
<summary>PHẦN 2A (đã giao đủ 76 ảnh, giữ lại để tra cứu)</summary>

## PHẦN 2A: Khuôn mặt, tóc, da (làm trước)

```text
Xem codex/ref/mau_mat.png và codex/ref/mau_toc.png trước khi vẽ. Theo PHONG CÁCH CHUNG ở trên.

A. BẢNG DÁNG NHÂN VẬT -> out/char/<tên>.jpg, 1536x1024, JPG chất lượng 90
Vẽ trước để thống nhất người, Claude dựa vào đây dựng khối 3D. Mỗi ảnh một người, ba góc cạnh nhau: chính diện, nghiêng 90 độ, sau lưng. Thấy trọn từ đầu tới chân, đứng thẳng, hai tay hơi dang, nền xám nhạt trơn. Tỉ lệ cơ thể thật, không đầu to.
1.  ti: bé gái 9 tuổi ở phố về quê, tóc đen tết hai bên buộc nơ đỏ, mái thưa, sơ mi trắng cổ lá sen cộc tay, khăn quàng đỏ, quần vải xanh tím than, dép nhựa trắng
2.  ba: bà nội ngoài 50 tuổi, cả đời làm ruộng nên già trước tuổi, gầy, tóc hoa râm vấn khăn nhung đen, áo cánh nâu, quần lụa đen, chân đất, mắt hiền mà buồn. KHÔNG vẽ thành cụ già 70 tuổi
3.  teo: bé trai 11 tuổi, đen nhẻm, gầy nhanh, tóc húi cua lởm chởm, áo may ô cháo lòng, quần soóc xanh bạc, chân đất
4.  him: bé gái 10 tuổi, tóc hai bím, mái rẽ giữa, áo hồng hoa nhí bạc màu, quần đen, nón lá, dép nhựa
5.  bi: bé trai 5 tuổi, đầu cắt trọc chừa chỏm trước, áo vàng cũ rộng, quần soóc nâu, mặt lem nhọ
6.  suu và dan (chung một ảnh, mỗi bé ba góc): anh em sinh đôi 8 tuổi, một áo xanh lá, một áo cam nâu, quần soóc xám
7.  lam: chú bán kẹo kéo 40 tuổi, gầy, ria mép, mắt có nếp cười, mũ vải bộ đội bạc, sơ mi xanh xám cộc tay, quần xám
8.  truong: bác trưởng xóm 50 tuổi, vuông vức, mũ cối, áo quần bộ đội cũ
9.  lang: cụ thầy thuốc 75 tuổi, râu trắng dài, áo the đen, quần trắng, guốc mộc
10. ban: cô bán hàng 28 tuổi, tóc dài kẹp sau gáy, áo xanh nhạt, quần đen
11. dl: ông nông dân 45 tuổi, áo nâu; dn: bà nông dân 42 tuổi, áo cánh nâu đỏ, nón lá (chung một ảnh)
12. co: bé trai 7 tuổi nhà rất nghèo, gầy, áo nâu rách; nhai: bé gái 8 tuổi nhà rất nghèo, tóc hai bím xơ, áo nâu vá (chung một ảnh). Không gây ghê sợ
13. babi: Ông Ba Bị, cao lênh khênh gần hai mét, lưng còng, mặt già hốc hác, mắt buồn, râu bạc lưa thưa, nón mê rách rộng vành, áo tơi lá, quần nâu vá, chân đất, chống gậy tre, đeo BA bao cói lớn có quai (hai bên hông và sau lưng). Rợn vì lặng lẽ và khắc khổ, không máu me, không nanh vuốt, không kiểu quỷ phương Tây

B. MẶT DÁN LÊN ĐẦU 3D -> out/face/<tên>_<biểu cảm>.png, 1024x1024
Da mặt trải phẳng, phủ KÍN khung: không tóc, không tai, không cổ, không viền khuôn mặt, không nền. Nhìn thẳng, cân đối, ánh sáng đều.
- Vị trí bắt buộc, tính từ góc trên trái (xem ref/mau_mat.png): tâm hai mắt (38%, 48%) và (62%, 48%), mỗi mắt rộng 12%; lông mày cao 38%; đầu mũi (50%, 59%); miệng (50%, 69%), rộng 16%. Từ 0 đến 30% là trán trơn, từ 80 đến 100% là cằm trơn.
- Vùng 6% sát bốn mép chuyển êm về đúng mã màu da ghi dưới, để nối với đầu và cổ.
- Mũi, môi, mí mắt chỉ có bóng tiếp giáp rất nhẹ. Khối nổi do mô hình 3D lo.
- MIỆNG LUÔN KHÉP trong mọi biểu cảm, KHÔNG lộ răng. Khi nhân vật nói, mô hình 3D tự tách hai môi đúng ở khe môi, có răng và lưỡi riêng, khớp từng âm với giọng lồng tiếng. Vì vậy KHE MÔI (đường tối giữa hai môi) phải nằm ngang đúng 69%, đo ở giữa miệng, lệch không quá 2%. KHÔNG cần vẽ ảnh noi nữa.
- Mắt mở vừa, thấy trọn mống mắt nâu đen. Vùng mí trên (cao 41 đến 45%) là da trơn: game kéo vùng da này xuống khi nhân vật chớp mắt.
- Biểu cảm: thuong (bình thường), cuoi (cười mỉm, miệng khép), so (sợ: mày nhướng, mắt mở to, môi mím), buon (buồn). Làm ảnh thuong trước, các ảnh còn lại SỬA TỪ ẢNH ĐÓ, chỉ đổi mắt, mày, miệng, má. Lỗ chân lông, nốt ruồi, tàn nhang phải trùng chỗ.
- Đủ bốn biểu cảm: ti #d4a070, ba #c49268, teo #b87844, him #cb925e, bi #c48a58, suu #bd8048 (dùng chung cho dan), lam #c99a70, truong #b07848, lang #c09468, babi #9a7a5c
- Chỉ ảnh thuong: ban #cf9c70, dl #b07848, dn #c49268, co #9c7c60, nhai #b48a64
- Râu của lang và babi, ria của lam: chỉ vẽ chân râu và ria ngắn trên da. Râu dài do mô hình lo.

C. TÓC -> out/toc/
1. den.jpg, chay.jpg, bac.jpg, 1024x1024, JPG 90: tóc nhìn sát, sợi chạy dọc từ trên xuống, kín khung, nối liền trái phải. den: đen huyền. chay: đen cháy nắng ngả nâu đỏ, khô. bac: bạc lẫn xám
2. Mái tóc trước trán, PNG nền trong suốt, 1024x512 (xem ref/mau_toc.png): chân tóc dày kín suốt mép TRÊN, ngọn rủ xuống, dưới ngọn trong suốt, giữa trán ở 50% chiều ngang, hai đầu trái phải là tóc mai dài hơn. Tên mai_<tên>.png:
   ti (mái ngang thưa), him (rẽ giữa), teo (ngắn lởm chởm), bi (một chỏm nhỏ giữa trán), suu (húi ngắn), lam (rẽ lệch), ban (rẽ giữa, vén sang hai bên), ba (hoa râm, chải ngược, chỉ lộ chân tóc), babi (bạc rối lưa thưa), dl (ngắn), nhai (xơ, lệch)
3. rau_lang.png, rau_babi.png, 512x1024, nền trong suốt: chòm râu nhìn thẳng, chân râu rộng ở mép TRÊN, thon dần xuống

D. DA -> out/da/tre.jpg, gia.jpg, 1024x1024, nối liền bốn mép
Chi tiết da tay chân gần như TRẮNG (độ sáng trung bình khoảng 225 trên 255), game sẽ nhân với màu da từng người. tre: lỗ chân lông mịn, xước nhỏ, bụi. gia: nhăn, gân, đồi mồi.

TỰ KIỂM TRA
- Chạy tools/nap_codex.py như QUY TẮC PHỐI HỢP.
- Thêm vào tools/xem_truoc.py: ghép các biểu cảm của mỗi người thành một hàng, kẻ vạch tại vị trí bắt buộc, lưu out/preview/mat_<tên>.jpg rồi MỞ XEM. Lệch quá 2% thì chỉnh lại. Ghép mai_<tên>.png lên trên ảnh thuong thành out/preview/dau_<tên>.jpg.
- Tự hỏi: "Đây có giống ảnh chụp một người quê Bắc Bộ thật không?" Còn giống tranh hoặc hoạt hình thì làm lại.
- Ghi BAO_CAO.md.
```

</details>
