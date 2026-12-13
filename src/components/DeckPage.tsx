'use client';

import {useState} from 'react';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Selector} from '@astryxdesign/core/Selector';
import {Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow} from '@astryxdesign/core/Table';
import {Page} from './Page';
import {Flashcards} from './Flashcards';
import {QuizSet} from './QuizSet';
import {ModeSwitch} from './Topics';
import {kanjiPractice} from '@/lib/practice';
import {useProgress} from '@/lib/progress';
import {getContent} from '@/lib/content';

export function DeckPage({kind}: {kind: 'vocab' | 'kanji'}) {
  const {p} = useProgress();
  const c = getContent(p.level);
  const [find, setFind] = useState('');
  const [mode, setMode] = useState('cards');
  const [part, setPart] = useState('0');
  const f = find.trim().toLowerCase();
  // Kanji nhiều (N1 hơn 1.000 chữ) nên chia thành phần 100 chữ cho flashcard, luyện tập và bảng; tìm kiếm thì tìm trong tất cả.
  const PART = 100;
  const parts = Math.ceil(c.kanji.length / PART);
  const pi = Math.min(Number(part) || 0, Math.max(0, parts - 1));
  const kanjiPart = c.kanji.slice(pi * PART, (pi + 1) * PART);
  const vocab = c.vocab.filter(v => !f || Object.values(v).join(' ').toLowerCase().includes(f));
  const kanji = f ? c.kanji.filter(k => Object.values(k).join(' ').toLowerCase().includes(f)) : kanjiPart;
  return (
    <Page
      title={`${kind === 'vocab' ? 'Từ vựng' : 'Kanji'} ${p.level}`}
      lead={
        kind === 'vocab'
          ? 'Ôn theo lịch lặp lại ngắt quãng. Thẻ chọn Quên sẽ quay lại ngay trong buổi.'
          : 'Âm Hán Việt, âm On, âm Kun và từ ghép thường gặp.'
      }>
      {kind === 'kanji' && <ModeSwitch value={mode} onChange={setMode} modes={[['cards', 'Flashcard và bảng'], ['quiz', 'Luyện tập']]} />}
      {kind === 'kanji' && parts > 1 && (
        <Selector
          label={`Phần (${c.kanji.length} chữ, mỗi phần ${PART} chữ)`}
          value={String(pi)}
          onChange={v => setPart(v ?? '0')}
          options={Array.from({length: parts}, (_, i) => ({
            value: String(i),
            label: `Phần ${i + 1}: chữ ${i * PART + 1}–${Math.min(c.kanji.length, (i + 1) * PART)} (${c.kanji.slice(i * PART, i * PART + 5).map(k => k.char).join('')}…)`,
          }))}
        />
      )}
      {mode === 'quiz' ? (
        <QuizSet key={`${p.level}-${pi}`} deps={[p.level, pi]} make={() => kanjiPractice(kanjiPart, c.kanji).map(q => ({q, section: 'kanji' as const}))} />
      ) : (
      <Grid columns={{minWidth: 340}} gap={6}>
        <Flashcards key={`${p.level}-${pi}`} items={kind === 'vocab' ? c.vocab : kanjiPart} section={kind} />
        <VStack gap={2}>
          <TextInput
            type="search"
            label={`Tìm trong ${kind === 'vocab' ? c.vocab.length : c.kanji.length} mục${kind === 'kanji' && !f && parts > 1 ? ` (đang hiện phần ${pi + 1})` : ''}`}
            placeholder="Gõ chữ Nhật hoặc nghĩa tiếng Việt"
            value={find}
            onChange={setFind}
            hasClear
            startIcon="search"
          />
          {kind === 'vocab' ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Từ</TableHeaderCell>
                  <TableHeaderCell>Cách đọc</TableHeaderCell>
                  <TableHeaderCell>Nghĩa</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vocab.map(v => (
                  <TableRow key={v.id}>
                    <TableCell>{v.word}</TableCell>
                    <TableCell>{v.reading}</TableCell>
                    <TableCell>{v.meaning}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Chữ</TableHeaderCell>
                  <TableHeaderCell>Hán Việt</TableHeaderCell>
                  <TableHeaderCell>Nghĩa</TableHeaderCell>
                  <TableHeaderCell>Âm đọc</TableHeaderCell>
                  <TableHeaderCell>Từ ghép</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kanji.map(k => (
                  <TableRow key={k.id}>
                    <TableCell>{k.char}</TableCell>
                    <TableCell>{k.hanViet}</TableCell>
                    <TableCell>{k.meaning}</TableCell>
                    <TableCell>{k.on} / {k.kun}</TableCell>
                    <TableCell>{k.words}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </VStack>
      </Grid>
      )}
    </Page>
  );
}
