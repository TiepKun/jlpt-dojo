// Chủ đề cho từ vựng và ngữ pháp, đoán theo nghĩa tiếng Việt (và ví dụ).
// Sửa tay bằng data-src/topic-override.tsv: từ/mẫu<TAB>mã chủ đề.

export const VOCAB_TOPICS = [
  {id: 'con-nguoi', name: 'Con người & quan hệ', kw: ['người', 'bạn', 'gia đình', 'bố', 'mẹ', 'cha', 'vợ', 'chồng', 'con cái', 'trẻ', 'em bé', 'tiền bối', 'hậu bối', 'đàn anh', 'hàng xóm', 'khách', 'quan hệ', 'yêu', 'hẹn hò', 'kết hôn', 'ly hôn', 'cưới', 'họ hàng', 'cháu', 'nam giới', 'nữ giới', 'phụ nữ', 'đàn ông', 'thanh niên', 'người già', 'sinh ra', 'lớn lên', 'chào', 'xin lỗi', 'cảm ơn', 'giới thiệu', 'thăm', 'lời hứa', 'hứa']},
  {id: 'co-the', name: 'Cơ thể & sức khỏe', kw: ['cơ thể', 'mũi', 'răng', 'lưng', 'vai', 'bụng', 'tim', 'máu', 'tóc', 'xương', 'bệnh', 'ốm', 'đau', 'thuốc', 'bác sĩ', 'bệnh viện', 'y tá', 'khám', 'sức khỏe', 'khỏe', 'mệt', 'ho', 'sốt', 'cảm cúm', 'bị thương', 'vết thương', 'chữa', 'điều trị', 'mập', 'gầy', 'cân nặng', 'chiều cao', 'thở', 'mồ hôi', 'nước mắt', 'ngất', 'dị ứng', 'mát-xa', 'giấc ngủ', 'đau đầu', 'cánh tay', 'bàn tay', 'bàn chân', 'con mắt', 'chói mắt', 'buồn ngủ', 'mất ngủ', 'ngủ say', 'ngủ gật', 'da thịt', 'làn da']},
  {id: 'an-uong', name: 'Ăn uống & nấu nướng', kw: ['ăn', 'uống', 'nấu', 'món', 'cơm', 'rau', 'thịt', 'cá', 'trứng', 'bánh', 'nướng', 'luộc', 'chiên', 'rán', 'xào', 'hấp', 'ngọt', 'cay', 'mặn', 'chua', 'đắng', 'bếp', 'đồ ăn', 'thức ăn', 'gạo', 'trà', 'rượu', 'bia', 'cà phê', 'nhà hàng', 'đói', 'thực đơn', 'nguyên liệu', 'gia vị', 'muối', 'hoa quả', 'trái cây', 'đun']},
  {id: 'nha-cua', name: 'Nhà cửa & sinh hoạt', kw: ['nhà', 'phòng', 'giặt', 'dọn', 'quét', 'lau', 'rửa', 'quần áo', 'quần', 'mặc', 'cởi', 'giày', 'mũ', 'tắm', 'đồ đạc', 'đồ dùng', 'bàn', 'ghế', 'giường', 'cửa', 'cửa sổ', 'rác', 'tủ', 'chìa khóa', 'chuyển nhà', 'thuê', 'căn hộ', 'cầu thang', 'vườn', 'trang trí', 'treo', 'dọn dẹp', 'sạch', 'bẩn', 'túi', 'đồng hồ', 'gương', 'áo khoác', 'tiền điện', 'mất điện', 'cái ô', 'chìa khóa', 'khóa cửa', 'tầng lầu']},
  {id: 'hoc-tap', name: 'Học tập & ngôn ngữ', kw: ['học', 'trường', 'lớp', 'thi', 'kiểm tra', 'giáo viên', 'thầy', 'cô giáo', 'sinh viên', 'học sinh', 'nghiên cứu', 'kiến thức', 'sách', 'chữ', 'ngôn ngữ', 'từ vựng', 'ngữ pháp', 'dịch', 'giải thích', 'đáp án', 'tốt nghiệp', 'nhập học', 'luận văn', 'báo cáo', 'tài liệu', 'thư viện', 'từ điển', 'ghi chép', 'đại học', 'luyện tập', 'phát âm', 'ý nghĩa', 'bài tập', 'bài học', 'bài giảng', 'điểm số', 'thi đỗ', 'thi trượt', 'đọc sách', 'chữ viết', 'môn học']},
  {id: 'cong-viec', name: 'Công việc & công ty', kw: ['công ty', 'công việc', 'nhân viên', 'làm việc', 'họp', 'cuộc họp', 'lương', 'khách hàng', 'kinh doanh', 'sản xuất', 'giám đốc', 'trưởng phòng', 'cấp trên', 'cấp dưới', 'đồng nghiệp', 'tuyển', 'phỏng vấn', 'hợp đồng', 'dự án', 'nhiệm vụ', 'phụ trách', 'đi làm', 'tăng ca', 'nghỉ việc', 'thôi việc', 'xin việc', 'chức vụ', 'thăng chức', 'văn phòng', 'nhà máy', 'sản phẩm', 'doanh thu', 'lợi nhuận', 'giao dịch', 'đàm phán', 'thương lượng', 'quản lý', 'kinh nghiệm', 'năng lực', 'chuyên môn', 'chuyên nghiệp', 'thành tích', 'bán hàng', 'tiếp thị', 'đơn hàng']},
  {id: 'giao-thong', name: 'Giao thông & du lịch', kw: ['tàu', 'đi lại', 'du lịch', 'sân bay', 'máy bay', 'khách sạn', 'bản đồ', 'đỗ xe', 'giao thông', 'tắc đường', 'kẹt xe', 'hành lý', 'xuất phát', 'đến nơi', 'khởi hành', 'lên xe', 'xuống xe', 'đổi tàu', 'tai nạn', 'tốc độ', 'ngã tư', 'đèn tín hiệu', 'đèn giao thông', 'băng qua', 'qua đường', 'cảng', 'thuyền', 'tàu thủy', 'xe đạp', 'xe buýt', 'taxi', 'hướng dẫn viên', 'tham quan', 'nước ngoài', 'hộ chiếu', 'phương hướng', 'xe hơi', 'ô tô', 'xe máy', 'lái xe', 'nhà ga', 'đường phố', 'con đường', 'đường đi', 'đường tắt', 'tắc đường', 'đi xe', 'vé tàu']},
  {id: 'tien-mua-sam', name: 'Tiền bạc & mua sắm', kw: ['tiền', 'trả tiền', 'thanh toán', 'cửa hàng', 'siêu thị', 'rẻ', 'đắt', 'tiết kiệm', 'chi phí', 'ngân hàng', 'thuế', 'giảm giá', 'hóa đơn', 'tiền lẻ', 'tiền thừa', 'trả góp', 'vay', 'nợ', 'chi tiêu', 'thu nhập', 'đổi tiền', 'tài khoản', 'hàng hóa', 'mua sắm', 'đặt hàng', 'giao hàng', 'đổi trả', 'tính tiền', 'xa xỉ', 'lãng phí', 'kinh tế gia đình', 'giá cả', 'vật giá', 'tăng giá', 'mua hàng', 'bán hàng', 'thẻ tín dụng', 'học phí', 'cước phí']},
  {id: 'thien-nhien', name: 'Thiên nhiên & thời tiết', kw: ['mưa', 'gió', 'tuyết', 'bão', 'sấm', 'núi', 'sông', 'biển', 'cây', 'hoa', 'cỏ', 'rừng', 'động vật', 'con vật', 'chim', 'chó', 'mèo', 'côn trùng', 'mùa', 'nóng', 'lạnh', 'thời tiết', 'khí hậu', 'nhiệt độ', 'cát', 'mặt trời', 'mặt trăng', 'bầu trời', 'mây', 'động đất', 'thiên tai', 'lũ', 'sóng', 'ẩm', 'nắng', 'trồng', 'nở', 'mùa thu', 'mùa đông', 'mùa hè', 'mùa xuân', 'ngôi sao', 'hòn đá', 'đất đai', 'ngọn lửa', 'cái hồ', 'trời mưa', 'bầu trời', 'ấm áp', 'mát mẻ', 'khô ráo', 'lá cây']},
  {id: 'xa-hoi', name: 'Xã hội, chính trị & kinh tế', kw: ['xã hội', 'chính trị', 'kinh tế', 'luật', 'pháp luật', 'quốc gia', 'đất nước', 'chính phủ', 'bầu cử', 'chiến tranh', 'hòa bình', 'môi trường', 'tội phạm', 'cảnh sát', 'công dân', 'văn hóa', 'lịch sử', 'tôn giáo', 'nghĩa vụ', 'chế độ', 'chính sách', 'thị trường', 'công nghiệp', 'nông nghiệp', 'dân số', 'nông thôn', 'địa phương', 'quốc tế', 'ngoại giao', 'quân đội', 'xét xử', 'tòa án', 'vụ án', 'thủ tướng', 'tổng thống', 'nghị viện', 'quốc hội', 'phúc lợi', 'bảo hiểm', 'thất nghiệp', 'truyền thống', 'phong tục', 'tình nguyện', 'cộng đồng', 'đoàn thể', 'hiệp hội', 'ô nhiễm', 'tài nguyên', 'năng lượng', 'cải cách']},
  {id: 'thong-tin', name: 'Thông tin, truyền thông & công nghệ', kw: ['tin tức', 'tạp chí', 'điện thoại', 'máy tính', 'mạng', 'internet', 'thông tin', 'liên lạc', 'tivi', 'truyền hình', 'chương trình', 'quảng cáo', 'dữ liệu', 'kỹ thuật', 'công nghệ', 'thiết bị', 'phần mềm', 'email', 'tin nhắn', 'thông báo', 'phát sóng', 'xuất bản', 'phóng viên', 'thống kê', 'khoa học', 'phát minh', 'robot', 'điện tử', 'màn hình', 'bàn phím', 'sao chép', 'cài đặt', 'sạc', 'ghi âm', 'ghi hình', 'chụp ảnh', 'camera', 'video', 'máy móc', 'bức thư', 'tờ báo', 'bài báo', 'đăng tải', 'gửi thư']},
  {id: 'giai-tri', name: 'Giải trí, thể thao & nghệ thuật', kw: ['thể thao', 'thi đấu', 'cầu thủ', 'vận động viên', 'bơi', 'tập luyện', 'phim', 'nhạc', 'âm nhạc', 'hát', 'bài hát', 'sở thích', 'tiệc', 'lễ hội', 'trò chơi', 'game', 'nghệ thuật', 'nghệ sĩ', 'buổi hòa nhạc', 'biểu diễn', 'sân khấu', 'kịch', 'múa', 'nhảy', 'leo núi', 'cắm trại', 'câu cá', 'giải trí', 'vô địch', 'kỷ lục', 'huy chương', 'cổ vũ', 'khán giả', 'tiểu thuyết', 'tác phẩm', 'tác giả', 'nhiếp ảnh', 'chơi đùa', 'đội bóng', 'bóng đá', 'chạy bộ', 'chiến thắng', 'thua cuộc', 'bức tranh', 'vẽ tranh', 'truyện tranh']},
  {id: 'cam-xuc', name: 'Cảm xúc & tính cách', kw: ['vui', 'buồn', 'giận', 'sợ', 'lo lắng', 'cảm thấy', 'cảm giác', 'cảm xúc', 'ngại', 'xấu hổ', 'tính cách', 'hiền', 'tử tế', 'tốt bụng', 'nghiêm túc', 'nghiêm khắc', 'lười', 'chăm chỉ', 'tự tin', 'ngạc nhiên', 'bất ngờ', 'cô đơn', 'hạnh phúc', 'đau khổ', 'thất vọng', 'hy vọng', 'nhớ nhung', 'ghen', 'đố kỵ', 'kiêu ngạo', 'khiêm tốn', 'thật thà', 'trung thực', 'dũng cảm', 'nhút nhát', 'bình tĩnh', 'nóng tính', 'kiên nhẫn', 'yên tâm', 'an tâm', 'căng thẳng', 'hồi hộp', 'phấn khích', 'thú vị', 'cảm động', 'tiếc', 'hối hận', 'tôn trọng', 'ngưỡng mộ', 'khinh', 'đáng thương', 'dễ thương', 'tâm trạng', 'tinh thần', 'nỗ lực', 'ích kỷ', 'lịch sự', 'thô lỗ', 'lo lắng', 'yêu thích', 'căm ghét', 'chán nản', 'bực bội', 'thái độ']},
  {id: 'thoi-gian', name: 'Thời gian, số lượng & mức độ', kw: ['thời gian', 'phút', 'sớm', 'muộn', 'trễ', 'kỳ hạn', 'thời hạn', 'thời kỳ', 'giai đoạn', 'tương lai', 'quá khứ', 'hiện tại', 'gần đây', 'dạo này', 'tổng', 'trung bình', 'phần trăm', 'tỉ lệ', 'gấp đôi', 'một nửa', 'toàn bộ', 'một phần', 'kích thước', 'hạn chót', 'lịch', 'kế tiếp', 'cuối cùng', 'đầu tiên', 'thời điểm', 'buổi sáng', 'buổi tối', 'ban đêm', 'hàng ngày', 'mỗi ngày', 'năm ngoái', 'sang năm', 'tuần sau', 'lần đầu', 'số lượng', 'mức độ', 'nhiệt độ', 'chiều dài', 'chiều rộng', 'kéo dài', 'tăng lên', 'giảm bớt']},
];

/** Nhóm cuối cùng theo loại từ, khi nghĩa không khớp chủ đề nào. */
export const VOCAB_FALLBACK = [
  {id: 'dong-tu', name: 'Động từ thường gặp'},
  {id: 'tinh-tu', name: 'Tính chất & trạng thái'},
  {id: 'pho-tu', name: 'Phó từ & từ nối'},
  {id: 'khai-niem', name: 'Khái niệm chung'},
];

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const L = 'a-zàáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ';
const re = kw => new RegExp(`(^|[^${L}])(${kw.map(esc).join('|')})(?![${L}])`, 'gi');
const VT = VOCAB_TOPICS.map(t => ({...t, re: re(t.kw)}));

function score(t, text) {
  return (text.toLowerCase().match(t.re) ?? []).length;
}

function pos(word, reading, meaning) {
  if (/^(một cách|hoàn toàn|rất|hầu như|đột nhiên|bỗng|dần dần|chắc chắn|nhất định|có lẽ|thế nhưng|tuy nhiên|vì vậy|hơn nữa|ngoài ra|trái lại)/i.test(meaning)) return 'pho-tu';
  if (/[うくぐすつぬぶむる]$/.test(word) && /\p{Script=Han}/u.test(word)) return 'dong-tu';
  if (/する$/.test(word)) return 'dong-tu';
  if (/[いな]$/.test(word) && /\p{Script=Han}/u.test(word) && !/[うくぐすつぬぶむる]い$/.test(reading)) return 'tinh-tu';
  if (/^[\p{Script=Hiragana}ー]+$/u.test(word)) {
    if (/[いな]$/.test(word) && !/^(しかし|ただし|つまり)$/.test(word)) return 'tinh-tu';
    return /[うくぐすつぬぶむる]$/.test(word) ? 'dong-tu' : 'pho-tu';
  }
  return 'khai-niem';
}

export function vocabTopic(v) {
  // Nghĩa nặng gấp 3 lần ví dụ.
  let best = null;
  let bestS = 0;
  for (const t of VT) {
    const s = score(t, v.meaning);
    if (s > bestS) {
      best = t.id;
      bestS = s;
    }
  }
  return bestS >= 1 ? best : pos(v.word, v.reading, v.meaning);
}

export const GRAMMAR_TOPICS = [
  {id: 'thoi-diem', name: 'Thời điểm & trình tự', kw: ['khi', 'lúc', 'trong lúc', 'trong khi', 'ngay sau', 'ngay khi', 'vừa mới', 'trước khi', 'sau khi', 'cho đến', 'từ khi', 'nhân dịp', 'đúng lúc', 'nhân tiện', 'suốt', 'đang', 'sắp', 'chừng nào']},
  {id: 'nguyen-nhan', name: 'Nguyên nhân & kết quả', kw: ['vì', 'do', 'bởi', 'nên', 'cho nên', 'kết quả', 'nhờ', 'tại', 'lý do', 'chính vì', 'nguyên nhân', 'thế nên']},
  {id: 'dieu-kien', name: 'Điều kiện & giả định', kw: ['nếu', 'giả sử', 'giá mà', 'hễ', 'trường hợp', 'miễn là', 'chỉ cần', 'nếu không', 'một khi', 'giả như', 'lỡ']},
  {id: 'nhuong-bo', name: 'Nhượng bộ & đối lập', kw: ['mặc dù', 'dù', 'tuy', 'cho dù', 'thế mà', 'vậy mà', 'ngược lại', 'trái với', 'trái lại', 'nhưng', 'bất chấp', 'dẫu', 'chứ không', 'mặt khác', 'thay vì', 'thay cho']},
  {id: 'muc-do', name: 'Mức độ, giới hạn & nhấn mạnh', kw: ['mức', 'đến mức', 'đến nỗi', 'chỉ', 'không chỉ', 'ngay cả', 'thậm chí', 'càng', 'nhất', 'cực kỳ', 'vô cùng', 'giới hạn', 'tối đa', 'ít nhất', 'toàn', 'đầy', 'hết sức', 'quá', 'đến cả', 'huống chi', 'không hề', 'hoàn toàn', 'tột cùng']},
  {id: 'phong-doan', name: 'Phỏng đoán, truyền đạt & tình thái', kw: ['có lẽ', 'chắc', 'hình như', 'nghe nói', 'có vẻ', 'dường như', 'e rằng', 'không chừng', 'nghe đâu', 'chắc chắn', 'lẽ nào', 'không thể nào', 'có khả năng', 'có thể', 'theo như', 'người ta nói', 'trông như']},
  {id: 'y-chi', name: 'Ý chí, nghĩa vụ & khuyên bảo', kw: ['phải', 'nên', 'không được', 'cần', 'định', 'quyết', 'muốn', 'cố', 'đừng', 'hãy', 'khuyên', 'bắt buộc', 'đành', 'không thể không', 'không còn cách', 'buộc phải', 'sẵn sàng', 'có ý']},
  {id: 'danh-gia', name: 'Cảm xúc, đánh giá & quan điểm', kw: ['cảm thấy', 'không khỏi', 'không nhịn được', 'đáng', 'thật là', 'biết bao', 'xứng', 'đúng là', 'quả là', 'đối với', 'theo quan điểm', 'về mặt', 'chính là', 'không gì bằng', 'tiếc', 'không chịu nổi', 'kinh khủng']},
  {id: 'pham-vi', name: 'Đối tượng, phạm vi & quan hệ', kw: ['về', 'liên quan', 'đối với', 'theo', 'dựa trên', 'dựa vào', 'thông qua', 'với tư cách', 'trong phạm vi', 'xoay quanh', 'tùy', 'tương ứng', 'kèm', 'cùng với', 'bao gồm', 'ngoài', 'không kể', 'kể cả', 'bắt đầu từ', 'xét về', 'ứng với', 'nhắm', 'hướng tới', 'dành cho']},
  {id: 'so-sanh', name: 'So sánh, ví dụ & liệt kê', kw: ['so với', 'hơn', 'như', 'giống', 'chẳng hạn', 'ví dụ', 'lúc thì', 'nào là', 'vừa', 'hoặc', 'hay', 'cũng như', 'không bằng', 'chi bằng', 'tương tự']},
];

const GT = GRAMMAR_TOPICS.map(t => ({...t, re: re(t.kw)}));
export function grammarTopic(g) {
  let best = 'khac';
  let bestS = 0;
  for (const t of GT) {
    const s = score(t, g.meaning);
    if (s > bestS) {
      best = t.id;
      bestS = s;
    }
  }
  return best;
}
export const GRAMMAR_FALLBACK = [{id: 'khac', name: 'Mẫu khác'}];
