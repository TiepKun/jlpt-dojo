# JLPT Dōjō

Web học JLPT N3, N2, N1 bằng tiếng Việt: từ vựng, kanji, ngữ pháp, đọc hiểu, nghe hiểu, flashcard SRS và thi thử tính giờ.

- Next.js 15 (App Router) + [Astryx](https://github.com/meta/astryx) (theme neutral)
- Tiến độ học lưu trong localStorage (`src/lib/progress.tsx`); bước sau nối Supabase Auth để có tài khoản.
- Nội dung công khai ở `src/data/content.json` là nội dung tự soạn. Đề thi và sách có bản quyền không được đưa vào repo; mục **Kho đề riêng** chỉ dành cho tài khoản chủ web.
- Hình minh hoạ irasutoya (nếu dùng) phải tải về `public/illust/` và tuân theo [điều khoản](https://www.irasutoya.com/p/terms.html): web miễn phí, không quảng cáo; nếu có quảng cáo/thu phí thì tối đa 20 hình.

## Chạy

```bash
npm install
npm run dev
```

## Cấu trúc dữ liệu

`src/lib/types.ts`. Mỗi câu hỏi (`Question`) để đáp án đúng ở vị trí đầu tiên; giao diện tự xáo trộn.

## Hình minh họa

Hình trong `public/illust` lấy từ [いらすとや](https://www.irasutoya.com/) (web không quảng cáo, không thu phí nên dùng theo điều khoản miễn phí). `tools/fetch_illust.py` dò hình theo tiêu đề bài, kết quả ở `data-src/illust.tsv` (từ, file, trang gốc); các hình không khớp nghĩa đã được loại tay. Ngữ pháp dùng hình của từ vựng xuất hiện trong câu ví dụ.
