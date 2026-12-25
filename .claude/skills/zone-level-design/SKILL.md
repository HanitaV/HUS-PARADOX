---
name: zone-level-design
description: Dùng khi thêm hoặc sửa mảnh, khu rộng trong content/zones của HUS PARADOX, khi khu rộng mà rỗng, đi lạc, có chỗ nhảy không tới hoặc rơi xuống không lên được, khi bí mật không ai tìm ra, hoặc khi check-zones báo lỗi.
---

# Thiết kế mảnh và khu rộng

> Skill **tự soạn** của dự án HUS: PARADOX.

Khung khu dựng tay, đoạn nối ghép theo seed. Người thiết kế quyết định **thứ tự và lý do**; máy chỉ chọn mảnh.
Câu hỏi cho từng ô: *người chơi tới đây để làm gì, và lúc rời đi thì khác gì?*

## Khi nào nạp / không nạp

- **Nạp:** viết `content/zones/chunks.<theme>.json`, `content/zones/<scope>.json`; đặt điểm mốc, nhánh, quầy, lối tắt.
- **Không nạp:** cảnh phía sau cánh cửa → `interactive-scene-conversion`. Số máu, mật độ địch theo mức → `difficulty-tuning`.
  Nền và vật khó đọc → `pixel-art-readability`. Đồ thị truyện không tới kết → `route-qa`.

## Đầu vào cần có

1. `docs/STORY_BIBLE.md` §11 và `src/contract/zone.ts`.
2. Phòng truyện của scope (`content/rooms/<scope>.json`) và thứ tự phải đi qua.
3. Thư viện mảnh cùng theme. Mẫu nên đọc: `chunks.archive.json` + `content/zones/a.json`.
4. Sơ đồ khu đã dựng: `docs/design/zones_*.md` (bảng điểm mốc → truyện, cờ `<scope>.khu.<nút>`).
5. Quái và vật dùng được: `enemies.json`, `enemies_ext.json`, `objects.json`, `tools.json`.

## Số đo phải nhớ

| Thứ | Số | Nguồn |
|---|---|---|
| Ô | 480×270, mỗi mảnh đúng một ô | `CELL_W`, `CELL_H` |
| Mặt sàn | y = 236; khối sàn `{"y":236,"h":34}` | `FLOOR_Y` trong `assemble.ts` |
| Bậc cao nhất | **42** px. Thang bậc quen dùng: 236 → 194 → 152 → 110 | `MAX_STEP` trong `nav.ts` |
| Hố rộng nhất | **54** px khi hai mép bằng nhau; nhảy lên hơn 20 px thì chỉ còn khoảng 40 | `MAX_GAP`, `hop()` |
| Ống leo dọc | x 192–288. Cần sàn bên dưới, không khối đặc nào lấn vào (chừa thêm 10 px mỗi bên) | `SHAFT_X`, `SHAFT_W` |
| Lối ngang | sàn phủ 40 px đầu ô (`l`) và 40 px cuối ô (`r`) | `check.ts` |
| Đường chính | 6–10 ô | bible §11, `checkLayout` |
| Mỗi nhánh | 3–6 ô, tính cả ô nối | như trên |

Số đo tính cho người nhảy **thấp nhất**. Đừng thử bằng nhân vật nhảy cao rồi kết luận là tới được.

## Vai của ô

| `role` | Lý do để tới | Bắt buộc |
|---|---|---|
| `entry` | mốc an toàn, nơi tỉnh lại | slot `spawn`, không địch ngay mép |
| `path` | địch, vật nhặt, một thế địa hình | ít nhất một slot ngoài `spawn` |
| `landmark` | cửa vào cảnh truyện | slot `door`, `outcome` `door.<id>`, `labelKey` |
| `secret` | thưởng, Easter egg, nhiệm vụ phụ | dấu hiệu nằm **ở ô trước đó** |
| `shop` | đổi đồ, nghỉ | slot `door`, không địch |
| `shortcut` | rút đường cho vòng sau | slot `door`; mở từ phía trong, giữ qua vòng lặp |
| `exit` | sang trùm hoặc khu kế | slot `door`, `outcome` `exit.<id>` |

## Quy trình

1. **Vẽ đồ thị trước, chưa đụng hình học.** Một dòng: `entry → A → B → C → exit`, rồi treo nhánh. Điểm mốc giữ đúng thứ tự truyện
   bằng `needFlag` + `lockedKey`; xong thì `hideFlag`.
2. **Đặt nhánh theo cảm xúc của điểm mốc cha.** Nhánh đầu ngắn và dễ thấy để dạy rằng rẽ là có quà. Nhánh khó đặt sau.
   Nhánh nào cũng `optional: true`; đường tới `exit` không cần nhánh, đồng đội hay mở khóa.
3. **Chọn một cơ chế địa hình cho khu** (bảng dưới). Dạy ở ô không địch, dùng lại có địch, rồi vặn một lần gần cuối.
4. **Đặt `gap`.** Hai điểm mốc nặng chữ cần ít nhất một ô `path` xen giữa. Hai cảnh cùng một mạch thì để sát nhau.
5. **Dựng mảnh.** Mỗi mảnh `path` là **một** câu hỏi di chuyển hoặc đánh. Mở càng nhiều cạnh (`lrud`) càng dễ ghép.
6. **Ghi lý do tới** cho từng mảnh và từng nút (mẫu ở "Đầu ra").
7. **Chạy kiểm**, sửa, rồi **đi tay** ít nhất hai seed.

## Cơ chế địa hình riêng

Ảnh chụp 24/12/2026. Lúc soạn, **chỉ kệ cuốn chạy trong sim**; các `hazard.*` khác mới có vị trí trong mảnh, chưa có mã.
Đọc `docs/design/zones_*.md` và `src/sim/zone/` để biết cái nào đã chạy trước khi dựa vào nó:

| Theme | Đang có trong mảnh | Câu hỏi nó đặt cho người chơi |
|---|---|---|
| `archive` | kệ cuốn + tay quay (`gates`, `crank:<n>`) | mở lối nào trước, địch ở bên nào kệ |
| `t1` | đèn chập chờn `hazard.t1.den_chap_chon` | đi lúc nào |
| `signal` | quạt gió lên/trái/phải, lưới rung | gió giúp hay cản |
| `print1995` | băng chuyền trái/phải | đứng yên thì trôi về đâu |
| `cache` | ngăn kéo `hazard.cache.ngan_keo` | bậc này lúc nào còn |
| `class1993` | hàng đèn, vùng tối | đứng chỗ sáng nào |
| `farewell1995` | ghế gấp | ghế nào chịu được |

- Một khu một cơ chế chính. Khu mới thì cơ chế mới; mang lại cơ chế cũ chỉ để gợi nhớ có chủ đích.
- Mảnh phải đi qua được khi cơ chế chưa chạy hoặc đứng yên. Gió, đèn, ghế chỉ giúp hoặc làm chậm, không phải lối duy nhất.
- Cơ chế phải dùng được cho **cả hai phía**: người chơi lợi dụng được, địch cũng bị ảnh hưởng.
- Kệ cuốn cần tay quay ở cả hai phía. Thiếu một phía là người chơi tự nhốt mình.

## Nhịp căng – nghỉ

- Đọc đường chính như một câu: *nghỉ, thử, căng, nghỉ, căng hơn, mốc*. Không quá ba ô có địch liên tiếp.
- Mỗi thư viện cần vài mảnh nghỉ. `chunk.archive.kho_im` không địch, `weight: 0.4` để thưa. Ô nghỉ vẫn có lý do: vật nhặt, loa, hòm phiếu.
- Địch xếp theo độ sâu: cùng `tag`, mục trước là nông, mục sau là sâu. Loại quái mới ra mắt một mình trước khi đi cặp.
- Ngay trước cửa điểm mốc không đặt địch chắn cửa: người chơi vừa thở vừa vào cảnh.

## Bí mật có dấu hiệu

Trước khi đặt một ô `secret`, viết xong câu: **"Người chơi có thể nghi vì thấy…"**. Không viết được thì bỏ bí mật ấy.

- Dấu hiệu là vật, tiếng hoặc chỗ lệch nhịp trên đường chính; không phải mũi tên, không phải chữ "bí mật ở đây".
- Dấu hiệu nằm ở ô nối trước đó. Đường ghép theo seed nên đừng dựa vào "bên trái cái tủ thứ hai".
- Phần thưởng giữ ít nhất một trong ba: đổi cách chơi, thêm một chi tiết truyện, mở đường. Chỉ có tiền là yếu.
- Bỏ lỡ được. Không khóa kết, không ai nhắc "bạn đã bỏ sót".

## Đường cho người chậm

- Đường chính không có cú nhảy ở đúng giới hạn 42/54. Để dành số tối đa cho nhánh tùy chọn.
- Rơi thì mất ít: có bậc quay lại, không phải đi lại cả ô.
- Không đo giờ trên đường chính. Vật chuyển động phải có chỗ đứng chờ an toàn nhìn thấy hết một chu kỳ.
- Cửa đã xong thì đi qua được ngay (`hideFlag`). Vòng sau có lối tắt.
- Cửa khóa luôn nói lý do ngắn: "Phòng đọc còn dở việc", không phải "Chưa mở khóa".

## Kiểm bằng công cụ

```bash
npm run check:zones                          # mọi khu, 50 seed; thoát 1 khi có lỗi
npx tsx tools/check-zones.ts --seeds 200     # trước khi báo xong
npx vitest run tests/sim/zone.test.ts        # bot đi khu mẫu, cửa khóa, lối tắt, kệ cuốn
npx tsx tools/check-content.ts
```

Công cụ kiểm lần lượt với cờ truyện tắt và bật (mảnh có `needFlag`). Một dòng kết quả thật:

```text
zone.a.luu_tru: 50 seeds | cells 20..26 | main 8..10 | branches 3..4 | empty 0.0% | retries max 8
```

| Báo | Nguyên nhân thường gặp |
|---|---|
| `main path has N cells, want 6..10` | tổng `gap` của đường chính quá rộng hoặc quá hẹp |
| `branch has N cells, want 3..6` | nhánh thiếu ô nối: tăng `gap` hoặc treo thêm một `secret` ở cuối |
| `N cells give no reason to visit` | mảnh chỉ có hình học, không slot |
| `… is out of reach` | bậc > 42, hố > 54, hoặc trần thấp hơn thân người |
| `N surfaces have no way back` | hố bẫy: xuống được mà không lên được |
| `gap wider than 54` | hai khối sàn cách nhau quá xa |
| `solid inside the shaft` | khối đặc lấn vào x 182–298 của mảnh mở `u`/`d` |
| `gate N needs a crank on both sides` | thiếu tay quay một phía kệ |
| `no layout for seed …` | thư viện thiếu mảnh mở đúng cạnh cho vai ấy: thêm mảnh `lrud` |

`retries max` cao dần (vài chục) là dấu hiệu thư viện sắp không đủ mảnh. Sửa trước khi nó thành lỗi.

## Ví dụ từ dữ liệu

**Mảnh**

- **ĐẠT** — `chunk.archive.ke_cuon`: kệ chắn giữa ô, hai tay quay hai bên (x 180 và 300), địch đứng sau kệ (x 370), vật nhặt trên kệ sách
  bên này (y 194). Người chơi thấy địch trước, tự chọn lúc mở.
- **CHƯA ĐẠT** (tự đặt): cũng kệ ấy nhưng một tay quay, địch đứng sát kệ phía người chơi, vật nhặt ở y 140. Kẹt khi quay lại, ăn đòn lúc đang quay, vật không với tới.

**Nhánh**

- **ĐẠT** — `zone.a.luu_tru`: sau `hanh_lang_kho` rẽ sang `ban_doc`, cuối nhánh là `secret_so_muon`. Quanh bàn đọc có sổ mượn,
  nên "góc sổ mượn cũ" là chỗ người tò mò sẽ đi tiếp. Lối tắt treo ở `hai_ban`, gần cuối khu, nên mở được nó là rút đúng đoạn đã thuộc.
- **CHƯA ĐẠT** (tự đặt): năm ngõ cụt giống nhau, ngõ nào cũng 8–12 trang nháp. Sau ngõ thứ hai người chơi thôi rẽ.

**Khu đổi vì việc người chơi làm**

- **ĐẠT** — `chunk.archive.gia_da_tra` chỉ hiện khi `a.side.ba_to` bật: trả đúng ba tờ thì vòng sau trên giá có những tờ ấy.

## Lỗi thường gặp

- Dựng mảnh đẹp nhưng chỉ mở `l`, `r`: thư viện nhanh chóng không ghép nổi nhánh dọc.
- Nhét hai câu hỏi vào một mảnh (vừa băng chuyền vừa địch bay vừa kệ khóa).
- Dùng `chunkId` cho mọi điểm mốc: mất độ đa dạng. Chỉ ép mảnh khi địa hình là một phần của cảnh (`san_khau`, `hai_ban`).
- Đặt manh mối **bắt buộc** (`ev.two_clocks`…) trong nhánh tùy chọn.
- Theme 1993/1995 có vật lệch thời. Xem `vi-dialogue-editor/thap-nien-90.md`.
- Chép bố cục khu của game khác. Chỉ mượn cấu trúc (bible §11).

## Checklist

- [ ] `check-zones --seeds 200` và `check-content` đạt; đã dán kết quả thật.
- [ ] Mỗi mảnh, mỗi nút có một câu "lý do tới". Không hai nhánh cùng một lý do.
- [ ] Khu có một cơ chế địa hình riêng, dạy trước khi thử thách.
- [ ] Mỗi bí mật có câu "có thể nghi vì thấy…".
- [ ] Đường chính đi được không cần nhánh, đồng đội, mở khóa, cú nhảy sát giới hạn.
- [ ] Mỗi cửa có nhãn; cửa khóa có lý do; nhãn ≤ 32 ký tự và nằm trong `locales/vi/content/zones.json`.
- [ ] Đã đi tay hai seed khác nhau, hoặc ghi "chưa đi tay".

## Đầu ra

1. JSON mảnh và khu.
2. Bảng `nút/mảnh · vai · lý do tới · căng hay nghỉ · dấu hiệu (nếu là bí mật)`.
3. Kết quả lệnh, seed đã đi tay, điều chưa thử.

## Giới hạn

Công cụ chứng minh **tới được**, không chứng minh **đáng tới**. Mật độ, nhịp và độ dễ lạc là giả thuyết cho tới khi có người chơi thật.
