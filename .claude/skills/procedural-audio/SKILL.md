---
name: procedural-audio
description: Dùng khi thêm, đặt hàng hoặc duyệt âm thanh, nhạc của HUS PARADOX, khi hai tín hiệu nghe giống nhau, đòn tới mà không nghe báo, tiếng nghe như bíp máy hoặc chói tai, cue mới không kêu hay thiếu phụ đề, hoặc khi có ý định dùng giọng người, tệp thu, tiếng của Hà.
---

# Âm thanh tổng hợp bằng mã

> Skill **tự soạn** của dự án HUS: PARADOX.

Mọi tiếng trong game là **dữ liệu**: bản vá trong `content/audio/*.json`, `src/audio` đọc và tổng hợp bằng Web Audio. Không có tệp thu.
Thứ tự ưu tiên khi tranh chỗ: **tín hiệu nguy hiểm → phản hồi việc người chơi làm → chuyện kể → nền và nhạc**.

## Khi nào nạp / không nạp

- **Nạp:** cue mới cho cảnh hoặc sim, chỉnh tín hiệu, duyệt tiếng, viết yêu cầu âm cho người khác.
- **Không nạp:** tín hiệu nghe rõ mà nhìn không ra → `pixel-art-readability`. Đòn báo quá ngắn → `game-feel-frame-data`, `difficulty-tuning`.
  Đặt khoảng lặng trong cảnh → `storyboard-beats`.

`src/audio/**`, `locales/vi/subtitles/sfx.json` thuộc chủ APP; `sub.<scope>.*` thuộc writer của scope (`docs/CONTRACT.md` §2).

## Đầu vào cần có

1. `docs/design/audio.md` nếu đã có: tài liệu ấy thắng skill này. Lúc soạn skill, `sfx.json` trỏ tới nó nhưng tệp chưa có, và phần âm còn đang được viết.
2. `src/audio/patch.ts` (kiểu `Patch`, `Layer`, `checkPatch`, `MAX_SECONDS`), `src/audio/sounds.ts` (cách tra ID).
3. Việc gây ra tiếng: vật gì, chất liệu gì, xa hay gần, ai làm.
4. Tiếng đang kêu cùng lúc.

## Đường đi của một tiếng

| Nguồn | ID | Tra ở đâu | Phụ đề |
|---|---|---|---|
| Sim | `cue.sim.<ten>`, `sig.*` | `sfx.json` → `patches.<ten>` | `sub.sim.<ten>`; tín hiệu là `sub.sim.sig_<ten>` |
| Giao diện | `ui.<ten>` | `patches` | không, trừ khi mang tin |
| Cảnh truyện (`Stage.cue`) | `cue.<scope>.<ten>` | `story` → tên chất liệu → `materials` | `sub.<scope>.<ten>` |

ID chưa khai thì phát tiếng công tắc và cảnh báo trong console: nghe thấy "tạch" lạ là đang thiếu bản vá.
Cue truyện dùng lại **chất liệu** (`giay`, `ghe`, `bang_quay`…) trước khi tạo mới. Hai cảnh cùng giấy can thì cùng một thứ giấy.

## Tám tín hiệu phải phân biệt bằng tai

Khác nhau ở **ít nhất hai** trong bốn trục: nhịp, chất tiếng, độ cao, hướng trượt. Chỉ khác độ cao thì hỏng: loa nhỏ và tai khác nhau làm mất nó.

| Tín hiệu | Nghe như (theo bản vá hiện có) | Nhịp | Người chơi phải nghĩ |
|---|---|---|---|
| `sig.strike` | một tiếng gõ gỗ gọn, 780 Hz | 1 | đỡ hoặc né |
| `sig.unblockable` | hai tiếng rè trầm, 118 Hz | 2, chậm | đừng đỡ |
| `sig.parryable` | một tiếng ngân kim loại cao, trong | 1, ngân dài | canh đỡ |
| `sig.zone` | tiếng xì dâng dần, không có nốt | dâng liền | rời chỗ này |
| `sig.certain` | ba tiếng vuông gắt, **đều** | 3, đều | chắc chắn trúng |
| `sig.probable` | lách cách như xúc xắc, **không đều** | 5, lệch | có thể trúng |
| `sig.safe` | hai nốt êm đi lên | 2, mềm | đứng đây được |
| `sig.objective` | hai tiếng gọi rung | 2, đều | giữ lấy cái này |

Cặp dễ lẫn, luôn nghe cạnh nhau: `certain` ↔ `probable` (đều với lệch) · `unblockable` ↔ `objective` (cùng hai tiếng) ·
`parryable` ↔ tiếng `parry` thành công (cùng họ kim loại: báo với kết quả).

Luật riêng của tín hiệu:

- `prio: 3`: không bao giờ bị cướp chỗ. Kêu thì nhạc tự dìm xuống. Không lệch cao độ khi lặp lại.
- Không dùng chất tiếng của tín hiệu cho việc khác. Một tiếng bíp trang trí giống `sig.certain` là một lời nói dối.
- Không dùng độ to để phân biệt mức nguy hiểm.
- Bật "giảm âm chói" (hạ dải trên 2,6 kHz 12 dB), gộp mono, và loa điện thoại: vẫn phải tách được đủ tám.

## Âm báo đi trước đòn

- Sim phát `telegraph` lúc **bắt đầu** báo trước; tiếng phải kêu ngay lúc ấy, không đợi đòn ra.
- Báo trước ngắn nhất là 24 tick = **400 ms** (`MIN_WARN`). Người chơi cần nhận ra tín hiệu trong khoảng 150–200 ms đầu để còn kịp làm gì đó.
  Con số này là giả thuyết thiết kế, chưa đo.
- Nghĩa nằm ở **đầu** âm. Đuôi ngân dài được (trần 0,6 s cho tín hiệu), nhưng đuôi không mang tin.
- Tiếng dâng chậm là chỗ hay hỏng: `sig.zone` hiện mất 0,16 s mới tới đỉnh (đã rút từ 0,32 s). Cần nghe thử trong trận trước khi kết luận.
- Tiếng trúng đòn khác hẳn tiếng báo, để tai biết "sắp" với "đã".

## Không giọng người, không tiếng Hà

- **Không tổng hợp giọng người.** Không dùng TTS, không tệp thu, không `voiceId`. `src/audio/ha-silent.test.ts` chặn các đường ấy.
- **Hà không bao giờ có tiếng.** Bản thu của Hà là thứ cả truyện tranh cãi. Lời Hà trên băng chỉ hiện bằng chữ; cue đi kèm dòng của Hà chỉ là tiếng máy:
  tin tới, băng quay, tiếng rút dây.
- Đám đông gợi bằng **vật quanh người**: lớp cười là tiếng gõ bàn, ghế xô, một lớp nhiễu mỏng (`lop_dong`), và phụ đề "(Cả lớp cười ầm)".
- Hơi thở dùng nhiễu qua băng (`hoi_bang`), chỉ cho người đã đồng ý được nghe, như Duy. Không bao giờ gắn vào cảnh có Hà.
- Không giả tiếng nói bằng tiếng bíp theo chữ cho nhân vật.

## Phụ đề âm

- Tắt tiếng vẫn chơi và hiểu truyện được. Tín hiệu nguy hiểm luôn có phụ đề **và** hình.
- Trong ngoặc, ngắn, tả **tiếng** rồi mới tới nghĩa nếu cần quyết định: "(Hai tiếng rè: đòn không đỡ được)".
- Phụ đề là lời thoại: không tiết lộ điều người chơi chưa biết. "(Tiếng Hà rút dây)" trước `ev.ha_left_by_choice` là lộ; "(tiếng rút dây)" thì không.
- Âm dày trong trận (đòn thường, tiếp đất) không ghi phụ đề, vì chỉ hiện được ba dòng một lúc. Danh sách ở `NO_CAPTION` trong `sim-audio.ts`.

## Im lặng cũng là âm

Trường `duck` dìm nhạc trong một khoảng; chất liệu `im` không có lớp nào mà vẫn dìm nhạc 1,6 s. Dùng cho mic bị rút, đèn tắt, câu vừa trúng.
Bản dựng của An ghét khoảng lặng nên đã xóa chúng. Mỗi lần game im đúng lúc là một lần nói ngược lại An.

## Quy trình

1. **Tả bằng vật**: "thước gỗ đặt xuống bàn gỗ", không phải "tiếng cảnh báo hay hay".
2. **Tìm chất liệu có sẵn** trong `materials`. Có rồi thì chỉ thêm một dòng trong `story`.
3. **Dựng từ va chạm**: một xung `noise` rất ngắn qua `res` (bộ cộng hưởng) cho gỗ, kính, kim loại; `crackle` cho giấy, phấn; sóng thuần chỉ để thêm thân.
4. **Đặt `prio` và độ dài**: sfx ≤ 1,6 s, truyện ≤ 4 s, nền `prio: 0`.
5. **Viết phụ đề** cùng lúc, chưa để sau.
6. **Kiểm máy**, rồi **nghe trong cảnh thật**, có nhạc, có tiếng khác. Nghe riêng lẻ tiếng nào cũng hay.
7. Tín hiệu thì qua phép thử tai bên dưới.

### Phiếu đặt hàng một âm

```text
ID · dùng ở nút/đòn nào:
Vật, chất liệu, động tác:
Phải khác hẳn tiếng nào:
Độ dài · prio · có dìm nhạc không:
Phụ đề (key + câu):
Người chơi biết gì ở thời điểm này:
Trạng thái: đề xuất / đã nghe trong cảnh / chờ duyệt:
```

## Phép thử tai cho tám tín hiệu

1. Phát từng tín hiệu một lần, nói nghĩa. Sau đó phát 24 lượt xáo trộn (mỗi loại ba lần), người nghe không nhìn màn hình, gọi tên.
2. Ghi ma trận nhầm: gọi sai thành gì. Một cặp nhầm từ hai lần trở lên thì sửa cặp ấy.
3. Lặp lại khi có nhạc và tiếng đánh; lặp lại trên loa điện thoại.

Máy và mô hình ngôn ngữ **không nghe được**. Đọc số trong JSON chỉ cho biết hai bản vá khác nhau trên giấy.

## Ví dụ

- **ĐẠT** — `cue.pro.cuoi_truoc` dùng `lop_dong` + "(Cả lớp cười ầm)". Không có tiếng cười giả nào, người chơi vẫn nghe ra cả lớp.
- **ĐẠT** — `go_hut`: gõ ở 0 · 0,25 · 0,5 · *(hụt)* · 1 · 1,25 giây. Trùm Xác suất thống kê có mặt trước khi hiện hình.
- **CHƯA ĐẠT** (tự đặt): "Đòn nguy hiểm thì tăng `sig.strike` lên cao một quãng tám." Chỉ khác độ cao, và trông như cùng một lời dặn.
- **CHƯA ĐẠT** (tự đặt): dùng dịch vụ sinh giọng đọc cho tin nhắn của Hà "để cảm động hơn". Vi phạm điều Hà yêu cầu trong truyện lẫn luật dự án.

## Kiểm

```bash
npx vitest run src/audio          # có test chặn tiếng Hà; test bản vá nếu đã có
npx tsx tools/check-strings.ts    # phụ đề
npx tsc --noEmit
```

## Lỗi thường gặp

- Mọi thứ thành tiếng bíp vì chỉ dùng sóng vuông/tam giác, không có xung và cộng hưởng.
- Thêm cue trong cảnh mà quên dòng `story` hoặc quên phụ đề.
- Chỉnh `gain` cho tiếng mình đang làm to lên, thay vì hạ thứ đang che nó.
- Dùng `Math.random()` khi dựng âm: ngẫu nhiên trong âm phải có seed (`seeded`).
- Lấy mẫu âm của game khác, hoặc giai điệu nhận ra được.

## Checklist

- [ ] Tám tín hiệu còn khác nhau ở ít nhất hai trục; đã nghe các cặp dễ lẫn.
- [ ] Tín hiệu kêu lúc bắt đầu báo trước; nghĩa nằm ở đầu âm.
- [ ] Mỗi cue có bản vá và phụ đề; phụ đề không lộ truyện.
- [ ] Không giọng người, không tệp thu, không tiếng Hà.
- [ ] Đã nghe trong cảnh thật, hoặc ghi "chưa nghe".

## Đầu ra

Bản vá JSON, dòng `story`, phụ đề, phiếu đặt hàng đã điền, ma trận nhầm (nếu là tín hiệu), điều chưa nghe được.

## Giới hạn

Người nghe thật mới duyệt được âm. Chưa ai nghe thì trạng thái là **đề xuất**, kể cả khi mọi test đều đạt.
