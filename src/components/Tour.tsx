'use client';

import {useCallback, useEffect, useLayoutEffect, useState} from 'react';
import type {CSSProperties} from 'react';
import {usePathname} from 'next/navigation';
import {Card} from '@astryxdesign/core/Card';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Bear} from './Bear';
import {useProgress} from '@/lib/progress';

type Step = {
  /** Phần tử được khoanh: CSS selector, hoặc hàm tìm phần tử. Bỏ trống thì gấu nói ở giữa màn hình. */
  at?: string | (() => Element | null);
  ja?: string;
  text: string;
};

const nav = (href: string) => `nav a[href="${href}"], aside a[href="${href}"], a[href="${href}"]`;
const byText = (tag: string, text: string) => () =>
  [...document.querySelectorAll(tag)].find(e => e.textContent?.trim().startsWith(text)) ?? null;

/** Vòng giới thiệu chung, hiện ở trang đầu tiên người học mở. */
const INTRO: Step[] = [
  {ja: 'こんにちは！', text: 'Mình là Gấu Dōjō. Mình dẫn bạn đi một vòng xem web dùng thế nào nhé, chỉ mất một phút thôi.'},
  {at: '[aria-label="Cấp độ"]', text: 'Đầu tiên, chọn cấp bạn đang ôn: N3, N2 hoặc N1 (trên điện thoại: bấm nút Thêm ở góc dưới). Mọi trang đều đổi theo cấp này.'},
  {at: nav('/'), text: 'Tổng quan: thẻ cần ôn hôm nay và số ngày còn lại đến kỳ thi.'},
  {at: nav('/tu-vung'), ja: 'ここで単語！', text: 'Đây là nơi học từ vựng, chia theo chủ đề. Mỗi ngày nên bắt đầu từ đây.'},
  {at: nav('/kanji'), text: 'Kanji: âm Hán Việt, âm On/Kun, từ ghép, có flashcard và luyện tập.'},
  {at: nav('/ngu-phap'), text: 'Ngữ pháp: chia theo chức năng, mỗi mẫu có ví dụ và câu luyện kiểu đề thi.'},
  {at: nav('/doc-hieu'), text: 'Đọc hiểu: đọc bài ngắn theo chủ đề rồi trả lời câu hỏi.'},
  {at: nav('/nghe-hieu'), text: 'Nghe hiểu: thanh phát có Phát, Tạm dừng, Dừng và chỉnh tốc độ.'},
  {at: nav('/thi-thu'), ja: '模試！', text: 'Thi thử: đề tổng hợp có tính giờ, cùng link đề JLPT chính thức.'},
  {at: nav('/thong-ke'), text: 'Thống kê: chuỗi ngày học, số thẻ đã thuộc, tỉ lệ đúng từng phần.'},
  {at: nav('/tips'), text: 'Tips: cách học và cách làm bài để không mất điểm oan.'},
  {at: nav('/kho-de'), text: 'Kho đề: đề JLPT 5 kỳ gần nhất của N1, N2, N3 trên Google Drive.'},
  {at: nav('/tai-khoan'), text: 'Đăng nhập để lưu tiến độ lên tài khoản, học trên điện thoại hay máy tính đều được.'},
  {at: '[aria-label="Giao diện"]', text: 'Chọn giao diện Sáng, Tối hoặc theo hệ thống.'},
  {
    ja: 'がんばろう！',
    text: 'Thứ tự gợi ý mỗi ngày: Từ vựng → Ngữ pháp → Đọc hoặc Nghe → thỉnh thoảng Thi thử. Muốn xem lại hướng dẫn, bấm "Hướng dẫn" ở cuối thanh bên (trên điện thoại: nút Thêm ở góc dưới).',
  },
];

/** Hướng dẫn riêng từng trang, hiện lần đầu mở trang đó. */
const PAGES: Record<string, Step[]> = {
  '/': [
    {at: byText('h2', 'Flashcard'), text: 'Ôn thẻ từ vựng đến hạn ngay tại đây. Bấm giữa thẻ để lật.'},
    {at: byText('h2', 'Tỉ lệ đúng'), text: 'Tỉ lệ đúng từng phần của cấp đang chọn. Phần nào thấp thì ôn thêm phần đó.'},
  ],
  '/tu-vung': [
    {at: 'input[type="search"]', text: 'Tìm nhanh một từ bằng chữ Nhật, cách đọc, âm Hán Việt hoặc nghĩa.'},
    {at: '[aria-label^="Mở chủ đề"]', ja: 'テーマを選ぼう', text: 'Bấm vào một chủ đề để mở. Thanh dưới cho biết bạn đã học bao nhiêu từ trong chủ đề.'},
    {
      text: 'Trong chủ đề có 3 cách học: Danh sách ô (ảnh, âm Hán, cách đọc, nghĩa | ví dụ), Flashcard (kéo phải = nhớ, kéo trái = quên, bấm mép để chuyển thẻ) và Luyện tập trắc nghiệm.',
    },
  ],
  '/kanji': [
    {at: '[aria-label="Cách học"]', text: 'Chọn Flashcard và bảng để học, hoặc Luyện tập để làm trắc nghiệm.'},
    {at: 'input[type="search"]', text: 'Tìm chữ theo âm Hán Việt, âm đọc hoặc nghĩa.'},
  ],
  '/ngu-phap': [
    {at: '[aria-label^="Mở chủ đề"]', text: 'Ngữ pháp chia theo chức năng: nguyên nhân, điều kiện, nhượng bộ… Học các mẫu gần nghĩa cùng nhau để dễ phân biệt.'},
    {text: 'Mở chủ đề rồi chọn Luyện câu. Có 2 kiểu: Hiện đáp án ngay (mình giải thích luôn từng câu) hoặc Kiểm tra tính giờ (hết giờ mình tổng kết và giải thích tất cả).'},
  ],
  '/doc-hieu': [
    {at: '[aria-label^="Mở chủ đề"]', text: 'Chọn chủ đề. Mẹo: đọc câu hỏi trước rồi mới đọc bài.'},
  ],
  '/nghe-hieu': [
    {at: '[aria-label^="Mở chủ đề"]', text: 'Chọn chủ đề. Trong bài có thanh phát: ▶ Phát / ❚❚ Tạm dừng, ■ Dừng, kéo thanh để nghe lại một câu, chỉnh tốc độ 0.8× đến 1.2×.'},
    {text: 'Nghe và chọn đáp án trước, sau đó mới bấm Hiện lời thoại để kiểm tra chỗ chưa nghe ra.'},
  ],
  '/thi-thu': [
    {at: 'table', ja: '模試の時間だ！', text: 'Đề chia phần như JLPT thật, mỗi phần có giờ riêng. Còn 10 phút mình sẽ nhắc.'},
    {at: '[aria-label="Phạm vi thi"]', text: 'Chọn thi cả đề, hoặc chỉ luyện một phần.'},
    {at: byText('button', 'Bắt đầu'), text: 'Bấm Bắt đầu. Đáp án chỉ hiện sau khi thi xong, kèm điểm theo thang JLPT và lời giải từng câu.'},
    {at: byText('h2', 'Đề JLPT chính thức'), text: 'Muốn luyện đề thật: mở Kho đề, hoặc đề mẫu trên trang chính thức jlpt.jp.'},
  ],
  '/kho-de': [
    {at: '[aria-label="Chọn cấp đề"]', text: 'Chọn cấp đề: N1, N2 hoặc N3.'},
    {
      at: byText('a', 'Mở thư mục đề'),
      ja: 'ドライブを開くよ',
      text: 'Bấm "Mở thư mục đề" để mở Google Drive trong tab mới. Trong đó có PDF đề, đáp án và file nghe. Nếu Drive báo cần quyền, bấm "Yêu cầu quyền truy cập".',
    },
    {text: 'Cách làm tốt nhất: in hoặc mở đề, bấm giờ như thi thật, làm xong mới xem đáp án, rồi ôn lại những từ và mẫu ngữ pháp bị sai.'},
  ],
  '/thong-ke': [
    {text: 'Số liệu ở đây tự cập nhật mỗi khi bạn chấm thẻ hoặc trả lời câu hỏi.'},
    {at: byText('h3', 'Tháng'), ja: '毎日来てね！', text: 'Lịch đánh dấu ✓ những ngày bạn vào học. Vào đủ cả tháng sẽ nhận huy hiệu riêng của tháng đó, 12 tháng có 12 huy hiệu khác nhau.'},
  ],
  '/tai-khoan': [{text: 'Nhập email, mở thư và bấm đường link để đăng nhập. Không cần mật khẩu.'}],
};

type Rect = {top: number; left: number; width: number; height: number};
const PAD = 6;
const BUBBLE_W = 340;

function find(step: Step | undefined): Element | null {
  if (!step?.at) return null;
  const el = typeof step.at === 'string' ? document.querySelector(step.at) : step.at();
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? el : null;
}

/** Hướng dẫn lần đầu: khung chữ nhật chỉ vào từng phần, gấu Dōjō giải thích. */
export function Tour() {
  const path = usePathname();
  const {p, ready, markTour} = useProgress();
  const [queue, setQueue] = useState<{key: string; steps: Step[]}[]>([]);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);

  const start = useCallback(
    (force: boolean) => {
      const q: {key: string; steps: Step[]}[] = [];
      if (force || !p.tours?.intro) q.push({key: 'intro', steps: INTRO});
      const page = PAGES[path];
      if (page && (force || !p.tours?.[path])) q.push({key: path, steps: page});
      setQueue(q);
      setI(0);
    },
    [p.tours, path],
  );

  // Lần đầu vào trang (sau khi đã đọc tiến độ, kể cả từ tài khoản).
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => start(false), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, path]);

  // Nút "Hướng dẫn" ở thanh bên phát sự kiện này để xem lại.
  useEffect(() => {
    const f = () => start(true);
    window.addEventListener('jlpt-tour', f);
    return () => window.removeEventListener('jlpt-tour', f);
  }, [start]);

  const steps = queue.flatMap(t => t.steps.map(s => ({...s, key: t.key})));
  const step = steps[i];

  useLayoutEffect(() => {
    if (!step) return;
    const el = find(step);
    el?.scrollIntoView({block: 'nearest'});
    const measure = () => {
      const e = find(step);
      if (!e) return setRect(null);
      const r = e.getBoundingClientRect();
      setRect({top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2});
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, queue]);

  if (!step) return null;

  const finish = () => {
    queue.forEach(t => markTour(t.key));
    setQueue([]);
  };
  const next = () => {
    const cur = steps[i];
    if (steps[i + 1]?.key !== cur.key) markTour(cur.key);
    if (i + 1 >= steps.length) return finish();
    setI(i + 1);
  };

  const vw = typeof window === 'undefined' ? 1024 : window.innerWidth;
  const vh = typeof window === 'undefined' ? 768 : window.innerHeight;
  const w = Math.min(BUBBLE_W, vw - 24);
  let bubble: CSSProperties;
  if (rect) {
    const right = rect.left + rect.width + 12;
    const below = rect.top + rect.height + 12;
    if (right + w < vw && rect.width < vw / 2) bubble = {left: right, top: Math.max(12, Math.min(rect.top, vh - 260))};
    else if (below + 220 < vh) bubble = {left: Math.max(12, Math.min(rect.left, vw - w - 12)), top: below};
    else bubble = {left: Math.max(12, Math.min(rect.left, vw - w - 12)), top: Math.max(12, rect.top - 240)};
  } else bubble = {left: (vw - w) / 2, top: Math.max(12, vh / 2 - 140)};

  return (
    <>
      {rect ? (
        <VStack
          aria-hidden
          style={{
            position: 'fixed',
            zIndex: 1000,
            pointerEvents: 'none',
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            borderRadius: 'var(--radius-container)',
            outline: '3px solid var(--color-accent)',
            boxShadow: '0 0 0 100vmax var(--color-overlay)',
            transition: 'all 200ms ease-out',
          }}
        />
      ) : (
        <VStack aria-hidden style={{position: 'fixed', inset: 0, zIndex: 1000, background: 'var(--color-overlay)'}} />
      )}
      <VStack role="dialog" aria-label="Hướng dẫn sử dụng" style={{position: 'fixed', zIndex: 1001, width: w, ...bubble}}>
        <Card elevation="high" padding={4}>
          <VStack gap={3}>
            <HStack gap={3} vAlign="start">
              <Bear mood={i + 1 >= steps.length ? 'happy' : 'talk'} size={64} />
              <VStack gap={1}>
                {step.ja && (
                  <Text type="large" weight="semibold">
                    {step.ja}
                  </Text>
                )}
                <Text>{step.text}</Text>
              </VStack>
            </HStack>
            <HStack gap={1} vAlign="center" hAlign="between">
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {i + 1}/{steps.length}
              </Text>
              <HStack gap={1}>
                <Button label="Bỏ qua" variant="ghost" size="sm" onClick={finish} />
                {i > 0 && <Button label="Trước" size="sm" onClick={() => setI(i - 1)} />}
                <Button label={i + 1 >= steps.length ? 'Xong' : 'Tiếp'} variant="primary" size="sm" onClick={next} />
              </HStack>
            </HStack>
          </VStack>
        </Card>
      </VStack>
    </>
  );
}
