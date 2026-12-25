---
name: character-design-by-code
description: Dùng khi thiết kế, sửa hoặc duyệt nhân vật, địch, trùm của HUS PARADOX vẽ bằng mã (rig, shape, canvas), khi hình bị chê xấu, mặt phẳng, hoạt ảnh cứng, hình chìm vào nền, hai nhân vật khó phân biệt, hoặc khi chọn màu cho nhân vật của một trường, khoa hay CLB.
---

# Thiết kế nhân vật bằng mã

> Skill **tự soạn** của dự án HUS: PARADOX. Rút từ bản thử An (`spikes/an_design/index.html`) và nhận xét của người ra đề ngày 24–25/12/2026.

Đi kèm: `pixel-art-readability` (đọc được ở 480×270), `game-feel-frame-data` (số tick của đòn).

## Luật cứng

1. **Cá tính của nhân vật đi trước, đơn vị đi sau.** Bóng dáng, dáng đứng, trang phục, đạo cụ, trò nghịch khi đứng yên lấy từ con người đó: tính cách, thói quen, điều họ giấu. Hỏi "người này là ai" trước khi hỏi "người này học ở đâu".
2. **Đơn vị chỉ để lại màu và một chút đặc điểm.** Màu nhận diện của đơn vị có mặt rõ trên người (An thuộc HAMIC nên có đỏ), cộng tối đa một hai chi tiết gợi chuyên môn. Không biến nhân vật thành linh vật của khoa: không bắt buộc áo đồng phục, không chất đầy dụng cụ ngành. Tra màu ở `docs/art/08_nhan_vat_theo_don_vi.md`; phần bóng dáng và đạo cụ trong bảng đó chỉ là gợi ý, được đổi theo cá tính.
3. **Không vẽ logo, huy hiệu, chữ viết tắt thật lên người.**
4. **Hai người cùng đơn vị phải khác nhau rõ** vì họ là hai con người khác nhau, không phải vì đổi màu phụ.
5. **Tự mở ảnh chụp mà xem** trước khi báo xong. Mã chạy không lỗi không có nghĩa là hình đẹp.

## Bảy lỗi đã gặp và cách sửa

| Lỗi nhìn thấy | Nguyên nhân | Sửa |
|---|---|---|
| Màu không nói nhân vật thuộc đâu | Chọn màu theo sở thích | Màu đơn vị phải nhìn ra ngay ở cỡ thật (khoảng một phần tư hình trở lên), đặt ở chỗ hợp với người đó: áo, khăn, mũ, túi |
| Nhân vật như linh vật của khoa | Thiết kế từ đơn vị ra, không từ con người | Viết ba dòng về tính cách trước; mỗi món trên người phải trả lời được "vì sao NGƯỜI NÀY mang nó" |
| Điểm nhấn biến mất sau khi đổi màu áo | Màu nhấn trùng tông màu chủ đạo | Màu nhấn phải khác tông và sáng hơn (áo đỏ → nhấn vàng, kem); chỉ một điểm nhấn |
| Mặt phẳng, vuông | Đầu là một hình chữ nhật một màu | Bóng 1 px dưới mái tóc, mũi nhô 1 px về hướng nhìn, bo hai góc cằm, mắt hai tầng màu, má hồng lệch về phía trước |
| Hình chìm vào nền tối | Viền mực và tóc, quần cùng độ sáng với nền | Tóc và chân sáng hơn nền ít nhất hai bậc; thêm viền sáng 1 px ở mép trên khi nền tối |
| Chân dính thành một khối | Hai chân, váy, giày cùng màu tối | Tách bằng độ sáng: da, tất sáng, giày màu; chân sau tối hơn chân trước một bậc |
| Chạy như trượt | Thân không nhún, chỉ chân đổi | Thân nảy 2 px theo chu kỳ 4 khung (nhún, lên, đỉnh, xuống); nghiêng thêm khi chạm đất; tay vung rộng hơn chân; tóc, váy, dải phụ trễ một khung |
| Hiệu ứng thành cục | Vẽ hiệu ứng trước khi viền mực, hoặc độ đục cao | Bụi, vệt chém, dư ảnh vẽ sau bước viền, không viền; dư ảnh đục 8–30% |

## Thứ tự làm một nhân vật

1. **Bóng đen trước.** Vẽ hình một màu ở cỡ thật. Chưa nhận ra đầu, vũ khí, hướng nhìn thì chưa tô màu.
2. **Ba mảng độ sáng:** sáng (da, tất, giấy), giữa (màu đơn vị), tối (tóc, váy, viền). Nheo mắt vẫn thấy ba mảng.
3. **Một thứ trễ nhịp** (dải giấy, tóc, vạt áo, dây) để đứng yên vẫn có chuyển động.
4. **Bốn hoạt ảnh thử:** đứng, chạy, một đòn, một lần né. Đòn chia đúng startup / active / recovery lấy từ `content/combat/moves.json`: lấy đà ngược hướng, khung trúng giữ nguyên tư thế, hồi chậm dần.
5. **Lượng tử thời gian:** tính tư thế mỗi 4–6 tick, không nội suy từng tick; nội suy mượt làm mất chất pixel.
6. **Chụp trên cả nền tối `#151b3a` và nền giấy `#f3ead7`**, ở 1× trong một cảnh thật có địch và tín hiệu nguy hiểm.

## Kiểm trước khi báo xong

- Bóng đen khác mọi nhân vật đã có.
- Đứng cạnh đồng đội hay đối thủ cùng màu đơn vị vẫn tách được bằng bóng dáng và màu phụ.
- Không phân biệt hai nhân vật chỉ bằng đỏ và xanh lá.
- Chân không trượt quá 1 px khi đứng.
- Hình bao trùm hộp va chạm trong `content/combat/fighters.json`.
- Đã ghi chỗ còn xấu, không giấu.

## Giới hạn

Hình dựng từ khối pixel đơn giản kém chi tiết hơn tranh vẽ tay. Màn tiêu đề, chân dung thoại, ảnh nền lớn nên để PNG vẽ tay.
