'use client';

import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Badge} from '@astryxdesign/core/Badge';
import {Page} from '@/components/Page';

type Tip = {title: string; tag: string; points: string[]};

const STUDY: Tip[] = [
  {
    title: 'Lịch học mỗi ngày',
    tag: 'Thói quen',
    points: [
      'Học ít nhưng đều: 30–45 phút mỗi ngày hiệu quả hơn 4 tiếng vào cuối tuần.',
      'Thứ tự gợi ý: ôn thẻ đến hạn trước (10–15 phút), sau đó học 10–20 từ mới, 2–3 mẫu ngữ pháp, rồi một bài đọc hoặc nghe.',
      'Giữ chuỗi ngày học trên trang Thống kê. Ngày bận thì chỉ cần ôn hết thẻ đến hạn.',
    ],
  },
  {
    title: 'Từ vựng',
    tag: 'Từ vựng',
    points: [
      'Học theo chủ đề để các từ liên quan nhắc nhau, rồi ôn bằng flashcard để nhớ lâu.',
      'Với mỗi từ, nhìn âm Hán Việt trước: 準備 = CHUẨN BỊ giúp đoán nghĩa và nhớ kanji cùng lúc.',
      'Đọc to câu ví dụ. Nhớ từ trong câu giúp làm tốt dạng 文脈規定 (điền từ theo ngữ cảnh).',
      'Chấm thẻ trung thực: không chắc thì chọn Khó hoặc Quên. Lịch ôn chỉ chính xác khi bạn chấm thật.',
    ],
  },
  {
    title: 'Kanji',
    tag: 'Kanji',
    points: [
      'Học kanji qua từ ghép, không học chữ đơn lẻ. Mỗi chữ nhớ 2–3 từ hay gặp.',
      'Chú ý cặp âm dễ nhầm: trường âm (こうこう / ここう), âm ngắt (がっこう), âm đục (かがく / がか).',
      'Phần đọc kanji trong đề hay bẫy ở trường âm và âm ngắt, nên tập đọc chính xác từng âm tiết.',
    ],
  },
  {
    title: 'Ngữ pháp',
    tag: 'Ngữ pháp',
    points: [
      'Học theo nhóm chức năng (nguyên nhân, điều kiện, nhượng bộ…) để so sánh các mẫu gần nghĩa.',
      'Nhớ cách nối: động từ thể gì, danh từ có cần の hay không. Đề hay bẫy ở chỗ này.',
      'Tự đặt một câu về bản thân cho mỗi mẫu. Câu của mình dễ nhớ hơn câu trong sách.',
    ],
  },
  {
    title: 'Đọc hiểu',
    tag: 'Đọc hiểu',
    points: [
      'Đọc câu hỏi trước, rồi mới đọc bài để biết cần tìm gì.',
      'Để ý từ nối: しかし, つまり, ところが, そのため. Ý chính thường nằm sau しかし và ở đoạn cuối.',
      'Câu hỏi 「それ」「この」 chỉ cái gì: tìm ở câu ngay trước đó.',
      'Tập đọc báo hoặc bài ngắn mỗi ngày để quen tốc độ, không cần hiểu hết từng từ.',
    ],
  },
  {
    title: 'Nghe hiểu',
    tag: 'Nghe hiểu',
    points: [
      'Nghe lần đầu không xem lời thoại. Nghe lại lần hai có lời thoại để tìm chỗ chưa nghe ra.',
      'Shadowing: nghe từng câu rồi nói đuổi theo. Tốc độ 0.8× trước, quen rồi lên 1× và 1.2×.',
      'Trong hội thoại, người nói hay đổi ý ở cuối (やっぱり, でも, じゃあ). Đáp án thường là ý sau cùng.',
    ],
  },
];

const EXAM: Tip[] = [
  {
    title: 'Chiến lược làm bài',
    tag: 'Trong phòng thi',
    points: [
      'Phần từ vựng và ngữ pháp làm nhanh, mỗi câu khoảng 30 giây, để dành thời gian cho đọc hiểu.',
      'Câu không chắc thì khoanh tạm một đáp án và đánh dấu, quay lại sau. Không bỏ trống câu nào vì sai không bị trừ điểm.',
      'Đọc hiểu: làm bài ngắn trước, bài dài và bài tìm thông tin (情報検索) sau.',
      'Nghe hiểu: tranh thủ đọc trước các lựa chọn trong lúc chờ đọc câu hỏi. Đã qua câu nào thì bỏ, không nghĩ lại.',
    ],
  },
  {
    title: 'Điểm đỗ',
    tag: 'Cách tính điểm',
    points: [
      'Với N1–N3, điểm chia ba phần, mỗi phần 60 điểm: kiến thức ngôn ngữ (chữ, từ vựng, ngữ pháp), đọc hiểu và nghe hiểu. Tổng 180 điểm.',
      'Muốn đỗ, cần đạt tổng điểm tối thiểu VÀ không phần nào dưới điểm liệt. Đừng bỏ hẳn phần nào.',
      'Xem mức điểm chính xác của từng cấp trên trang chính thức jlpt.jp trước kỳ thi.',
    ],
  },
  {
    title: 'Luyện đề',
    tag: 'Trước kỳ thi',
    points: [
      'Từ 2–3 tháng trước kỳ thi: mỗi tuần làm 1 đề trong Kho đề, đủ giờ như thi thật.',
      'Sau khi chấm, ghi lại từ và mẫu ngữ pháp sai, tìm chúng trong phần Từ vựng / Ngữ pháp để ôn lại bằng thẻ.',
      'Giữa các đề, làm Thi thử tổng hợp trên web (15–30 phút) để giữ nhịp.',
      'Tuần cuối: không học thêm nhiều nội dung mới, chỉ ôn thẻ và làm lại các câu từng sai.',
    ],
  },
  {
    title: 'Ngày thi',
    tag: 'Chuẩn bị',
    points: [
      'Mang phiếu dự thi, bút chì 2B hoặc HB, tẩy và đồng hồ không có chức năng liên lạc.',
      'Đến sớm ít nhất 30 phút. Ngủ đủ đêm trước còn có ích hơn học khuya.',
      'Nghỉ giữa giờ: ăn nhẹ, không xem lại đáp án phần vừa thi để giữ tinh thần cho phần nghe.',
    ],
  },
];

function TipCard({t}: {t: Tip}) {
  return (
    <Card>
      <VStack gap={2}>
        <HStack gap={2} vAlign="center" hAlign="between">
          <Heading level={3}>{t.title}</Heading>
          <Badge label={t.tag} />
        </HStack>
        <VStack gap={1.5}>
          {t.points.map((x, i) => (
            <Text key={i}>• {x}</Text>
          ))}
        </VStack>
      </VStack>
    </Card>
  );
}

export default function TipsPage() {
  return (
    <Page title="Tips học và làm đề" lead="Cách học từng phần hiệu quả, và cách làm bài thi JLPT để không mất điểm oan.">
      <VStack gap={3}>
        <Heading level={2}>Cách học</Heading>
        <Grid columns={{minWidth: 320}} gap={3}>
          {STUDY.map(t => (
            <TipCard key={t.title} t={t} />
          ))}
        </Grid>
      </VStack>
      <VStack gap={3}>
        <Heading level={2}>Làm đề và đi thi</Heading>
        <Grid columns={{minWidth: 320}} gap={3}>
          {EXAM.map(t => (
            <TipCard key={t.title} t={t} />
          ))}
        </Grid>
      </VStack>
    </Page>
  );
}
