# Nghiên cứu kỹ thuật và công cụ

Ngày truy cập của mọi nguồn dưới đây: **24/12/2026**, trừ khi ghi khác. Liên quan sổ nghi vấn: U10, U11, U12, U15.

**Công cụ web có hoạt động** (WebSearch, WebFetch, tải trang công khai bằng `curl`, `npm view`). Không cài công cụ hay skill nào, không đăng ký dịch vụ, không gửi dữ liệu dự án.

Cách đọc bằng chứng:

- **[Web]**: đọc được trên trang có URL. WebFetch tóm tắt trang bằng một model nhỏ, nên câu chữ có thể không nguyên văn.
- **[Cục bộ]**: đọc hoặc đo trên máy này trong phiên (gói `phaser` đã cài, tệp tải về thư mục tạm).
- **[Suy luận]**: kết luận của người viết, chưa có số đo.
- Token ước lượng = số byte của `SKILL.md` chia 4. Chỉ dùng để so bậc độ lớn, chưa tính tệp `references/` nạp thêm.
- Ngày commit và release lấy từ GitHub API hoặc npm registry. Chúng chứng minh có hoạt động, không chứng minh chất lượng.

## 1. Engine

### 1.1 Phaser 4

**P1. Bản ổn định mới nhất là 4.3.0 "Arrakis", ngày 10/12/2026, giấy phép MIT.**
- Quan sát [Web]: trang tải liệt kê 4.0.0 (10/04/2026), 4.1.0 (30/04), 4.2.0 (19/06), 4.2.1 (09/07), 4.3.0 (10/12). npm `latest` cũng là 4.3.0.
- URL: https://phaser.io/download/phaser4 · https://github.com/phaserjs/phaser/releases/tag/v4.3.0
- Giới hạn: bản 4.3.0 mới ra hai tuần.
- Ảnh hưởng: bản đang cài để làm spike là bản mới nhất. Khóa đúng `4.3.0` khi đo, không để dải `^`.

**P2. Renderer WebGL được viết lại; Canvas renderer của Phaser bị coi là lỗi thời.**
- Quan sát [Web]: v4 bỏ hệ `Pipeline`, thay bằng `RenderNode`. FX và Mask gộp thành `Filter`. `BitmapMask` bị bỏ. Hướng dẫn chuyển bản khuyên dùng WebGL cho mọi dự án mới, vì Canvas "should be considered deprecated".
- URL: https://raw.githubusercontent.com/phaserjs/phaser/v4.3.0/changelog/v4/4.0/MIGRATION-GUIDE.md
- Giới hạn: tài liệu của chính nhà phát triển, không phải đánh giá độc lập.
- Ảnh hưởng: chuyển sang Phaser 4 nghĩa là chấp nhận WebGL. Không nên lấy Phaser chạy chế độ Canvas làm phương án lùi lâu dài. Ví dụ và câu trả lời viết cho Phaser 3 dễ sai.

**P3. Pixel art: `roundPixels` mặc định đã thành `false`, và chỉ có tác dụng khi vật thể không xoay, không phóng.**
- Quan sát [Web, Cục bộ]: hướng dẫn chuyển bản §16 ghi mặc định mới và thuộc tính `vertexRoundMode`. Mã nguồn `src/core/Config.js` cho thấy `pixelArt: true` tự bật `roundPixels` và tắt khử răng cưa. Skill `scale-and-responsive` khuyên `Scale.NONE` + `MAX_ZOOM` để phóng nguyên lần.
- URL: như P2 · `node_modules/phaser/src/core/Config.js` · `node_modules/phaser/skills/scale-and-responsive/SKILL.md`
- Giới hạn: chưa chạy thử hình.
- Ảnh hưởng: spike đặt `pixelArt: true`, 480×270, `Scale.NONE` + `MAX_ZOOM`, và gọi lại `setMaxZoom()` khi đổi cỡ cửa sổ. Đây là hành vi `src/render/view.ts` đang tự làm.

**P4. Chữ Việt trong Phaser: `Text` dùng được mọi web font; `BitmapText` cần chuỗi NFC.**
- Quan sát [Cục bộ]: `Text` vẽ bằng Canvas 2D rồi đẩy thành texture, mỗi lần đổi chữ là vẽ lại. `BitmapText` đọc BMFont XML và tra ký tự bằng `charCodeAt`, từng đơn vị một. 134 ký tự Việt có dấu dạng dựng sẵn (NFC) đều nằm trong BMP nên tra được. Chuỗi NFD (chữ gốc + dấu rời) sẽ mất dấu hoặc sai chỗ.
- URL: `node_modules/phaser/skills/text-and-bitmaptext/SKILL.md` · `node_modules/phaser/src/gameobjects/bitmaptext/GetBitmapTextSize.js`
- Giới hạn: phần NFD là suy từ mã nguồn, chưa dựng cảnh để xem.
- Ảnh hưởng: giữ lớp chữ DOM dù đổi renderer, vì DOM còn phục vụ trình đọc màn hình. Nếu vẽ số sát thương bằng `BitmapText`, chuẩn hóa `locales/**` về NFC và để `check:strings` chặn NFD.

**P5. Kích thước tải: khoảng 401 KB gzip theo README; không có tree-shaking sẵn.**
- Quan sát [Web, Cục bộ]: README ghi `phaser.min.js` 1,49 MB, 401 KB gzip; bản Arcade 369 KB. Đo cục bộ bằng `gzip -9`: `phaser.esm.min.js` 1.562.034 B → 408.817 B; `phaser-arcade-physics.min.js` 1.450.303 B → 375.254 B. `package.json` không khai báo `sideEffects`, và `exports` chỉ mở `.` nên `import 'phaser/dist/phaser-arcade-physics.min.js'` báo `ERR_PACKAGE_PATH_NOT_EXPORTED`. Muốn nhỏ hơn phải tự build từ `src/phaser-core.js`, `phaser-no-physics.js` hoặc `phaser-no-3d.js`.
- URL: https://github.com/phaserjs/phaser/blob/v4.3.0/README.md
- Giới hạn: chưa build thử qua Vite 8, nên chưa biết kích thước thật trong bản phát hành.
- Ảnh hưởng: thêm Phaser là thêm khoảng 0,4 MB nén trước khi có hình ảnh. Cần cân với lợi ích thật.

**P6. "Phaser official skills" là 33 tệp `SKILL.md`, không phải CLI hay plugin engine.**
- Quan sát [Web, Cục bộ]: mỗi thư mục là một skill theo định dạng Agent Skills, ghi `phaser-version: "4.3.0"`. Có test đối chiếu tên API với `src/`. Tổng 447.483 B, mỗi tệp từ 7 đến 22 KB (khoảng 1,7k–5,4k token khi nạp). Ba cách nạp: `npx skills add phaser.io`; plugin Claude Code `phaserjs/skills`; hoặc chép từ `node_modules/phaser/skills/` vào `.claude/skills/`.
- URL: https://github.com/phaserjs/phaser/tree/master/skills · https://github.com/phaserjs/skills
- Giới hạn: chưa đo xem skill có làm giảm lỗi hay không.
- Ảnh hưởng: skill **đã có sẵn trong máy** và khớp đúng phiên bản. Khi làm spike, chỉ trỏ Claude đọc `phaser4-core` cùng 2–3 skill cần dùng. Không cần tải gì.

### 1.2 So sánh các phương án cho cùng cảnh thử

Kích thước của bốn thư viện là [Cục bộ]: tải tệp rút gọn từ unpkg hoặc gói đã cài, nén `gzip -9`. Đây là tệp nguyên khối, không phải bản đã qua Vite.

| Tiêu chí | Canvas 2D tự viết (đang dùng) | Phaser 4.3.0 | PixiJS 8.24.0 | Excalibur 1.0.1 | KAPLAY 3001.0.19 |
|---|---|---|---|---|---|
| Ngày bản ổn định | Không áp dụng | 10/12/2026 | 18/12/2026 | 13/11/2026 | 15/06/2025; nhánh 4000 còn alpha (08/12/2026) |
| Giấy phép | Mã của dự án | MIT | MIT | BSD-2-Clause | MIT |
| Tệp rút gọn → gzip | 0 KB thư viện | 1.562 → 409 KB | 921 → 257 KB | 789 → 183 KB | 189 → 69 KB |
| Loại | API trình duyệt | Framework game | Thư viện vẽ | Engine game viết bằng TypeScript | Thư viện game |
| TypeScript | Có | Có tệp định kiểu | Có | Có | Có |
| Tiled | Tự đọc JSON | Có sẵn | Gói cộng đồng `pixi-tiledmap` 2.11.1; `@pixi/tilemap` 5.0.2 chỉ vẽ ô | Plugin chính thức 1.0.0 | Không tìm thấy hỗ trợ sẵn trong trang đã đọc |
| Aseprite | Tự đọc JSON | `load.aseprite`, `createFromAseprite` | Spritesheet JSON; chưa kiểm chứng nhập thẳng | Plugin chính thức 1.0.0 | `loadAseprite` |
| Tách sim khỏi renderer | Tốt nhất, không có vòng lặp nào khác | Được, nếu không dùng physics và timer của Phaser cho luật chơi | Tốt, vì chỉ lo việc vẽ | Được; có `fixedUpdateFps`, nhưng ECS và vật lý sẵn có dễ chồng vai | Được, nhưng mô hình component khuyến khích trộn luật chơi với hiển thị |
| Rủi ro chính | Tự làm hiệu ứng, đo hiệu năng, batching | Dung lượng, API v4 còn mới | Phải tự làm scene, input, âm thanh | 1.0 mới ra tháng 11 | Bản ổn định cũ hơn một năm |

- URL: https://github.com/pixijs/pixijs/releases/tag/v8.24.0 · https://github.com/excaliburjs/Excalibur/releases/tag/v1.0.1 · https://excaliburjs.com/docs/tiled-plugin · https://github.com/kaplayjs/kaplay/releases · https://kaplayjs.com/docs/api/ctx/loadAseprite/
- Giới hạn: hai dòng "Tách sim" và "Rủi ro" là [Suy luận]. README Excalibur tự nhận 1.0 dùng được cho production; đó là lời của dự án.
- Ảnh hưởng: ứng viên thứ hai đáng đo là **PixiJS**, vì kiến trúc hiện tại đã tự lo sim, input, âm thanh và chữ. Excalibur và KAPLAY không giải quyết vấn đề nào mà dự án đang có.

### 1.3 Kết luận có điều kiện

**Khuyến nghị: giữ Canvas 2D cho bản chơi thử.** Lý do: sim đã tách, độ phân giải chỉ 480×270, chữ nằm ở DOM, và chưa có số đo nào cho thấy Canvas là nút thắt.

Chuyển sang Phaser 4 khi có **ít nhất một** điều sau, và spike chứng minh Phaser giải quyết được:
1. Canvas vượt ngân sách khung hình trên máy đích ở cảnh nặng nhất, sau khi đã tối ưu cách vẽ nền và sprite.
2. Mỹ thuật cần ánh sáng động, normal map hoặc shader toàn màn hình mà Canvas không làm được với chi phí hợp lý.
3. Công sức tự viết camera, tilemap, hạt và chuyển cảnh lớn hơn chi phí học và mang theo khoảng 0,4 MB.

Nếu chỉ thiếu tốc độ vẽ, thử PixiJS trước Phaser. Giữ Canvas nếu cả ba điều trên không xảy ra.

Dù chọn renderer nào: `src/sim` không được import renderer; renderer chỉ đọc trạng thái; không dùng Arcade/Matter cho va chạm chiến đấu.

### 1.4 Phép đo cần làm trước khi chốt

Cùng một replay, cùng tài nguyên, cùng máy, ghi rõ CPU, GPU, trình duyệt, tần số quét, DPR. **Chưa có kết quả nào.**

| Phép đo | Cách đo |
|---|---|
| Thời gian khung hình | p50/p95/p99 và số khung trên 16,7 ms, trong 60 giây; tách thời gian sim và thời gian vẽ |
| Tải nặng | 4 đấu sĩ, đạn, tín hiệu, 3 lớp nền; rồi nhân đôi số sprite tới khi tụt khung |
| Kích thước tải | Tổng JS sau `vite build`, nén gzip và brotli |
| Khởi động | Từ điều hướng tới khung đầu nhận phím; cache lạnh và ấm |
| Bộ nhớ | Heap sau 10 phút và sau 20 lần đổi phòng |
| Độ nét | Ảnh chụp ở DPR 1; 1,25; 1,5; 2 so với ảnh chuẩn |
| Độ trễ phím → hình | Quay 240 fps màn hình và phím, tối thiểu 30 lần mỗi phương án |
| Tính tương đương | Chuỗi `hash()` của sim phải giống hệt giữa các renderer |
| Công sức | Số dòng và số giờ cho cùng một cảnh |

## 2. Tính tất định và netcode

### 2.1 Cái gì tất định trong JavaScript

**N1. Phép cộng, nhân, chia và `Math.sqrt` được đặc tả chính xác; hàm siêu việt thì không.**
- Quan sát [Web]: ECMA-262 quy định `Number::add` và `Number::multiply` theo số học double IEEE 754-2019. `Math.sqrt` trả về đúng giá trị Number của căn bậc hai. `Math.sin`, `atan2`… và `Number::exponentiate` (tức `**` và `Math.pow`) trả về giá trị "implementation-approximated". Đặc tả chỉ *khuyên* dùng fdlibm, không bắt buộc.
- URL: https://tc39.es/ecma262/multipage/numbers-and-dates.html · https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html
- Giới hạn: đây là bản nháp ECMAScript 2027. Các bản đặc tả cũ có thể ghi `Math.sqrt` khác; chưa đối chiếu.
- Ảnh hưởng: quy tắc cấm trong CONTRACT §5 là đúng cho `sin/cos/atan2/pow`. Với `sqrt`, lệnh cấm chặt hơn mức đặc tả hiện hành đòi hỏi, nhưng `dsqrt` tự viết đã có nên cứ giữ.

| An toàn cho sim | Tránh trong sim |
|---|---|
| `+ - * /`, so sánh, phép bit, `Math.imul`, `Math.floor`, `Math.fround` | `Math.sin/cos/tan/atan2/exp/log/pow`, toán tử `**` |
| `Map`, `Set`, mảng duyệt theo thứ tự chèn | Thứ tự đến của Promise, sự kiện, tải tệp |
| Bảng tra tạo sẵn và lưu vào repo | Bảng tra sinh lúc chạy bằng `Math.sin` |
| RNG riêng có seed | `Math.random`, `Date.now`, `performance.now` |

`NaN` và `-0` là hai chỗ dễ làm hash lệch. Nên đưa vị trí và vận tốc về số nguyên hoặc lưới cố định trước khi hash. [Suy luận]

**N2. Vòng lặp và replay.**
- Quan sát [Web]: `requestAnimationFrame` chạy theo tần số quét màn hình và thường bị dừng ở tab nền; MDN cảnh báo hoạt ảnh sẽ nhanh hơn trên màn hình quét cao nếu không dùng timestamp.
- URL: https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- Giới hạn: tài liệu tham khảo chung, không nói về game đối kháng.
- Ảnh hưởng: tích lũy thời gian, chạy tick 1/60 giây, giới hạn số tick bù mỗi khung và **tạm dừng** khi tab ẩn. Replay lưu phiên bản nội dung, seed, cấu hình và bitmask input theo tick. Ghi `hash()` mỗi 60 tick, rồi tìm nhị phân tới tick lệch đầu tiên. CI nên chạy cùng replay trên Chromium, Firefox và WebKit.

### 2.2 Online 1v1

**N3. Colyseus 0.18 đã có dự đoán phía client; không còn là việc phải tự viết từ đầu.**
- Quan sát [Web]: gói `colyseus` 0.18.12 (07/11/2026), `@colyseus/core` 0.18.30 (25/11/2026), MIT. Máy chủ giữ trạng thái và gửi bản vá nhị phân. Bản 0.18 thêm `room.input()`, `Predict`, `setFixedTimestep()`, `allowRewindState()`. Client dự đoán, nhận trạng thái máy chủ, tua lại và chạy lại input. Tài liệu đòi hàm `step` dùng chung, `dt` cố định và input là kiểu nguyên thủy phẳng.
- URL: https://docs.colyseus.io/netcode · https://docs.colyseus.io/netcode/determinism
- Giới hạn: API mới trong 0.18, còn trước 1.0. Chưa thử với sim của dự án.
- Ảnh hưởng: sim thuần và input bitmask hiện tại hợp với yêu cầu này. Đừng thiết kế schema mạng bây giờ; chỉ giữ API `step(state, inputs)` và khả năng chụp/khôi phục trạng thái.

**N4. Mất mạng.**
- Quan sát [Web]: máy chủ giữ chỗ bằng `allowReconnection()`. SDK tự thử lại với thời gian chờ tăng dần khi rớt mạng tạm thời. Tải lại trang thì phải tự lưu `reconnectionToken` và gọi `client.reconnect()`.
- URL: https://docs.colyseus.io/room/reconnection
- Giới hạn: tài liệu không quyết định luật trận đấu.
- Ảnh hưởng: phải viết luật: dừng trận bao lâu, ai bị xử thua, bao nhiêu lần được nối lại. Gửi lại trạng thái đầy đủ kèm số tick, không phát lại sự kiện cũ thành âm thanh.

**N5. Chi phí.**
- Quan sát [Web]: framework miễn phí khi tự vận hành. Colyseus Cloud từ **15 USD/tháng mỗi địa điểm**, chế độ cluster cộng 100 USD/tháng, trả trước theo tháng. FAQ ước một máy 1 vCPU, 1 GB RAM giữ được khoảng 1.000–2.000 kết nối với game đơn giản. Tự vận hành cần Node, reverse proxy, HTTPS, trình quản lý tiến trình; nhiều tiến trình cần Presence và Driver dùng chung.
- URL: https://colyseus.io/pricing · https://docs.colyseus.io/cloud/pricing-billing · https://docs.colyseus.io/faq · https://docs.colyseus.io/deployment
- Giới hạn: số kết nối là ước lượng của nhà cung cấp, không phải cho sim 60 Hz. Chưa xác nhận có địa điểm gần Việt Nam và giá của nó.
- Ảnh hưởng: chi phí online không bằng 0. Ngoài máy chủ còn có công trực, theo dõi, cập nhật bảo mật và dữ liệu cá nhân nếu có tài khoản.

**N6. Rollback kiểu GGPO trong trình duyệt: có thư viện, chưa có lựa chọn chín.**

| Thư viện | Quan sát | Đánh giá |
|---|---|---|
| `rollback-netcode` 0.0.6, MIT | TypeScript, WebRTC, có kiểm hash và phục hồi khi lệch. README ghi API có thể đổi. Commit cuối thấy được 05/02/2026 | Chỉ để đọc và thử |
| `netplayjs` 0.4.1, ISC | Rollback và lockstep. npm cuối 02/04/2023, commit cuối 10/10/2024; phần netcode ghi WIP | Không làm nền tảng |
| `@tboyt/telegraph` 0.0.3 | Bản port GGPO bằng TypeScript, dùng PeerJS; chỉ thấy qua kết quả tìm kiếm | Không dùng |
| GGRS (Rust) | Bản làm lại GGPO bằng Rust, bản web dùng Matchbox. README ghi máy chủ ghép trận demo đang tắt | Chỉ hợp nếu sim viết bằng Rust/WASM |

- URL: https://github.com/someusername6/rollback-netcode · https://github.com/rameshvarun/netplayjs · https://www.npmjs.com/package/@tboyt/telegraph · https://github.com/gschup/ggrs
- Giới hạn: chưa chạy thư viện nào và chưa đọc mã nguồn của chúng.
- Ảnh hưởng: nếu chọn rollback, nên tự viết vòng rollback nhỏ quanh sim và dùng các kho trên làm tham khảo. Cần `save/load` nhanh và chạy lại nhiều tick trong một khung 16,7 ms. Phải đo.

**N7. WebRTC ngang hàng vẫn cần máy chủ.**
- Quan sát [Web]: WebRTC không quy định phần báo hiệu (signaling), ứng dụng phải tự làm. Trang WebRTC ghi phần lớn ứng dụng cần TURN để chuyển tiếp, vì kết nối trực tiếp thường không được. Colyseus có `WebRTCPlugin` lo phần báo hiệu.
- URL: https://webrtc.org/getting-started/peer-connections · https://webrtc.org/getting-started/turn-server · https://docs.colyseus.io/room/plugins/webrtc
- Giới hạn: chưa đo tỷ lệ cần TURN trên mạng ký túc xá hoặc 4G ở Việt Nam.
- Ảnh hưởng: P2P giảm chi phí mô phỏng, không bỏ được backend. Kết nối trực tiếp còn làm lộ địa chỉ IP giữa hai người chơi và không có trọng tài chống gian lận [Suy luận].

### 2.3 Phần nào cần backend

| Chức năng | Hosting tĩnh | Backend |
|---|---|---|
| Story, PvP cùng máy, luyện tập | Đủ | Không |
| Save, replay, xuất/nhập tệp | Đủ | Không |
| Chia sẻ replay bằng tệp | Đủ | Không |
| P2P ghép bằng cách dán mã thủ công | Đủ về lý thuyết, trải nghiệm kém | Vẫn cần TURN khi mạng chặn |
| Mã phòng, ghép trận | Không | Cần |
| Trận xếp hạng, chống gian lận | Không | Cần máy chủ xác thực |
| Đồng bộ save giữa máy, bảng xếp hạng | Không | Cần, kèm trách nhiệm dữ liệu |

GitHub Pages giới hạn site 1 GB và băng thông mềm 100 GB/tháng (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

**Khuyến nghị online:** làm sau khi PvP local vui và replay ổn định trên ba trình duyệt. Thử Colyseus trước vì có trọng tài và luồng nối lại. Chỉ thử rollback P2P nếu playtest cho thấy độ trễ của mô hình máy chủ làm hỏng parry và combo.

## 3. Lưu trữ và trình duyệt

**B1. Safari có thể xóa save sau 7 ngày không tương tác.**
- Quan sát [Web]: WebKit ghi ITP xóa mọi lưu trữ do script ghi, gồm IndexedDB, sau 7 ngày dùng Safari mà người dùng không tương tác với site. Web app thêm vào màn hình chính có bộ đếm riêng. MDN ghi Safari chỉ làm vậy khi bật chống theo dõi chéo site.
- URL: https://webkit.org/tracking-prevention/ · https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
- Giới hạn: bài gốc từ 2020; chưa thử trên máy Apple.
- Ảnh hưởng: phải có **xuất/nhập save bằng tệp** và nhắc sao lưu trên Safari. Save IndexedDB không được quảng bá là vĩnh viễn.

**B2. Hạn mức lớn, nhưng dữ liệu mặc định là "best-effort".**
- Quan sát [Web]: Chrome tới 60% đĩa mỗi origin; Firefox lấy số nhỏ hơn giữa 10% đĩa và 10 GiB; Safari 17+ khoảng 60%. Khi bị dọn, cả origin mất cùng lúc. `navigator.storage.persist()` làm Firefox hỏi người dùng; Safari và Chromium tự quyết định.
- URL: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria · https://webkit.org/blog/14403/updates-to-storage-policy/
- Giới hạn: hạn mức là trần, không phải cam kết.
- Ảnh hưởng: gọi `persist()` sau lần lưu có ý nghĩa đầu tiên, không gọi lúc mở trang. Bắt `QuotaExceededError`, giữ bản lưu trước, và báo rõ khi lưu lỗi. `src/save` hiện chưa gọi `persist()`.

**B3. Gamepad cần thao tác thật và phải đọc lại mỗi khung.**
- Quan sát [Web]: đặc tả chỉ lộ tay cầm sau khi tài liệu có "gamepad user gesture". MDN ghi Firefox chỉ lộ tay cầm khi người dùng bấm lúc trang đang hiện, và nên gọi `getGamepads()` mỗi khung. `mapping === "standard"` cho biết trình duyệt đã nhận bố cục chuẩn.
- URL: https://w3c.github.io/gamepad/ · https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API
- Giới hạn: chưa thử tay cầm cụ thể trên từng trình duyệt.
- Ảnh hưởng: màn hình "Bấm một nút để vào P1/P2", khóa tay cầm theo `index`, tạm dừng khi ngắt kết nối. Tay cầm không chuẩn phải gán nút bằng tay.

**B4. Hai người chung bàn phím có thể mất phím.**
- Quan sát [Web]: bàn phím ma trận không có diode có thể sinh phím ma hoặc chặn phím khi giữ từ ba phím. Hãng thường ưu tiên các tổ hợp với phím bổ trợ, và USB "boot protocol" giới hạn số phím báo cáo.
- URL: https://en.wikipedia.org/wiki/Key_rollover · https://deskthority.net/wiki/Rollover,_blocking_and_ghosting
- Giới hạn: Wikipedia và wiki cộng đồng. Trang của Microsoft về chủ đề này trả về lỗi 403. Trình duyệt không cho biết bàn phím hỗ trợ bao nhiêu phím.
- Ảnh hưởng: không thể sửa bằng phần mềm. Giảm rủi ro bằng cách:
  1. Khuyên ít nhất một người dùng tay cầm trong PvP.
  2. Có màn hình "Thử bàn phím" yêu cầu hai người giữ tổ hợp thật (đi + nhảy + đánh, đỡ + đổi người).
  3. Cho đổi phím; luật chơi không bắt giữ quá hai phím cùng lúc cho một người.
  4. Có phương án phím cho máy không có Numpad. `src/input/bindings.ts` đã có hai mã phím mỗi nút.
  5. Tránh phím bổ trợ (Shift, Ctrl, Alt) trong mặc định vì phím tắt hệ thống.

**B5. Âm thanh bị chặn trước thao tác đầu tiên.**
- Quan sát [Web]: `AudioContext` tạo trước cử chỉ người dùng ở trạng thái `suspended`; phải gọi `resume()` sau cử chỉ.
- URL: https://developer.chrome.com/blog/autoplay · https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- Giới hạn: từng trình duyệt có cách cho phép riêng.
- Ảnh hưởng: mở âm thanh tại nút "Bắt đầu". Không giả định bấm tay cầm đủ để mở âm thanh. Mọi tín hiệu bắt buộc phải có hình.

**B6. Toàn màn hình.**
- Quan sát [Web]: `requestFullscreen()` cần kích hoạt tạm thời của người dùng. Dữ liệu tương thích MDN ghi Safari iOS chỉ hỗ trợ trên iPad, không hỗ trợ iPhone, có nút phủ không tắt được, và vuốt xuống sẽ thoát. `Keyboard.lock()` không có trên Firefox và Safari.
- URL: https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen · https://github.com/mdn/browser-compat-data/blob/main/api/Element.json · https://github.com/mdn/browser-compat-data/blob/main/api/Keyboard.json
- Giới hạn: đọc dữ liệu, chưa thử máy thật.
- Ảnh hưởng: toàn màn hình là tùy chọn. Esc có thể thoát toàn màn hình, nên phải có phím tạm dừng thứ hai và tự tạm dừng khi `fullscreenchange`.

**B7. Độ trễ input.**
- Quan sát [Web]: `desynchronized: true` là gợi ý giảm trễ cho canvas. Dữ liệu tương thích: ngữ cảnh 2D có ở Chrome 81 và Safari 15, không có ở Firefox; WebGL không có ở cả Firefox lẫn Safari.
- URL: https://developer.chrome.com/blog/desynchronized · https://github.com/mdn/browser-compat-data/blob/main/api/HTMLCanvasElement.json
- Giới hạn: ví dụ của Chrome là ứng dụng vẽ bằng bút. Chưa rõ hiệu quả khi có lớp DOM phủ trên canvas.
- Ảnh hưởng: chưa bật. Thêm vào spike như một biến thể. Ưu tiên trước: đọc tay cầm ngay trước tick, bộ đệm phím có số tick ghi rõ, không để phím bấm nhanh rơi giữa hai khung.

## 4. Công cụ và skill cho Claude (U11)

### 4.1 Cơ chế nạp

- Quan sát [Web]: Claude Code luôn đưa tên và mô tả skill vào context; thân skill chỉ nạp khi dùng, rồi ở lại các lượt sau. Danh mục có ngân sách 1% cửa sổ context; vượt thì mô tả bị cắt. `disable-model-invocation: true` chặn tự gọi. `/doctor` và `/skill-doctor` giúp tìm skill thừa.
- URL: https://code.claude.com/docs/en/skills
- Giới hạn: tài liệu thay đổi theo phiên bản.
- Ảnh hưởng: chép ít skill vào `.claude/skills/` của dự án, khóa theo commit, đọc hết trước khi chép. Plugin có hook chạy lệnh trên máy, nên rủi ro cao hơn một tệp `SKILL.md`.

### 4.2 Từng công cụ

| Công cụ | Loại | Release gần nhất | Commit gần đây | Giấy phép |
|---|---|---|---|---|
| Ponytail | Bộ skill + plugin có hook | v5.4.0, 12/12/2026 | 14/12: sửa cách hiển thị mức dùng của subagent | MIT |
| Humanizer | Một skill, có gói plugin | v5.0.2, 19/12/2026 | 19/12: phát hành 5.0.2 | MIT |
| Impeccable | Skill + plugin có hook + CLI/engine nhị phân | skill-v4.13.20, 21/12/2026 | 24/12: gộp sửa lỗi CLI giữ khối "taste" | Apache-2.0 |
| Superpowers | Plugin gồm 15 skill và một hook | v7.1.0, 12/12/2026 | 12/12: giảm câu hỏi brainstorming, dọn worktree an toàn hơn | MIT |
| RTK | CLI (Rust) + hook; proxy tùy chọn | v1.4.0, 16/12/2026 | 17/12: thêm cấu hình build cho proxy | Apache-2.0; engine và proxy là BUSL-1.1 |
| Caveman | Skill + plugin có hook + CLI/proxy | v5.1.0, 30/11/2026 | 08/12: sửa danh mục giá | Apache-2.0 (có thêm LICENSE-MIT) |
| Playwright CLI | CLI + một skill | v0.1.27, 17/12/2026 | 21/12: nâng lõi Playwright 1.67 alpha | Apache-2.0 |
| Phaser skills | 33 skill, có plugin | Theo Phaser v4.3.0, 10/12/2026 | 10/12: phát hành 4.3.0 | MIT |
| gamedevteam / narrative-designer | Skill cho Antigravity | Không có release | 01/10/2026: thêm cờ `--model`, `--effort` cho bộ chạy | **Không tìm thấy giấy phép** |
| GameForge / game-narrative-director | Skill trong plugin 41 skill, có hook | v3.0.1, 11/12/2026 | 11/12: sửa hook, quyền, bộ kiểm tra | MIT |
| game-design-director | Skill viết cho Codex | Không có release | 04/07/2026: commit duy nhất thấy được | **Không tìm thấy giấy phép** |

| Công cụ | Cách nạp vào Claude Code | Context ước lượng | Quyền và rủi ro | Thay thế | Khuyến nghị |
|---|---|---|---|---|---|
| Ponytail | Chép `skills/ponytail/SKILL.md`, hoặc plugin | 3.496 B ≈ 0,9k token | Bản skill: chỉ văn bản. Plugin: hook ở đầu phiên, mỗi prompt, mỗi subagent; ghi thống kê vào `~/.config/ponytail`; webhook tắt mặc định | Vài dòng trong CLAUDE.md: "không thêm lớp trừu tượng, tái dùng mã sẵn có" | **THỬ** bản một skill. Không cài plugin |
| Humanizer | Chép `SKILL.md`, hoặc plugin | 21.711 B ≈ 5,4k | Chỉ văn bản. Skill cho phép thêm sự kiện ngoài bản nháp | Skill nội bộ `vi-dialogue-editor` và người bản ngữ đọc thành tiếng | **KHÔNG DÙNG** cho thoại Việt. THỬ cho README tiếng Anh |
| Impeccable | `npx impeccable install`, plugin, hoặc chép `.claude/skills/impeccable` | 7.798 B ≈ 1,9k, chưa kể tài liệu nạp thêm | Hook chạy ngoài bước duyệt lệnh, có thể tải engine nhị phân vào `~/.impeccable/bin`; gọi danh mục trên mạng và kiểm tra bản mới; telemetry chỉ sau khi hỏi | Game Accessibility Guidelines + kiểm tra ảnh bằng Playwright | **THỬ** một lần cho menu/HUD, không hook, đặt `IMPECCABLE_OFFLINE=1` |
| Superpowers | Marketplace chính thức của Anthropic, hoặc chép từng skill | `systematic-debugging` 9.536 B ≈ 2,4k; `using-superpowers` 3.192 B ≈ 0,8k nạp mỗi phiên khi dùng plugin | Hook đầu phiên; ép dò skill trước mọi trả lời; companion hình ảnh tải logo từ web, tắt bằng `SUPERPOWERS_DISABLE_TELEMETRY` | Quy trình tái hiện → thu hẹp → test đỏ → sửa | **DÙNG** riêng `systematic-debugging` và `verification-before-completion`. Không bắt buộc cả bộ |
| RTK | `winget` hoặc nhị phân, rồi `rtk init -g --agent claude` | Không có skill bắt buộc; hook viết lại lệnh shell | Sửa cấu hình toàn cục, đứng giữa mọi lệnh Bash. Proxy thấy lưu lượng API. Telemetry tắt mặc định | `vitest --reporter=dot`, ghi log ra tệp rồi chỉ đọc lỗi | **KHÔNG DÙNG** lúc này. Xem lại nếu đo thấy log test chiếm phần lớn token |
| Caveman | Chép `skills/caveman/SKILL.md`. Lệnh `npx @caveman-ai/cli` cài cả bộ, gồm phần nén đầu vào | 4.678 B ≈ 1,2k | Bản đầy đủ can thiệp vào agent đã cài; plugin có 4 hook | Yêu cầu "trả lời ngắn, kết luận trước" | **KHÔNG DÙNG**. Không bao giờ dùng cho thoại hoặc tài liệu tiếng Việt |
| Playwright CLI | `npm i -g @playwright/cli`, rồi `playwright-cli install --skills=claude` | 17.726 B ≈ 4,4k | Điều khiển trình duyệt, đọc trang, chụp ảnh; hồ sơ mặc định chỉ trong bộ nhớ | `@playwright/test` 1.66 đã có trong dự án | **THỬ** khi cần thăm dò giao diện tay đôi. Test hồi quy vẫn viết bằng `@playwright/test` |
| Phaser skills | Đọc từ `node_modules/phaser/skills/` | 1,7k–5,4k mỗi skill | Chỉ văn bản | Tài liệu Phaser | **DÙNG** khi làm spike Phaser; không nạp ở việc khác |
| gamedevteam | Phải chép tay sang `.claude/skills` | 4.770 B ≈ 1,2k | Trỏ tới tệp mẫu và thư mục riêng của bộ đó | Skill nội bộ | **KHÔNG DÙNG**: chưa có giấy phép, nội dung chung chung |
| GameForge | `/plugin install gameforge --marketplace AlterLab-IEU/AlterLab_GameForge` (cần Claude Code ≥ 2.1.275) | 22.082 B ≈ 5,5k | Plugin có hook trước khi ghi tệp và chạy Bash | Skill nội bộ | **THỬ ĐỌC**: lấy ý về sổ biến trạng thái, ưu tiên bark, ghi chú bản địa hóa. Không cài plugin |
| game-design-director | README chỉ hướng dẫn cho Codex; định dạng `SKILL.md` có thể chép sang Claude Code (chưa thử) | 5.950 B ≈ 1,5k, chưa kể `references/` | Chỉ văn bản | §9 và §11 của bản thiết kế | **KHÔNG DÙNG**: chưa có giấy phép; dự án đã qua giai đoạn ý tưởng mơ hồ |

URL đã đọc:
- https://github.com/DietrichGebert/ponytail · https://github.com/blader/humanizer · https://github.com/pbakaus/impeccable · https://github.com/obra/superpowers
- https://github.com/rtk-ai/rtk · https://github.com/JuliusBrussee/caveman · https://github.com/microsoft/playwright-cli
- https://github.com/realityworks/gamedevteam/blob/main/.agents/skills/narrative-designer/SKILL.md
- https://github.com/AlterLab-IEU/AlterLab_GameForge/blob/main/skills/agents/game-narrative-director/SKILL.md
- https://github.com/ronkenx9/game-design-director/blob/main/SKILL.md

Mọi repo trong danh sách đều mở được. Giới hạn chung: chỉ đọc README, skill, một phần manifest và hook; chưa kiểm toán mã, chưa cài, chưa thử cùng tác vụ.

Ghi chú quan trọng:

- **Humanizer không xử lý tiếng Việt.** Dòng đầu của skill là "Rewrite **English** prose". Cả 26 mẫu đều nêu từ và ví dụ tiếng Anh. Không có quy tắc nào về xưng hô, tiểu từ hay giọng vùng miền. Một số ý chung (bỏ câu kết lặp ý, bỏ bộ ba gượng ép) có thể tự viết lại cho tiếng Việt, nhưng dự án không được phụ thuộc vào nó.
- **Số tiết kiệm do dự án công cụ tự công bố chưa phải bằng chứng cho dự án này.** Ví dụ README Ponytail nêu −45% token, README Caveman nêu phiên rẻ hơn 42,9%. README Caveman cũng tự ghi rằng giọng `/caveman` chỉ ngắn hơn câu "Answer concisely." 3% ở mức trung vị, trong một lần chạy 10 câu hỏi.
- **RTK và giấy phép:** bản mặc định gồm engine BUSL-1.1. Bản chỉ Apache-2.0 tên là `rtk-oss`. Giấy phép này áp cho công cụ, không áp cho mã game, nhưng vẫn nên ghi vào sổ U12.
- **Repo không có giấy phép:** không chép nguyên văn vào dự án. Đọc để tham khảo thì được.
- **Danh sách skill của phiên nghiên cứu này đã có sẵn các skill Superpowers** (`systematic-debugging`, `verification-before-completion`…). Chưa kiểm tra đó là phiên bản nào. Không cần cài lại.

### 4.3 Thiết kế phép đo trước/sau

Chưa có số liệu. Mục tiêu: biết công cụ có giảm token **mà không tăng lỗi bỏ sót** hay không.

1. **Tác vụ cố định**, mỗi loại hai bài, từ cùng một commit:
   - Sửa lỗi sim có test ẩn.
   - Rà soát một diff đã cài sẵn 8–10 lỗi biết trước (tất định, rò scope thoại, thiếu key, save cũ…).
   - Sửa một lớp giao diện có tiêu chí tiếp cận.
2. **Nhóm so sánh:** A = không công cụ; B = một câu chỉ dẫn ngắn tương đương; C = công cụ. Nhóm B cần có, vì một câu nhắc có thể đã đủ.
3. **Kiểm soát:** cùng model, cùng mức suy luận, cùng quyền, phiên mới, worktree sạch, thứ tự ngẫu nhiên. Tối thiểu 5 lần mỗi ô.
4. **Ghi:** token vào mới, token ghi cache, token đọc cache, token ra, chi phí, thời gian, số lượt gọi công cụ. Lấy từ dữ liệu sử dụng của phiên, không ước lượng bằng số ký tự. Tính cả token của subagent.
5. **Chất lượng:** lỗi bỏ sót = lỗi cài sẵn không được nêu; báo động giả; test ẩn đạt; số dòng đổi ngoài phạm vi. Người chấm không biết bài thuộc nhóm nào.
6. **Quyết định:** đặt ngưỡng trước khi chạy. Đề xuất: chỉ nhận công cụ nếu trung vị chi phí giảm ít nhất 15% so với B, **và** không bỏ sót thêm lỗi nào thuộc nhóm nghiêm trọng. Báo cáo cả khoảng dao động, không chỉ trung bình.
7. **RTK/Caveman:** thêm một bài mà thông tin quyết định nằm giữa log dài, để bắt lỗi do nén mất dữ liệu.

## 5. Tài liệu quy trình

### 5.1 Hades và hàng đợi hội thoại

- Quan sát [Web]: bài nói "Breathing Life into Greek Myth: The Dialogue of 'Hades'", GDC 2021, Greg Kasavin và Darren Korb. Trang giới thiệu nói về hơn 22.000 dòng thoại, nhóm dưới 20 người, thu âm, xử lý, đưa vào game và vai trò của Early Access. Trong một bài phỏng vấn khác, Kasavin nói trùm nhớ các lần gặp trước và nhóm xây hệ thống để người chơi không bị đứt mạch truyện.
- URL: https://gdcvault.com/play/1026975/ · https://www.gamedeveloper.com/design/roguelikes-and-narrative-design-with-i-hades-i-creative-director-greg-kasavin
- Giới hạn: **chưa xem video hay bản chép lời.** Phần giới thiệu không mô tả thuật toán ưu tiên, nên không được viết "Hades dùng cách sau".
- Ảnh hưởng: thiết kế dưới đây là **đề xuất của dự án**, dùng cho ba lần gặp lại Thư.

Đề xuất chọn thoại sau mỗi lần trở về:
1. Lọc câu đủ điều kiện: scope tuyến, chứng cứ, quyền, đồng đội, số lần chết.
2. Bỏ câu đã có trong `seen`, trừ câu đánh dấu lặp được.
3. Chọn mức ưu tiên cao nhất: `bắt buộc cho mạch truyện` > `phản ứng với việc vừa xảy ra` > `quan hệ` > `lấp chỗ`.
4. Cùng mức: chọn câu có điều kiện cụ thể hơn, rồi theo ID ổn định. Không dùng ngẫu nhiên ngoài RNG có seed.
5. Mỗi lần trở về tối đa một câu bắt buộc. Câu còn lại giữ trong hàng đợi, có điều kiện hết hạn.
6. Hết câu thì im lặng hoặc dùng cử chỉ. Không lặp lại lời thú tội.

`StoryState` đã có `seen`, `deaths` và `roomDeaths`, nên không cần hệ thống mới. Kiểm thử: chết 20 lần liên tiếp mà không lặp câu quan trọng và không rò thoại của tuyến khác.

### 5.2 ink hay JSON hiện tại

- Quan sát [Web, Cục bộ]: ink v1.2.1 (05/05/2026), MIT. `inkjs` 2.4.1 (22/12/2026), MIT; `ink.mjs` 128 KB, 31 KB gzip. ink có knot, stitch, gather, lựa chọn có điều kiện, biến, tunnel, thread.
- URL: https://github.com/inkle/ink/blob/master/Documentation/WritingWithInk.md · https://www.npmjs.com/package/inkjs
- Giới hạn: chưa viết thử cảnh giữ/xóa bản thu bằng ink.
- Ảnh hưởng: **giữ JSON node hiện tại.** ink để chữ ngay trong kịch bản, trong khi hợp đồng dự án tách mọi chuỗi sang `locales/`. ink cũng có trạng thái riêng, dễ thành nguồn sự thật thứ hai bên cạnh `StoryState`.

Xem lại ink khi có từ hai điều sau: người viết mất nhiều thời gian sửa cú pháp JSON hơn là viết; cảnh thường có trên ba tầng lựa chọn lồng nhau; có hơn hai người viết song song và cần xem thử tức thì; hoặc quy tắc tách chuỗi được nới. Phương án giữa đường: viết nháp bằng Inky rồi chuyển sang JSON.

### 5.3 The Level Design Book

- Quan sát [Web]: dựng khối thô (blockout) để thử cấu trúc trước khi làm mỹ thuật; đi thử bằng nhân vật thật với trọng lực và tốc độ thật; đặt hình người làm thước đo; phần lớn khối thô sẽ không qua được lần thử đầu. "Flow" là cảm giác di chuyển, chỉ kiểm chứng được khi chơi thử. Giấy phép CC BY-NC-SA 4.0.
- URL: https://book.leveldesignbook.com/process/blockout · https://book.leveldesignbook.com/process/layout/flow
- Giới hạn: sách chủ yếu nói về màn 3D. Các tỷ lệ tường và hành lang trong sách không áp thẳng cho 2D ngang.
- Ảnh hưởng: mỗi phòng qua ba bước: khối xám chạy được → 3 người chơi thử → mới vẽ. Lấy thước từ sim: tầm nhảy, tầm né, độ rộng hitbox. Dựng cùng hành lang ở hai thời điểm với chung ba mốc định hướng, và thử người chơi có nhận ra chỗ cũ khi chưa có màu hay không. Không chép hình từ sách vào game.

### 5.4 Checklist tiếp cận

- Nguồn [Web]: https://gameaccessibilityguidelines.com/basic/ · https://gameaccessibilityguidelines.com/intermediate/
- Giới hạn: dưới đây là các mục chọn lọc, diễn đạt lại cho game này. Trạng thái hiện tại của từng mục chưa được kiểm tra.

**Cơ bản, cần có trong bản chơi thử**

- [ ] Đổi được mọi phím và nút tay cầm cho P1, P2; lưu lại sau khi tắt trình duyệt.
- [ ] Đi hết menu bằng chính bàn phím hoặc tay cầm đang chơi.
- [ ] Thoại tiến theo nhịp người chơi, không tự chạy mất chữ.
- [ ] Cỡ chữ mặc định dễ đọc; chữ và nền tương phản cao; định dạng đơn giản.
- [ ] Không thông tin nào chỉ dựa vào màu. Nét chì đứt và mực liền đã khác về hình; đội P1/P2 cũng phải khác về hình hoặc nhãn.
- [ ] Không tín hiệu bắt buộc nào chỉ có âm thanh (nhịp bút, băng tua).
- [ ] Phụ đề cho mọi lời nói quan trọng, có tên người nói.
- [ ] Âm lượng riêng cho nhạc, hiệu ứng, giọng.
- [ ] Không nhấp nháy mạnh hoặc hoa văn lặp dày. Có nút giảm rung màn hình và chớp.
- [ ] Hướng dẫn tương tác cho Tag, Assist, đỡ, né.
- [ ] Nhiều mức khó; tùy chọn giảm tốc độ trong Story.
- [ ] Vào chơi được ngay, không qua nhiều lớp menu.
- [ ] Nêu các tính năng tiếp cận trong game và trên trang tải.

**Trung bình, nên có trước khi phát hành**

- [ ] Có lựa chọn thay cho giữ phím (đỡ: giữ hoặc bật/tắt) và thay cho bấm liên tục.
- [ ] Không bắt buộc bấm nhiều phím cùng lúc, hoặc có một phím thay thế.
- [ ] Phòng tập không thua được, cho cả combo và Tag.
- [ ] Xem lại phím và mục tiêu trong lúc chơi.
- [ ] Tóm tắt cốt truyện khi mở lại save; sổ tay ghi điều đã biết theo đúng tuyến.
- [ ] Tự lưu và lưu tay; ảnh nhỏ hoặc nhãn rõ cho từng ô lưu.
- [ ] Phụ đề đổi được cỡ và nền; bật được trước âm thanh đầu tiên.
- [ ] Phụ đề hoặc hình cho âm nền quan trọng; chỉ hướng nguy hiểm bằng hình.
- [ ] Tùy chọn giảm chuyển động nền, tăng tương phản, phóng giao diện.
- [ ] Chuyển stereo/mono.
- [ ] Đổi độ khó giữa chừng; hỗ trợ parry rộng hơn trong Story.
- [ ] Mời người khuyết tật tham gia chơi thử.

PvP giữ một bộ luật chung. Tùy chọn hiển thị và phím được tự do; tùy chọn đổi thời gian hoặc cửa sổ parry phải do hai bên cùng đồng ý.

## 6. Phông pixel có dấu tiếng Việt

Kiểm tra [Cục bộ]: tải phông, đọc bảng `cmap` (hoặc BDF) và đếm **134** ký tự Việt có dấu dạng dựng sẵn, gồm chữ hoa và chữ thường.

| Phông | Đủ dấu | Giấy phép | Cỡ gốc | Nhận xét khi xem mẫu | Nguồn |
|---|---|---|---|---|---|
| Fusion Pixel 12px proportional latin, bản 2026.11.10 | 134/134 | OFL-1.1 | 12 px | Dấu tách rõ nhất trong nhóm nhỏ | https://github.com/TakWolf/fusion-pixel-font |
| Fusion Pixel 10px proportional latin | 134/134 | OFL-1.1 | 10 px | Đọc được, nhưng hai dấu chồng khá sít; chỉ hợp nhãn ngắn | như trên |
| Fusion Pixel **8px** | 44/134 | OFL-1.1 | 8 px | Thiếu ả, ạ, ằ… | như trên |
| VT323 | 134/134 | OFL | 16 px (cỡ thử) | Đọc được, nét kiểu terminal đậm | https://github.com/google/fonts/tree/main/ofl/vt323 |
| Handjet | 134/134 | OFL | Phông vector biến thiên | Trong mẫu 16 px, chấm chữ i khó thấy; không khớp lưới pixel | https://github.com/google/fonts/tree/main/ofl/handjet |
| GNU Unifont 18.0.02 (11/2026) | 134/134 | OFL-1.1 hoặc GPLv2+ có ngoại lệ nhúng | 16 px | Rõ, rộng; tệp OTF đầy đủ 5,3 MB, phải cắt bớt ký tự | https://unifoundry.com/unifont/ |
| Cozette 1.30.0 | 134/134 (tệp BDF) | MIT | Chưa xác nhận | Chưa xem mẫu | https://github.com/the-moonwitch/Cozette |
| Pixelify Sans | 42/134 | OFL | — | Thiếu ả, ạ, ằ… Không dùng cho tiếng Việt | https://github.com/google/fonts/tree/main/ofl/pixelifysans |

Metadata Google Fonts của Press Start 2P, Silkscreen, Jersey 15/20/25, Doto và DotGothic16 không khai báo tập `vietnamese`.

- **Cỡ tối thiểu, theo mẫu đã xem trên một màn hình ở mức phóng 3 lần:** 10 px cho nhãn ngắn, **12 px** cho câu, 16 px nếu dùng VT323 hoặc Unifont. Đây là nhận định bằng mắt của người viết, chưa phải thử nghiệm người dùng.
- **Chiều cao dòng:** chữ hoa hai dấu như Ẩ, Ỗ cần khoảng trống phía trên. Trong mẫu, dấu của một số phông gần chạm dòng trên. Đặt dòng ít nhất 1,4 lần cỡ chữ và thử với "NGƯỜI GIỮ ẨN SỐ".

**Rủi ro**
- Tên phông có "pixel" không có nghĩa là đủ dấu. Thiếu ký tự sẽ rơi sang phông khác giữa từ.
- Chữ pixel phóng không nguyên lần sẽ mờ. DPR 1,25 hoặc 1,5 cần thử riêng.
- OFL cho nhúng vào game, kể cả bản bán, nhưng phải kèm bản quyền và giấy phép, và không bán riêng phông. Phông đã cắt ký tự có thể phải đổi tên nếu có Reserved Font Name. Cần đọc tệp giấy phép của đúng bản sẽ dùng.
- Fusion Pixel ghép từ nhiều nguồn; giữ cả thư mục `LICENSES`.
- Phông pixel khó đọc hơn với đoạn dài, người thị lực kém và người khó đọc.

**Khuyến nghị:** giữ chữ DOM bằng phông hệ thống cho thoại, sổ tay và cài đặt. Đây là phương án an toàn nhất về dấu, phóng to và trình đọc màn hình. THỬ Fusion Pixel 12px cho tiêu đề và HUD, tự lưu trong repo dạng woff2 đã cắt ký tự, kèm nút "Chữ dễ đọc". Thêm kiểm tra tự động: mọi ký tự trong `locales/vi` phải có trong phông. Phông hệ thống khác nhau giữa Windows, macOS và Android, nên đo tràn chữ trên cả ba.

## 7. Bảng khuyến nghị tổng hợp

| Hạng mục | Quyết định đề xuất | Điều kiện xem lại |
|---|---|---|
| Renderer | Giữ Canvas 2D | Spike cho thấy vượt ngân sách khung hình, hoặc cần shader/ánh sáng |
| Ứng viên thay thế | Phaser 4.3.0 nếu cần framework; PixiJS 8 nếu chỉ cần vẽ nhanh | Sau bảng đo §1.4 |
| Chữ | DOM + phông hệ thống; chuỗi NFC | Người chơi đọc tốt Fusion Pixel 12px |
| Sim | 60 Hz, không hàm siêu việt, replay trên 3 trình duyệt | — |
| Online | Chưa làm; thử Colyseus 0.18 trước | PvP local vui và replay ổn định |
| Rollback P2P | Chỉ là phương án nghiên cứu | Độ trễ máy chủ làm hỏng parry |
| Save | IndexedDB + `persist()` + xuất/nhập tệp | — |
| PvP một bàn phím | Hỗ trợ, có màn hình thử phím; khuyên dùng tay cầm | Kết quả thử trên bàn phím thật |
| Âm thanh | Mở tại nút Bắt đầu | — |
| Hội thoại | Giữ JSON node; thêm mức ưu tiên và `seen` | Tiêu chí ink §5.2 |
| DÙNG | Phaser skills (chỉ khi spike), hai skill của Superpowers | Phép đo §4.3 |
| THỬ | Ponytail bản skill, Impeccable không hook, Playwright CLI, đọc GameForge | Phép đo §4.3 |
| KHÔNG DÙNG | Humanizer cho tiếng Việt, RTK, Caveman, gamedevteam, game-design-director | Có giấy phép hoặc số đo mới |

## 8. Chưa kiểm chứng

1. Hiệu năng, bộ nhớ, độ trễ và kích thước bản build của mọi renderer. Chưa chạy spike nào.
2. Hash sim giống nhau giữa Chromium, Firefox và WebKit.
3. Nội dung video GDC về Hades, gồm cách chọn thoại thật sự.
4. Giá và địa điểm Colyseus Cloud gần Việt Nam; độ trễ thật; tỷ lệ phải dùng TURN.
5. Khả năng chạy của các thư viện rollback JS.
6. Hành vi Safari 7 ngày, toàn màn hình trên iPad, tay cầm trên từng trình duyệt với máy thật.
7. Rollover của bàn phím mà người chơi mục tiêu dùng.
8. Lợi ích token và tỷ lệ bỏ sót lỗi của mọi skill. Số do tác giả công cụ công bố chưa được kiểm lại.
9. Bảo mật mã hook và nhị phân của Ponytail, Impeccable, RTK, Caveman.
10. Phiên bản Superpowers đang có trong môi trường người dùng.
11. PixiJS nhập thẳng Aseprite; KAPLAY hỗ trợ Tiled.
12. Độ đọc của phông pixel với người chơi thật; Reserved Font Name của từng phông.
13. Phông Cozette hiển thị thế nào trong trình duyệt.

## 9. Nhật ký URL

**Mở được (HTTP 200 hoặc đọc được nội dung):** các URL nêu trong từng mục trên, trừ những URL dưới đây.

**Chỉ thấy qua kết quả tìm kiếm, chưa mở trang gốc:** https://www.npmjs.com/package/@tboyt/telegraph · https://deskthority.net/wiki/Rollover,_blocking_and_ghosting

**Đọc qua nguồn tương đương, không mở đúng URL hiển thị:**
- Các trang MDN về Gamepad, Autoplay, requestFullscreen, requestAnimationFrame: đọc bản nguồn tại `raw.githubusercontent.com/mdn/content`.
- Dữ liệu tương thích: đọc tại `raw.githubusercontent.com/mdn/browser-compat-data`.
- Metadata gói npm: đọc bằng `npm view`. README và skill trên GitHub: đọc qua `raw.githubusercontent.com` và GitHub API.

**Lỗi hoặc không dùng được:**

| URL | Kết quả |
|---|---|
| https://www.microsoft.com/applied-sciences/projects/anti-ghosting-keyboard | 403 |
| https://supergiant.fandom.com/wiki/Hades | 403 |
| https://www.youtube.com/results?search_query=Breathing+Life+into+Greek+Myth+Hades | Mở được, không có nội dung dùng được |
| https://www.npmjs.com/package/inkjs · https://www.npmjs.com/package/@tboyt/telegraph | 403 khi gọi bằng `curl`; metadata `inkjs` lấy bằng `npm view` |
| https://github.com/pond3/ggpo | 404 |
| `npm view ggpo` | 404, không có gói |
| `LICENSE` của realityworks/gamedevteam và ronkenx9/game-design-director | 404; GitHub API cũng không nhận diện giấy phép |
| `releases/latest` của hai repo trên | Không có release |
| https://excaliburjs.com/docs/engine · https://excaliburjs.com/docs/clock | Mở được, không thấy nội dung cần tìm; `fixedUpdateFps` đọc từ mã nguồn `engine.ts` |
