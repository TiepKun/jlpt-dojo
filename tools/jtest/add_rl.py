"""Thêm bài đọc / nghe tự soạn vào data-src/{lv}-reading.json | -listening.json.

Dùng: python3 tools/jtest/add_rl.py n2 reading < file
Định dạng (mỗi bài bắt đầu bằng @):
  @topic|kind
  (đọc) các dòng văn bản; (nghe) các dòng  người：lời thoại
  ? câu hỏi        (nghe 即時応答 có thể để trống: "?")
  + đáp án đúng
  - đáp án sai (3 dòng)
  ! giải thích (có thể nhiều dòng !)
Bài đọc có thể có nhiều câu hỏi (lặp lại ?/+/-/!).
Bỏ qua bài có văn bản trùng với bài đã có.
"""
import json
import sys
from pathlib import Path

TOPICS = {'con-nguoi', 'co-the', 'an-uong', 'nha-cua', 'hoc-tap', 'cong-viec', 'giao-thong', 'tien-mua-sam',
          'thien-nhien', 'xa-hoi', 'thong-tin', 'giai-tri', 'cam-xuc', 'khai-niem'}


def parse(src, kind):
    items, cur, q = [], None, None
    for raw in src.splitlines():
        line = raw.rstrip()
        if not line.strip():
            continue
        if line.startswith('@'):
            topic, k = line[1:].split('|')
            assert topic in TOPICS, topic
            cur = {'topic': topic, 'kind': k, 'text': [], 'questions': []}
            items.append(cur)
            q = None
        elif line.startswith('?'):
            q = {'stem': line[1:].strip(), 'options': [], 'explanation': []}
            cur['questions'].append(q)
        elif line.startswith('+'):
            q['options'].insert(0, line[1:].strip())
        elif line.startswith('-'):
            q['options'].append(line[1:].strip())
        elif line.startswith('!'):
            q['explanation'].append(line[1:].strip())
        else:
            cur['text'].append(line.strip())
    out = []
    for it in items:
        for q in it['questions']:
            assert len(q['options']) in (3, 4), (it['text'][:1], q)
            q['explanation'] = '\n'.join(q['explanation'])
        if kind == 'reading':
            out.append({'topic': it['topic'], 'kind': it['kind'], 'text': '\n'.join(it['text']), 'questions': it['questions']})
        else:
            assert len(it['questions']) == 1
            lines = []
            for t in it['text']:
                sp, _, tx = t.partition('：')
                assert tx, t
                lines.append({'speaker': sp, 'text': tx})
            out.append({'topic': it['topic'], 'kind': it['kind'], 'lines': lines, 'question': it['questions'][0]})
    return out


def main():
    lv, kind = sys.argv[1], sys.argv[2]
    f = Path(__file__).resolve().parents[2] / 'data-src' / f'{lv}-{kind}.json'
    data = json.loads(f.read_text())
    key = (lambda x: x['text']) if kind == 'reading' else (lambda x: ''.join(l['text'] for l in x['lines']))
    seen = {key(x) for x in data}
    new = [x for x in parse(sys.stdin.read(), kind) if key(x) not in seen]
    data += new
    f.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
    print(lv, kind, 'added', len(new), 'total', len(data))


if __name__ == '__main__':
    main()
