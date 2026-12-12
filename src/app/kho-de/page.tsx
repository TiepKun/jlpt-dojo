'use client';

import {VStack} from '@astryxdesign/core/Stack';
import {Banner} from '@astryxdesign/core/Banner';
import {Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow} from '@astryxdesign/core/Table';
import {useEffect, useState} from 'react';
import {Link} from '@astryxdesign/core/Link';
import {Page} from '@/components/Page';
import {useProgress} from '@/lib/progress';
import {supabase} from '@/lib/supabase';
import exams from '@/data/exams.json';

type Exam = {level: string; session: string};

/**
 * Kho đề thi thật: link Drive nằm trong bảng `private_exams` của Supabase,
 * RLS chỉ cho tài khoản trong bảng `owners` đọc. Mã nguồn chỉ có danh mục.
 */
export default function ArchivePage() {
  const list = exams as Exam[];
  const {isOwner, user} = useProgress();
  const [links, setLinks] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!supabase || !isOwner) return setLinks({});
    supabase
      .from('private_exams')
      .select('level, session, drive_url')
      .then(({data}) => setLinks(Object.fromEntries((data ?? []).map(r => [r.level + r.session, r.drive_url]))));
  }, [isOwner]);
  return (
    <Page title="Kho đề riêng" lead="5 kỳ thi gần nhất của mỗi cấp. Chỉ tài khoản chủ web mở được nội dung đề.">
      <VStack gap={4}>
        <Banner
          status="info"
          title="Đề thi có bản quyền"
          description="Đề và file nghe được lưu riêng tư, không đưa vào trang công khai."
          collapsible={false}
        />
        {!user && (
          <Banner
            status="warning"
            title="Bạn chưa đăng nhập"
            description="Đăng nhập bằng email chủ web ở trang Tài khoản để thấy link đề."
            collapsible={false}
          />
        )}
        {user && !isOwner && (
          <Banner
            status="warning"
            title="Tài khoản này không phải chủ web"
            description="Chỉ tài khoản chủ web mới mở được đề thi."
            collapsible={false}
          />
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Cấp</TableHeaderCell>
              <TableHeaderCell>Kỳ thi</TableHeaderCell>
              <TableHeaderCell>Đề</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map(e => (
              <TableRow key={e.level + e.session}>
                <TableCell>{e.level}</TableCell>
                <TableCell>{e.session}</TableCell>
                <TableCell>
                  {links[e.level + e.session] ? (
                    <Link href={links[e.level + e.session]} isExternalLink>Mở đề</Link>
                  ) : isOwner ? (
                    'Chưa có link'
                  ) : (
                    'Chỉ chủ web'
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
