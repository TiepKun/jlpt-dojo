# Nhập danh sách từ N3 2000 / N1 3000 (sách はじめての日本語能力試験 単語) từ bản lưu trang jtest.net.
#   python3 -I tools/jtest/import_vocab.py <jtest-data.json>
# Chỉ lấy dữ kiện: từ, cách đọc, nghĩa ngắn, quan hệ đồng/trái nghĩa. Câu ví dụ do nhóm tự viết (ex/*.txt).
# Ghi ra data-src/{n3-2000,n1-3000}/: topics.tsv, words.tsv, related.tsv và ex/<bài>.txt cho từ đã có ví dụ
# trong bộ từ cũ của web (dùng lại câu và hình của bộ cũ).
import json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
data = json.load(open(sys.argv[1], encoding='utf8'))
content = json.load(open(os.path.join(ROOT, 'src/data/content.json'), encoding='utf8'))
SETS = {'n3': 'n3-2000', 'n1': 'n1-3000'}
JA = {
 'n3': "人と人との関係|毎日の暮らし①|毎日の暮らし②|私たちの町|勉強しよう！|仕事|楽しいこと|健康のために|自然と暮らし|ニュースで学ぼう！|気持ちを伝えよう！|イメージを伝えよう！",
 'n1': "人と人との関係|生活|家で|学校で|会社で|私の町|健康|趣味|世界|自然|ニュース|状態・イメージ|間違えやすい表現①|間違えやすい表現②",
}
CH_VI = {
 'n3': "Quan hệ giữa người với người|Cuộc sống hàng ngày ①|Cuộc sống hàng ngày ②|Thành phố của chúng ta|Cùng học nào!|Công việc|Những điều vui|Vì sức khỏe|Tự nhiên và cuộc sống|Học qua tin tức|Truyền đạt cảm xúc|Truyền đạt ấn tượng",
 'n1': "Quan hệ giữa người với người|Cuộc sống|Ở nhà|Ở trường|Ở công ty|Thành phố của tôi|Sức khỏe|Sở thích|Thế giới|Thiên nhiên|Tin tức|Trạng thái, hình ảnh|Cách nói dễ nhầm ①|Cách nói dễ nhầm ②",
}
SEC_JA = {
 'n3': "家族|友だちと知り合い|恋人|コミュニケーション|どんな人|時の表現|食生活|料理の道具と材料|料理の作り方|家事|家|お金と銀行|買い物|朝から夜まで|こんなことも|町のようす|町を歩く|電車と新幹線|バス|運転する|学校|勉強|日本の大学|試験|もっとがんばれ！|就職|会社|上下関係|どんな仕事？|パソコンで|旅行|スポーツ|ファッション|おしゃれ|趣味|体|何のサイン？|症状|大丈夫？|病院|自然|明日の天気|暑い日と寒い日|どう変わる？|日本の1年|マスコミ|事件|気をつけよう！|トラブル|データ|性格|うれしい気持ち|ブルーな気分|どんな感じ？|複雑な気持ち|デザイン|人のイメージ|物のイメージ|私たちの社会|国際社会",
 'n1': "家族|友人|知り合い|恋人|いろいろな関係|住まい|食事|料理|日課|時を表す言葉|住まい|家事|料理|休日|引っ越し|学校|勉強|試験|進学|パソコン・スマホ|就職|企業|仕事|上下関係|退職・転職|街|公共|交通|産業|故郷|体と体質|症状①|症状②|病気と治療|美容|競技|ファッション|習い事|本|エンターテインメント|旅のプラン|旅行先で|国|国際関係①|国際関係②|気候と天気|災害|地球環境|大自然|レジャー|事故|事件・トラブル|社会|政治|経済|性格|いい気分|ブルーな気分|プラスのイメージ|マイナスのイメージ|副詞①|副詞②|副詞③・その他|まぎらわしい言葉①|まぎらわしい言葉②|慣用句：顔|慣用句：体|慣用句：その他|いろいろな意味を持つ言葉①|いろいろな意味を持つ言葉②",
}
REL = {'Đồng nghĩa': 'syn', 'Trái nghĩa': 'ant', 'Liên quan': 'rel'}
core = lambda w: re.sub(r'（[^）]*）|\([^)]*\)|［[^］]*］|\[[^\]]*\]|＜[^＞]*＞', '', w).strip()
clean = lambda s: (s or '').replace('|', '/').replace('\t', ' ').strip()

old = {}
for L in ['N3', 'N2', 'N1']:
    for v in content[L]['vocab']:
        if v.get('example'):
            old.setdefault((core(v['word']), v['reading']), v)
            old.setdefault((core(v['word']), None), v)

for lv, name in SETS.items():
    out = os.path.join(ROOT, 'data-src', name)
    os.makedirs(os.path.join(out, 'ex'), exist_ok=True)
    chj, chv, secj = JA[lv].split('|'), CH_VI[lv].split('|'), SEC_JA[lv].split('|')
    T = ['# chương-bài\ttên chương\ttên chương (JP)\ttên bài\ttên bài (JP)']
    W = ['# bài\tsố\ttừ\tcách đọc\tnghĩa']
    R = ['# bài\tsố\tloại (syn/ant/rel)\ttừ\tcách đọc\tnghĩa']
    reused = 0
    for i, s in enumerate(data['vocab'][lv]):
        m = re.search(r'chapter-(\d+)/section-(\d+)', s['h'])
        sid = '%02d-%s' % (int(m.group(1)), m.group(2))
        T.append('\t'.join([sid, chv[int(m.group(1)) - 1], chj[int(m.group(1)) - 1], s['title'].split(' - ')[0].strip(), secj[i]]))
        ex = []
        for k, (w, r, mean, rel) in enumerate(s['rows'], 1):
            W.append('\t'.join([sid, str(k), clean(w), clean(r), clean(mean)]))
            for typ, rw, rr, rm in rel:
                if rw: R.append('\t'.join([sid, str(k), REL.get(typ, 'rel'), clean(rw), clean(rr), clean(rm)]))
            o = old.get((core(w), r)) or old.get((core(w), None))
            if o:
                reused += 1
                ex.append('|'.join([str(k), clean(o['example']), clean(o['exampleVi']), '@' + (o.get('image') or '')]))
        f = os.path.join(out, 'ex', sid + '.txt')
        mine = [l for l in (open(f, encoding='utf8').read().split('\n') if os.path.exists(f) else []) if l and not l.split('|')[-1].startswith('@')]
        open(f, 'w', encoding='utf8').write('\n'.join(sorted(ex + mine, key=lambda l: int(l.split('|')[0]))) + '\n')
    for fn, rows in [('topics.tsv', T), ('words.tsv', W), ('related.tsv', R)]:
        open(os.path.join(out, fn), 'w', encoding='utf8').write('\n'.join(rows) + '\n')
    print(name, len(W) - 1, 'words', len(R) - 1, 'related', 'reused examples', reused)
