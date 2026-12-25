# Skill nội bộ của HUS: PARADOX

Mười bốn skill **tự soạn** cho dự án, cấp dự án (`.claude/skills/`). Không cài gì vào môi trường toàn cục, không phụ thuộc plugin ngoài.
Soạn ngày 24/12/2026. Trạng thái: chờ duyệt.

## Nguyên tắc: nạp theo việc, không bật đồng loạt

1. Mỗi lần làm một việc chỉ nạp skill của việc đó. Đang viết thoại thì không cần skill combat.
2. Tệp phụ chỉ mở khi `SKILL.md` bảo mở. `thap-nien-90.md` không cần cho cảnh hiện tại.
3. Ba skill thoại đi **nối tiếp**: dựng cảnh (`subtext-scene-acting`) → sửa giọng (`vi-dialogue-editor`) → soát (`table-read-continuity`).
   Cảnh dài toàn chữ thì đổi thành cảnh chơi trước (`interactive-scene-conversion`), rồi dựng khung (`storyboard-beats`), sau cùng mới sửa giọng.
4. Khi skill lệch với đề bài, `docs/STORY_BIBLE.md` hoặc `docs/CONTRACT.md` thì tài liệu gốc thắng; sửa lại skill.
5. Số liệu và cờ lệnh trong skill là ảnh chụp ngày soạn. Đọc lại JSON và công cụ trước khi dẫn.

## Bảng 14 skill

| Skill | Khi nào dùng | Tệp chính |
|---|---|---|
| **Truyện và thoại** | | |
| `subtext-scene-acting` | Dựng hoặc viết lại cảnh thiếu ý ngầm | `content/story/<scope>.json`, `content/characters/voices.json` |
| `vi-dialogue-editor` | Viết/sửa câu thoại, xưng hô, giọng thời kỳ | `locales/vi/**` · phụ: `xung-ho.md`, `thap-nien-90.md` |
| `table-read-continuity` | Soát trọn cảnh/tuyến trước duyệt, sau khi nhận patch | `content/story/`, `locales/vi/dialogue/` |
| `loop-narrative` | Viết thứ gặp lại sau khi gục; giữ/mất qua vòng; sổ manh mối | `locales/vi/content/loop.json`, `clues.json`, cảnh `*.gap_lai`, `content/meta/clues.json` |
| **Cảnh và màn chơi** | | |
| `interactive-scene-conversion` | Cảnh dài toàn chữ; thao tác tay, phòng khám phá, nhiệm vụ phụ, Easter egg | `interactions.<scope>.json`, `missions.<scope>.json` · phụ: `do-tuong-tac.mjs` |
| `storyboard-beats` | Dựng khung, nhịp, khoảng lặng, kiểu khung thoại, đoạn vào trùm | `Stage` trong `src/contract/story.ts`, `src/render/scene.ts` |
| `zone-level-design` | Viết mảnh, khu rộng, nhánh rẽ, bí mật | `content/zones/`, `src/contract/zone.ts`, `tools/check-zones.ts` |
| **Trận đấu** | | |
| `game-feel-frame-data` | Chỉnh cảm giác một đòn, né, parry | `content/combat/moves.json`, `rules.json` |
| `tag-balance` | Cân bằng đổi người, năng lượng, ca biên, playtest cặp | `content/combat/rules.json` |
| `difficulty-tuning` | Chỉnh bốn mức khó, ba mức AI; đo bằng bot | `content/combat/difficulty.json`, `src/sim/difficulty.ts` |
| **Hình và tiếng** | | |
| `pixel-art-readability` | Vẽ/duyệt sprite, nền, tín hiệu | `content/art/palette.json`, `src/render/` |
| `character-design-by-code` | Thiết kế/sửa nhân vật vẽ bằng mã; chọn màu theo đơn vị | `spikes/an_design/`, `docs/art/08_nhan_vat_theo_don_vi.md` |
| `procedural-audio` | Đặt hàng, duyệt âm và nhạc tổng hợp; tám tín hiệu; phụ đề âm | `content/audio/`, `src/audio/`, `locales/vi/subtitles/` |
| **Kiểm và bàn giao** | | |
| `route-qa` | Đổi đồ thị, save, khóa; trước khi báo xong | `tools/check-content.ts`, `tools/trace-routes.ts` |
| `handoff-prompts` | Giao việc cho Astra/Gemini, nhận lại | phụ: `mau-prompt.md` |

## Chi phí token (ước lượng)

**Đây là ƯỚC LƯỢNG, không phải số đo từ tokenizer thật.** Công thức: token ≈ số ký tự Unicode (NFC) / 3,2, làm tròn lên.
3,2 là giả định cho tiếng Việt có dấu; tỷ lệ thật khác nhau theo model và theo lượng mã, bảng trong tệp. Dùng để so skill với nhau, không dùng để tính tiền.

- **Luôn nạp**: `name` + `description`, có mặt trong mọi phiên dù không dùng tới skill (chưa kể phần bao của công cụ).
- **SKILL.md**: vào ngữ cảnh khi skill được gọi. **Tệp phụ**: chỉ khi `SKILL.md` bảo mở. `do-tuong-tac.mjs` thường chỉ chạy, không cần đọc.

<!-- do-token -->
| Skill | Luôn nạp: ký tự | ≈ token | SKILL.md: dòng | ký tự | ≈ token | Tệp phụ: dòng | ký tự | ≈ token | Nạp hết khi dùng ≈ token |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| `difficulty-tuning` | 269 | 85 | 163 | 7.987 | 2.496 | 0 | 0 | 0 | 2.496 |
| `game-feel-frame-data` | 191 | 60 | 106 | 4.986 | 1.559 | 0 | 0 | 0 | 1.559 |
| `handoff-prompts` | 198 | 62 | 102 | 4.769 | 1.491 | 38 | 2.484 | 777 | 2.268 |
| `interactive-scene-conversion` | 262 | 82 | 158 | 8.708 | 2.722 | 62 | 3.194 | 999 | 3.721 |
| `loop-narrative` | 278 | 87 | 175 | 9.185 | 2.871 | 0 | 0 | 0 | 2.871 |
| `pixel-art-readability` | 206 | 65 | 106 | 5.205 | 1.627 | 0 | 0 | 0 | 1.627 |
| `procedural-audio` | 279 | 88 | 161 | 8.558 | 2.675 | 0 | 0 | 0 | 2.675 |
| `route-qa` | 197 | 62 | 99 | 4.843 | 1.514 | 0 | 0 | 0 | 1.514 |
| `storyboard-beats` | 268 | 84 | 156 | 8.528 | 2.665 | 0 | 0 | 0 | 2.665 |
| `subtext-scene-acting` | 214 | 67 | 205 | 8.358 | 2.612 | 0 | 0 | 0 | 2.612 |
| `table-read-continuity` | 266 | 84 | 158 | 7.506 | 2.346 | 0 | 0 | 0 | 2.346 |
| `tag-balance` | 200 | 63 | 104 | 5.427 | 1.696 | 0 | 0 | 0 | 1.696 |
| `vi-dialogue-editor` | 227 | 71 | 169 | 7.981 | 2.495 | 196 | 10.212 | 3.192 | 5.687 |
| `zone-level-design` | 234 | 74 | 184 | 9.914 | 3.099 | 0 | 0 | 0 | 3.099 |
| **Tổng 14 skill** | 3.289 | 1.034 | 2.046 | 101.955 | 31.868 | 296 | 15.890 | 4.968 | 36.836 |
<!-- /do-token -->

Đo lại sau mỗi lần sửa skill: `npm run measure:skills -- --write`. Không thêm `--write` thì chỉ in bảng.

Chưa làm: so token đầu vào/đầu ra và số lỗi bỏ sót trên cùng một tác vụ khi có và không có skill (đề bài yêu cầu).

## 13 vai trò đạo diễn (đề bài §11) → skill/tài liệu

| Vai trò | Dùng | Còn thiếu |
|---|---|---|
| Creative director | `docs/STORY_BIBLE.md` §0 | Không có skill riêng, chủ đề đã chốt trong bible |
| Narrative director | bible §3, §6, §11 · `loop-narrative` · `route-qa` | |
| Historical researcher | bible §5 · `vi-dialogue-editor/thap-nien-90.md` · `docs/research/` | Nguồn thật và người xác nhận |
| Character director | `content/characters/voices.json` · `subtext-scene-acting` | |
| Quest director | `docs/CONTRACT.md` §6 · `interactive-scene-conversion` · `route-qa` | |
| Gameplay director | `game-feel-frame-data` · `tag-balance` · `difficulty-tuning` | Thử "bỏ qua thoại vẫn hiểu cách thắng" |
| Level director | `zone-level-design` · `src/contract/zone.ts` · `pixel-art-readability` | Người chơi thật đi thử khu |
| Cinematic director | `storyboard-beats` · `subtext-scene-acting` · bible §5 | Phép thử tắt lời với người khác |
| Art director | `pixel-art-readability` · `handoff-prompts` | |
| Sound director | `procedural-audio` · CONTRACT §3 (phụ đề) | Người thật nghe thử tám tín hiệu |
| Dialogue director | `vi-dialogue-editor` · `subtext-scene-acting` · `table-read-continuity` | Người Việt thật đọc vai |
| Continuity editor | `table-read-continuity` · bible §4 | |
| Playtest director | phiếu trong `tag-balance` · phần giới hạn của `route-qa` | Chưa có phiếu playtest Story |

## Ghi chú về Humanizer

Đã đọc `README.md` và `SKILL.md` trên nhánh `main` của <https://github.com/blader/humanizer> ngày 24/12/2026 qua công cụ đọc web
(công cụ trả bản tóm tắt, chưa tự đọc từng dòng). Không cài, không chép nội dung.

| Điều đã kiểm | Kết quả |
|---|---|
| Nó làm gì | Sửa văn xuôi nghe như máy viết, theo 26 mẫu (không X mà là Y, câu chốt một dòng, bộ ba gượng ép, bị động thừa…), giữ nguyên dữ kiện |
| Phiên bản, giấy phép | 5.0.2 theo metadata trong `SKILL.md`, MIT |
| Ngôn ngữ | Tự mô tả là dành cho văn xuôi **tiếng Anh**. Không thấy nhắc tiếng Việt |
| Chạy thử trên thoại Việt | **Chưa kiểm chứng** |

Kết luận: không dùng cho thoại của game. Vài ý chung (bộ ba đều nhau, câu chốt châm ngôn, bị động thừa) trùng với bảng
"mùi văn dịch/văn máy" trong `vi-dialogue-editor`, nhưng bảng ấy soạn riêng cho tiếng Việt. Xưng hô, tiểu từ cuối câu,
"một cách + tính từ" và cách nói thập niên 1990 nằm ngoài những gì Humanizer mô tả.

## Giới hạn chung

- Skill không thay người duyệt. Cảnh có Hà, cảnh nhận lỗi, 1993/1995 và câu đùa về trượt môn cần người Việt thật đọc lại.
- Phần thập niên 1990 phần lớn là hiểu biết chung chưa có nguồn; mục đánh dấu [?] cần người từng sống thời đó xác nhận.
- Các skill chưa được thử đối chứng (có skill/không skill) trên cùng một tác vụ.
