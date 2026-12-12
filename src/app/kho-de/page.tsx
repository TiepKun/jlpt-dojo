'use client';

import {useEffect, useState} from 'react';
import {VStack} from '@astryxdesign/core/Stack';
import {Banner} from '@astryxdesign/core/Banner';
import {Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow} from '@astryxdesign/core/Table';
import {Link} from '@astryxdesign/core/Link';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Page} from '@/components/Page';
import {useProgress} from '@/lib/progress';
import {LEVELS} from '@/lib/types';
import {supabase} from '@/lib/supabase';
import exams from '@/data/exams.json';

type Exam = {level: string; session: string};

/**
 * Kho đề JLPT các năm: link thư mục Google Drive nằm trong bảng `private_exams`
 * (ai cũng đọc được, chỉ chủ web sửa được). Mã nguồn chỉ có danh mục, không có file đề.
 */
export default function ArchivePage() {
  const list = exams as Exam[];
  const {p} = useProgress();
  const [level, setLevel] = useState<string>(p.level);
  useEffect(() => setLevel(p.level), [p.level]);
  const shown = list.filter(e => e.level === level);
  const [links, setLinks] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    if (!supabase) return setLinks({});
    supabase
      .from('private_exams')
      .select('level, session, drive_url')
      .then(({data}) => setLinks(Object.fromEntries((data ?? []).map(r => [r.level + r.session, r.drive_url]))));
  }, []);
  return (
    <Page title="Kho đề JLPT" lead="5 kỳ thi gần nhất của mỗi cấp: đề PDF, đáp án và file nghe trên Google Drive.">
      <VStack gap={4}>
        <Banner
          status="info"
          title="Cách dùng"
          description="Làm đề đủ giờ như thi thật, chấm bằng đáp án, rồi quay lại phần Từ vựng, Ngữ pháp để ôn những chỗ sai."
          collapsible={false}
        />
        <SegmentedControl label="Chọn cấp đề" value={level} onChange={setLevel}>
          {LEVELS.map(l => (
            <SegmentedControlItem key={l} value={l} label={`Đề ${l}`} />
          ))}
        </SegmentedControl>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Kỳ thi {level}</TableHeaderCell>
              <TableHeaderCell>Đề</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map(e => (
              <TableRow key={e.level + e.session}>
                <TableCell>{e.session}</TableCell>
                <TableCell>
                  {links?.[e.level + e.session] ? (
                    <Link href={links[e.level + e.session]} isExternalLink>
                      Mở thư mục đề
                    </Link>
                  ) : links ? (
                    'Chưa có link'
                  ) : (
                    'Đang tải…'
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </VStack>
    </Page>
  );
}
