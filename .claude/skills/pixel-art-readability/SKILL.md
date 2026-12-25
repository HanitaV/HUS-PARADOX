---
name: pixel-art-readability
description: Dùng khi tạo, đặt hàng hoặc duyệt sprite, nền, tín hiệu nguy hiểm, mockup của HUS PARADOX, hoặc khi người chơi không phân biệt được ai là ai, đòn nào nguy hiểm ở độ phân giải 480x270.
---

# Pixel art đọc được ở 480×270

> Skill **tự soạn** của dự án HUS: PARADOX.

Thứ tự ưu tiên khi hai thứ tranh nhau: **tín hiệu nguy hiểm → người chơi → địch → mục tiêu → nền**. Đẹp đứng sau đọc được.

## Khi nào nạp / không nạp

- **Nạp:** vẽ hoặc duyệt sprite, telegraph, nền phòng, mockup HUD; viết yêu cầu asset cho người khác.
- **Không nạp:** đòn đọc được nhưng quá nhanh → `game-feel-frame-data`. Soạn prompt gửi model vẽ → thêm `handoff-prompts`.

## Đầu vào cần có

1. Asset ID / `defId` / `colorKey`, trạng thái hoạt cảnh (`EntityView.state` trong `src/contract/sim.ts`).
2. Kích thước hitbox thật `w`, `h` trong `content/combat/fighters.json` hoặc `enemies.json`.
3. `content/art/palette.json`. Renderer tra `colorKey`, không viết mã màu trong code.
4. Nền phòng mà vật ấy sẽ đứng trên đó.

## Quy trình

1. **Khối đen trước.** Vẽ silhouette một màu ở đúng kích thước game. Đấu sĩ chỉ rộng cỡ 14–15, cao cỡ 29–31 pixel hitbox.
2. **Một nét nhận dạng mỗi người**, nằm ở nửa trên hoặc ở vật cầm, còn nguyên khi chạy và khi trúng đòn.
3. **Pose đòn theo pha.** Startup phải khác idle ngay ở silhouette; active vươn đúng tới tầm `hits[].box`; recovery nhìn ra là đang hở.
4. **Đặt lên nền thật**, rồi mới lên màu.
5. **Bốn phép thử** bên dưới.
6. Ghi quy cách và nguồn, rồi mới giao.

## Bốn phép thử

| Phép thử | Cách làm | Đạt khi |
|---|---|---|
| Kích thước gốc | Xem ở 480×270, phóng nguyên lần (2×, 3×), không làm mượt | Chỉ ra ai, đang làm gì trong một cái liếc |
| Thang xám | Đổi ảnh chụp sang xám, hoặc đặt `filter: grayscale(1)` trong devtools | Vẫn tách được người, địch, nền, tín hiệu |
| Silhouette | Tô kín một màu, để cạnh nhau | Không nhầm hai đấu sĩ, không nhầm idle với startup |
| Cảnh đông | Hai đấu sĩ, ba địch, một vùng nguy hiểm cùng lúc | Tín hiệu nguy hiểm vẫn thấy trước |

Người vẽ tự thử chỉ là lọc sơ. Nhờ người chưa thấy asset chỉ tay trả lời.

## Tín hiệu nguy hiểm: hình + âm, không chỉ màu

`SignalId` và kiểu nét có trong `src/contract/sim.ts`. Cột hình là hướng gợi ý; hình đã chốt trong `assets/` hay renderer thì theo bản chốt.

| Tín hiệu | Phải truyền được | Gợi ý hình ngoài màu |
|---|---|---|
| `sig.strike` | sắp ra đòn, đỡ hoặc né | nét ngắn hướng về phía đánh |
| `sig.unblockable` | đừng đỡ, phải né | hình gai/chữ thập, viền dày |
| `sig.parryable` | đỡ đúng lúc được | vòng thu nhỏ dần về một điểm |
| `sig.zone` | đừng đứng đây | gạch chéo kín vùng |
| `sig.probable` | có thể trúng | viền đứt |
| `sig.certain` | chắc chắn trúng | viền liền, đổi hình trước khi trúng |
| `sig.safe` | đứng đây thì không sao | góc gấp giấy, khoảng trống sạch |
| `sig.objective` | giữ lấy cái này | khung bốn góc |

- Mỗi tín hiệu bắt buộc có âm riêng **và** phụ đề âm (`sub.sim.*`). Tắt tiếng vẫn chơi được, tắt màu vẫn chơi được.
- Tôn trọng cài đặt tắt rung, giảm chớp. Không để thông tin chỉ nằm trong cú chớp.
- Nét chì đứt = suy diễn, mực liền = chứng cứ (bible §5). Đừng dùng lẫn nghĩa ấy với viền đứt của `sig.probable` trong cùng khung hình.

## Không vẽ chữ vào texture

Biển, bảng đen, giấy, nút: để **vùng trống**, UI dựng chữ từ `locales/vi`. Công thức nguệch ngoạc không đọc được thì chấp nhận,
miễn không giống một câu thật. Dòng trống trong cuốn sổ phải trống thật, không có nét mờ gợi chữ.

## Quy cách asset

```text
ID / colorKey / tệp:
Kích thước khung (px) · hitbox w×h · tỉ lệ so với An:
Alpha: trong suốt cứng 0/255, không viền mờ:
Pivot: giữa bàn chân (x giữa, y đáy hitbox):
Hướng nhìn gốc: phải (facing = 1); lật ngang được không, vật không đối xứng là gì:
Frame grid: cột × hàng, khoảng cách, thứ tự trạng thái:
FPS từng trạng thái · số tick mỗi khung · khung nào khớp tick active đầu:
Vùng an toàn: phần vượt khung hitbox, vùng HUD che:
Nguồn · tác giả/công cụ · giấy phép · quyền sửa · ngày:
Trạng thái: concept / dùng được / chờ duyệt:
```

Pivot và hướng nhìn ở trên là mặc định đề xuất. Nếu renderer hoặc manifest trong `assets/` ghi khác thì theo bản đó.

## Ví dụ

- **CHƯA ĐẠT:** "Đòn không đỡ được thì tô đỏ, đòn đỡ được thì tô xanh." Thang xám là hỏng, người mù màu không phân biệt được.
- **ĐẠT:** "Không đỡ được: chữ thập viền dày, tiếng rít xuống. Đỡ được: vòng khép dần, tiếng gõ gọn. Màu chỉ bổ sung."
- **CHƯA ĐẠT:** nền phòng 1993 có bảng đen ghi sẵn tên trường và ngày tháng.
- **ĐẠT:** bảng đen để trống một vùng cho UI; phấn, giấy can, máy cát-xét chạy pin. Không có máy tính, không số phòng.

## Checklist

- [ ] Qua cả bốn phép thử, ghi ai đã xem.
- [ ] Chân không trượt khi chạy; khung active khớp tick active.
- [ ] Không chữ trong texture, không logo HAMIC/ĐHQGHN/HUST, không chép tài sản thương hiệu.
- [ ] Cảnh 1993/1995 chỉ dùng đạo cụ được phép.
- [ ] Đủ quy cách và giấy phép. Thiếu giấy phép thì không vào bản phát hành.

## Đầu ra

Tệp asset hoặc yêu cầu asset đã điền quy cách, ảnh bốn phép thử, danh sách điều chưa chắc.

## Giới hạn

Chưa đặt vào build thì chỉ là concept. Hình dáng nhân vật cần người thật xem về định kiến ngành, giới và khả năng giống người có thật.
