# Bảng đếm hình

Sinh bởi `npm run gfx:atlas` lúc 08:49:04 25/12/2026. Đừng sửa tay.

- **Hình**: một nhân vật, một món, một viên gạch; xét theo dáng đại diện (đứng yên hoặc hình gốc).
- **Khóa**: từng dáng, từng trạng thái trong `assets/gfx/inventory.json`.
- **Mượn**: chưa có tệp riêng, game dùng dáng khác của hình mới. **Chưa có**: không có tệp và cũng không có hình mã riêng.

| Nhóm | Hình | Mới | Mượn | Cũ | Chưa có | Khóa | Khóa mới | Khóa còn lại | trong đó tùy chọn |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| Nhân vật chơi được | 13 | 13 | 0 | 0 | 0 | 629 | 613 | 16 | 16 |
| Người trong truyện (chân dung cast, NPC) | 54 | 54 | 0 | 0 | 0 | 98 | 98 | 0 | 0 |
| Quái (kể cả bản nhỏ .small) | 20 | 20 | 0 | 0 | 0 | 192 | 192 | 0 | 0 |
| Trùm phụ | 5 | 5 | 0 | 0 | 0 | 64 | 64 | 0 | 0 |
| Trùm (pha 1 và pha 2) | 6 | 6 | 0 | 0 | 0 | 108 | 105 | 3 | 3 |
| Đạn, vật trong khu, cửa | 115 | 115 | 0 | 0 | 0 | 217 | 217 | 0 | 0 |
| Đồ cạnh điểm tương tác | 59 | 59 | 0 | 0 | 0 | 59 | 59 | 0 | 0 |
| Dụng cụ và nâng cấp | 36 | 36 | 0 | 0 | 0 | 36 | 36 | 0 | 0 |
| Biểu tượng và khung giao diện (game chưa gọi) | 28 | 20 | 0 | 7 | 1 | 28 | 20 | 8 | 1 |
| Tín hiệu nguy hiểm | 8 | 8 | 0 | 0 | 0 | 8 | 8 | 0 | 0 |
| Gạch nền từng theme | 36 | 36 | 0 | 0 | 0 | 36 | 36 | 0 | 0 |
| Nền từng theme (thu nhỏ một nửa) | 38 | 38 | 0 | 0 | 0 | 38 | 38 | 0 | 0 |
| **Tổng** | 418 | 410 | 0 | 7 | 1 | 1513 | 1486 | 27 | 20 |

## Khóa chưa có hình mới

### Nhân vật chơi được

- `actor/an` thiếu 4/53: getup, tag_in, tag_out, parry
- `actor/quang` thiếu 4/44: getup, tag_in, tag_out, parry
- `actor/linh` thiếu 4/44: getup, tag_in, tag_out, parry
- `actor/son` thiếu 4/44: getup, tag_in, tag_out, parry

### Người trong truyện (chân dung cast, NPC)

Đủ.

### Quái (kể cả bản nhỏ .small)

Đủ.

### Trùm phụ

Đủ.

### Trùm (pha 1 và pha 2)

- `boss/boss.gt` thiếu 3/31: thrust_bridge.startup, thrust_bridge.active, thrust_bridge.recovery

### Đạn, vật trong khu, cửa

Đủ.

### Đồ cạnh điểm tương tác

Đủ.

### Dụng cụ và nâng cấp

Đủ.

### Biểu tượng và khung giao diện (game chưa gọi)

- `icon/interact.look`
- `icon/interact.talk`
- `icon/interact.pick`
- `icon/interact.place`
- `icon/interact.hold`
- `icon/interact.leave`
- `icon/interact.sign`
- `ui/panel`

### Tín hiệu nguy hiểm

Đủ.

### Gạch nền từng theme

Đủ.

### Nền từng theme (thu nhỏ một nửa)

Đủ.
