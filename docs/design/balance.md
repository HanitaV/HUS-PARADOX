# Đợt cân chỉnh chung: số đo trước và sau

Mọi số dưới đây là **giả thuyết chờ playtest**. Bot chỉ cho biết một phòng có khóa ngoài hay một nhân vật có lệch hẳn hay không; bot không biết vui, công bằng hay khó chịu.

## Cách đo

- **Duel:** AI đấu AI, mọi cặp, 200 ván mỗi người ở mỗi lượt ghép, đổi bên. Sai số theo người khoảng ±2 điểm; theo từng cặp lớn hơn.
- **Phòng, trùm:** 18–200 lượt mỗi ô, trễ phản xạ thay đổi. "Chậm" = thấy địch muộn 12–20 tick và không đỡ. "Giỏi" = muộn 0–6 tick, có đỡ. Sai số 95%: n=200 là ±7, n=100 là ±10, n=54 là ±13, n=18 là ±23.
- **Khu:** 18 khu × 24 bố cục cho mỗi bot và mức. Sai số tổng ±4–5, từng khu tới ±20.
- **Bot truyện không tự đổi người.** Vì vậy trùm và phòng đối thủ được đo thêm bằng bot biết đổi khi dưới 40% máu. Người thật nằm đâu đó quanh hai số, viết "không đổi / biết đổi".

## Trước → sau

| # | Mục tiêu | Trước | Sau | Kết quả |
|---|---|---|---|---|
| 1 | An 47–53% trong Duel | thường 40,5; khó 56,9 | 49,0; 55,7 | Đạt ở thường; khó còn cao hơn 2,7 |
| 2 | Lật trang đáng dùng; cặp cao nhất ≤68 | tắt chiêu mất ~1,5 điểm; cặp cao nhất 71 (khó) | tắt mất 6,5 (thường) và 6,8 (khó) điểm; cặp cao nhất 59 / 66 | Đạt |
| 2b | Đạt làm bạn đồng hành lệch ≤8 điểm | b1 46 (nhóm 72–85); a2 11 (nhóm 44–100) | b1 80 (76–80); a1 97 (85–98); a2 55 (33–100) | Đạt ở a1, b1; ở a2 cả nhóm đã phân tán sẵn |
| 3 | Lãng khỏi trần | thường 56,6; Minh+Lãng 63 | 53,8; 59 | Đạt |
| 4 | Phòng thường, mức thường: chậm 85–95 | 100, còn 84% máu | 100, còn 86% máu | **Chưa đạt** |
| 4b | Khu: chậm 90–100 / 60–80 / 15–35; giỏi nghịch lý 60–80 | 99,5 / 89 / 39; giỏi 56 | 100 / 76 / **47**; giỏi 60,5 | Đạt trừ bot chậm ở nghịch lý |
| 5 | Không nâng cấp nào chỉ có hại | c1: mực 11 so với không cầm 100 | mực b1 75 / a1 18, cà phê 46 / 5; không cầm 46 / 1 | Đạt với hai món nguyền rủa |
| 6 | Phòng đối thủ, An một mình ở thường ≥60 | 42 / 40 / 46 | 82 / 85 / 79 | Đạt |
| 6b | Khó 45–65, nghịch lý 15–30 (An+Quang; a2 / b2 / c1) | khó 58 / 30 / 32; nghịch lý 17 / 14 / 15 | khó 59 / 36 / 42 (biết đổi 67 / 81 / 77); nghịch lý 27 / 14 / 11 (33 / 29 / 33) | Hai bot kẹp quanh đích, không chắc |
| 7 | Trùm cuối nghịch lý: chậm 10–25, giỏi ≥50 | lệch nhau từ 0 tới 100 | trung bình chậm 22 / 55, giỏi 63 / 91 | Trung bình đạt; từng trùm còn lệch (bảng dưới) |
| 8 | Mỗi khu dài có ghế nghỉ trước cửa ra | chỉ khu T5 | 17/18 khu (100 bố cục mỗi khu) | Đạt; `zone.pro.hamic` ngắn, không địch nên không đặt |
| 9 | Bot kẹt | nhiều seed ở 3–4 khu | 1/2592 lượt | Gần hết |

### Trùm cuối ở nghịch lý (n=54, không đổi / biết đổi)

| Phòng | Chậm | Giỏi |
|---|---|---|
| a1.ds_cuoi | 0 / 50 | 31 / 76 |
| a2.gt_cuoi | 33 / 33 | 87 / 87 |
| b1.xs_cuoi | 2 / 50 | 43 / 89 |
| b2.mach_chuyen | 0 / 72 | 35 / 94 |
| c1.gt_cuoi | 56 / 22 | 100 / 100 |
| c2.xs_cuoi | 39 / 100 | 81 / 100 |

Với `boss.gt`, đội Linh+Sơn chỉ qua 0% ở a2 và 11% ở c1 (bot chậm, n=100). Kết quả ở hai phòng này nhảy bậc: đổi 1–2 sát thương có thể đổi vài chục phần trăm.

## Số đã đổi và lý do

**An** (`moves.json`, `fighters.json`): ba đòn thường với thêm 4 px; `skill1` hồi 300→220, hệ số 0,6→0,7; thu bản sao hồi 420→300; phản đòn 95→120; AI ưu tiên đọc đòn (`aiReadFirst` 0,6). An mạnh lên bằng đọc đòn và chép đòn, sát thương đòn thường giữ nguyên.

**Đạt** (`fighter_dat.json`, `fighters.json`): Toán 62→58, Lý 44→42, Hóa 68→58, Sinh 66→58, chiêu cuối 18×3+70 → 16×3+62; nối chuỗi 0,3→0,22 và đọc bài 0,5→0,8; Lật trang hồi 140→120 và chen được vào lúc thu đòn; AI lật trang sau khi đánh hụt. Bớt thưởng cho đánh liền tay, thêm thưởng cho đọc và lật. `storyTaken` 0,6: chỉ trong truyện, Đạt nhận 60% sát thương vì các đòn đứng yên của Đạt hở lâu trước trùm.

**Lãng** (`fighter_lang.json`): `skill1` 52→46, hồi 300→330; đòn 3 53→48, thu đòn 18→20.
**Linh** máu 850→900, **Sơn** 1200→1260: hai người thấp nhất bảng.
**AI đấu khó**: phản xạ 7→10 tick, vì 7 tick thưởng quá nhiều cho người có đòn phản.

**Mức khó, khu rộng** (`difficulty.json`; khó / nghịch lý): mật độ 1,3→2 / 1,4→2,1; tinh nhuệ 2→5 / 2→8; canh cửa 2→6 / 3→6, trong đó tinh nhuệ 6 / 5; tối đa 4 con cùng ra đòn trong khu; ghế nghỉ còn 67% / 34%. Phần khó còn lại đến từ hành vi của tinh nhuệ, xem dưới.

**Phòng thường ở mức thường: không đổi.** Đã thử thêm tinh nhuệ, ra quân nhanh, đánh vòng (`press`) rồi gỡ: tỉ lệ thắng của bot chậm vẫn 99%, chỉ mất thêm khoảng 10% máu; đổi lại phá luật "mức thường không có tinh nhuệ", làm `c1.giay_nhap` không qua được nếu không đánh, và có cú trúng chỉ báo trước 15 tick. Muốn khó hơn phải sửa đợt địch trong `content/rooms`.
**Phòng giữ vật**: bỏ `press`; vật có 90 tick miễn mất máu sau mỗi lần trúng (trước 70). Phòng giữ chỗ không thêm người. Trước đó vài phòng 0% cho cả hai bot.

**Phòng đối thủ** (`rival`; thường / khó / nghịch lý): người đi một mình nhận ×0,75 / 0,62 / 0,55. Hệ số theo đối thủ ở khó: Lãng 1,08, Quyên 0,78, Huân 0,95; ở nghịch lý: 1 / 0,92 / 1.

**boss.gt**: khó `bridgeDamage` 1,05. Nghịch lý nghỉ 54→66, bổ 68, chẻ 64, quét 49, cầu 1,15, bỏ `p2HalveCuts` 4.

**Nâng cấp**: mực chưa khô sát thương ×1,35→1,3, máu tối đa ×0,85→0,95; cà phê 23:59 hồi chiêu ×0,75→0,7, bắt đầu tính giá sau 45→75 giây, mỗi bậc 5→3%, trần 30→12%.

**Ghế nghỉ**: slot `rest` ở mọi mảnh cửa ra (x 270 hoặc 280, y 236) của 8 tệp mảnh.

## Hành vi thêm vào

- **Tinh nhuệ có nét riêng** (`src/sim/ext/beasts_*.ts`), mọi đòn vẫn báo trước ≥24 tick: Cuốn Chiếu có sóng dội về, Hội Tụ nổ lần hai, Gián Đoạn có bóng giả vô hại, Chuyển Vị đôi khi ra cột trước, Ốc Vạch có tường bò, Nam San đứt dây ở cú thứ hai, Tê Tê lăn tối đa bốn lần rồi choáng lâu hơn, Sứa Chuông lệch nhịp, con của Phân Bào phồng sớm hơn, Dây Chuyền ngòi ngắn và nổ rộng hơn. **Chưa làm:** Tiệm Cận, Ngoại Lai.
- **Canh cửa** là các loài khác nhau và không hiện ra trong lòng khối đặc.
- **Quyên khi làm đối thủ** chỉ trả nhát của mình. Trước đây Quyên chép được đòn 5 tick của An, trái luật ≥24 tick.

## Điều bot không đo được

1. Phòng thường có đáng chơi không: 100% thắng không nói gì về căng thẳng.
2. Người thật có thấy 90 tick miễn đòn của vật cần giữ là vô lý không.
3. Sáu con canh cửa ở khó đọc được không, hay chỉ thấy rối.
4. Lật trang của Đạt có hiểu được không khi không có AI bấm hộ.
5. Người mới có biết đổi người trước trùm không. Đây là biến lớn nhất: `b2.mach_chuyen` ở khó là 19% khi không đổi và 100% khi biết đổi.
6. Tinh nhuệ có nét riêng dễ nhận hay trông như lỗi.

Test canh các mục tiêu này: `tests/sim/balance.test.ts`. Khoảng trong test cố ý rộng.
