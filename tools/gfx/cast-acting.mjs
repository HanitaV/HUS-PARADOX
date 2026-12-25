// Bảng diễn xuất của 40 người trong cảnh thoại: nét mặt mặc định và tư thế tay. dialogue-d.mjs vẽ mặt, cast-pose.mts vẽ tay.
// Tính cách tra ở content/characters/voices.json. Không ai chau mày mặc định; chỉ Chi (soi từng chữ) và Linh (khó chịu khi bỏ bước) có mày hạ nhẹ.
//
// mat (mắt): to | vua | hep | sac | lim | nho | cuoi (híp cười) | nham | nhay (nháy một mắt)
// may (mày): hien | tuoi | lo | nghiem | nghich (một bên nhướn) | met | diem | soi (hạ nhẹ phía trong)
// mieng: mim | cuoi | tuoi (cười mở) | rang (cười lộ răng) | lech | thang | nho | o | meo | buon | rong (cười mím rộng)
// ham (hàm): thon | tron | vuong | dai. nhin: [x, y] hướng con ngươi. tuoi: 0 trẻ, 1 trung niên, 2 già.
// day: độ dày mày. ha: hạ mày mấy px (vành mũ che). mi: mi mắt nữ. ma: má hồng 0–2. son: môi tô. quang: quầng mắt. rau: ria. tan, not: tàn nhang, nốt ruồi.
export const ACTING={
 an:{mat:'to',may:'nghich',mieng:'cuoi',ham:'thon',mi:1,ma:1,tay:'chống hông, vác thước thép',vi:'nhanh nhảu "để tớ sửa", tự tin hơi quá'},
 bich:{mat:'nho',may:'nghich',mieng:'rang',ham:'tron',tuoi:1,mi:1,ma:1,day:2,tay:'vác cờ lê lên vai, tay kia cầm giẻ',vi:'nói to vì quen tiếng máy, xởi lởi chuyện ốc vít'},
 cam:{mat:'cuoi',may:'hien',mieng:'rong',ham:'tron',tuoi:1,mi:1,ma:2,tay:'hai tay bưng hộp bánh',vi:'ấm, hỏi ăn chưa trước khi hỏi việc'},
 chi:{mat:'sac',may:'soi',mieng:'thang',ham:'thon',mi:1,ma:0,tay:'ôm hồ sơ sát ngực, chìa bút',vi:'soi từng chữ, muốn ai cũng tự ký'},
 dat:{mat:'to',may:'nghiem',mieng:'nho',ham:'tron',ma:1,nhin:[1,0],tay:'ghì cuộn nháp trong áo bằng hai tay',vi:'16 tuổi, tập trung, giấu tờ sai'},
 doan:{mat:'lim',may:'met',mieng:'thang',ham:'vuong',tuoi:2,rau:1,day:2,nhin:[0,1],tay:'giơ kìm bấm, tay kia giữ hộp phiếu',vi:'có gì ghi nấy, không bình luận'},
 duong:{mat:'vua',may:'hien',ha:3,mieng:'tuoi',ham:'vuong',tay:'chống cọc tiêu, tay kia chống hông',vi:'người dẫn đường, vững và cởi mở'},
 duy:{mat:'lim',may:'lo',mieng:'meo',ham:'dai',quang:1,nhin:[0,1],tay:'hai ngón đặt lên cổ tay đếm mạch',vi:'kiệt sức sau ca trực'},
 han:{mat:'to',may:'tuoi',mieng:'o',ham:'tron',mi:1,ma:1,tan:1,nhin:[1,0],tay:'che tay lên trán ngó quanh, tay kia lục túi',vi:'lúc nào cũng đang tìm một món đồ'},
 huan:{mat:'hep',may:'diem',mieng:'mim',ham:'thon',tay:'giơ con dấu, tay kia chắp sau lưng',vi:'lịch sự, câu nào cũng như đã đóng dấu'},
 khoi:{mat:'vua',may:'nghich',mieng:'rang',ham:'vuong',day:2,tay:'micro sát miệng, tay kia dang ra',vi:'giọng sân khấu "anh em ơi"'},
 kien:{mat:'lim',may:'lo',mieng:'lech',ham:'thon',quang:1,tay:'áp tay lên tai nghe, tay kia vặn núm',vi:'tự trào, thức khuya nghe tạp âm'},
 lam:{mat:'lim',may:'hien',mieng:'cuoi',ham:'thon',mi:1,ma:1,tay:'nắm quai túi, tay kia ngửa ra hỏi',vi:'nhẹ, mệt vì luôn là người dọn, hay hỏi "rồi đi đâu?"'},
 lang:{mat:'hep',may:'met',mieng:'thang',ham:'dai',nhin:[-2,1],tay:'hai tay vò giẻ lau',vi:'rất ít lời, tránh nhìn người'},
 last_seat:{mat:'nham',may:'diem',mieng:'thang',ham:'thon',tay:'tay nọ nắm khuỷu tay kia',vi:'chậm, có phẩm giá, ngồi yên theo ý mình'},
 linh:{mat:'to',may:'soi',mieng:'nho',ham:'thon',mi:1,ma:0,tay:'giơ một ngón đếm bước, tay kia cầm bình',vi:'cẩn thận, đếm một hai ba'},
 loc:{mat:'vua',may:'lo',mieng:'meo',ham:'thon',ma:2,nhin:[0,2],tay:'cúi chép vào tờ giấy',vi:'viết vội, ngượng khi bị nhìn'},
 luu:{mat:'nhay',may:'tuoi',mieng:'tuoi',ham:'thon',mi:1,ma:1,not:1,son:1,tay:'bút kề má, tay kia giữ tập giấy',vi:'đon đả, ký hộ trong lúc miệng hỏi'},
 mai:{mat:'to',may:'lo',mieng:'buon',ham:'tron',mi:1,ma:1,nhin:[-2,0],tay:'tay chụm trước cằm, tay kia đỡ khuỷu',vi:'cẩn trọng, sợ làm phiền'},
 man:{mat:'cuoi',may:'tuoi',mieng:'tuoi',ham:'tron',tuoi:1,ma:2,day:2,tay:'hai tay chống hông',vi:'nói to, xởi lởi, chủ quán'},
 mien:{mat:'vua',may:'diem',mieng:'cuoi',ham:'thon',mi:1,ma:0,tay:'hai tay cầm ngang thước gỗ',vi:'quan sát, để người kia tự quyết'},
 minh:{mat:'hep',may:'nghich',mieng:'lech',ham:'thon',tay:'đẩy gọng kính, tay kia đỡ khuỷu',vi:'hay sửa thuật ngữ của người khác'},
 moc:{mat:'nhay',may:'diem',mieng:'nho',ham:'tron',tan:1,tay:'giơ cọ ngang tầm mắt để ngắm, tay kia giữ cuộn giấy',vi:'im lặng khi đang nhìn'},
 ngu:{mat:'to',may:'nghich',mieng:'nho',ham:'thon',mi:1,ma:1,nhin:[0,-1],tay:'ngón tay tì cằm, tay kia đỡ khuỷu',vi:'để ý từng đại từ, "mình ở đây là ai?"'},
 nhan:{mat:'nho',may:'nghiem',mieng:'o',ham:'vuong',tuoi:1,mi:1,ma:1,nhin:[-1,1],tay:'ôm chồng gạch, bay gác vai',vi:'vừa nói vừa đếm gạch'},
 nhi:{mat:'to',may:'tuoi',mieng:'tuoi',ham:'tron',mi:1,ma:2,tay:'hai tay ôm đề cương',vi:'hăng hái, gọn gàng'},
 phong:{mat:'nhay',may:'nghich',mieng:'rang',ham:'thon',tay:'tay sau gáy, tay kia chống hông',vi:'vui tính, dự báo sai thì lảng'},
 phuong:{mat:'cuoi',may:'hien',mieng:'cuoi',ham:'thon',tuoi:1,mi:1,ma:1,tay:'hai tay đan len',vi:'mẹ Đạt, tay đan không nghỉ, trêu mà không trách'},
 quang:{mat:'vua',may:'tuoi',mieng:'rang',ham:'vuong',day:3,tay:'giơ nắm đấm, tay kia chống hông',vi:'ồn, đùa trước nghĩ sau'},
 quyen:{mat:'lim',may:'lo',mieng:'mim',ham:'thon',mi:1,quang:1,not:1,tay:'hai tay ôm hộp gỗ',vi:'giọng người mất ngủ, nhẹ và thật'},
 son:{mat:'hep',may:'nghiem',mieng:'thang',ham:'vuong',day:3,tay:'khoanh tay',vi:'ít lời, đứng vững cho người khác dựa'},
 thinh:{mat:'nho',may:'hien',mieng:'cuoi',ham:'vuong',tuoi:2,rau:2,day:2,tay:'giơ chùm chìa, tay kia chắp sau lưng',vi:'thủng thẳng, tính việc bằng số chìa'},
 thu:{mat:'to',may:'diem',mieng:'mim',ham:'thon',mi:1,ma:0,nhin:[0,2],tay:'hai tay nâng tờ can',vi:'nói chậm, đang đọc dấu tẩy'},
 tiep:{mat:'vua',may:'nghich',mieng:'meo',ham:'dai',nhin:[1,3],tay:'giơ cổ tay xem giờ',vi:'vừa nói vừa nhìn đồng hồ'},
 tin:{mat:'vua',may:'tuoi',mieng:'cuoi',ham:'thon',tay:'ôm bảng kẹp, chỉ ngón vào bảng',vi:'nói bằng bảng và chỉ số, thật thà'},
 trac:{mat:'sac',may:'tuoi',mieng:'rong',ham:'dai',tay:'chìa tờ giấy, tay kia đặt lên ngực',vi:'vui, lịch sự, lối nào cũng dẫn về mình'},
 tung:{mat:'to',may:'lo',mieng:'meo',ham:'tron',ma:2,tay:'hai tay ôm chồng phiếu',vi:'18 tuổi, hay xin lỗi'},
 unknown:{tay:'hai tay lồng trong ống tay áo',vi:'chưa lộ tên, không hé gì'},
 vy:{mat:'to',may:'hien',mieng:'rong',ham:'tron',mi:1,ma:2,tay:'hai tay nâng chậu mầm',vi:'chậm rãi, kiên nhẫn với thứ đang lớn'},
 yen:{mat:'vua',may:'hien',mieng:'cuoi',ham:'thon',mi:1,ma:1,tay:'tay đặt lên ngực, tay kia ngửa mời',vi:'chị năm cuối, hỏi rồi chờ người ta nói hết'},
};
