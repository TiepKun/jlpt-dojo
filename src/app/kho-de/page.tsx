'use client';

import {VStack} from '@astryxdesign/core/Stack';
import {Banner} from '@astryxdesign/core/Banner';
import {Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow} from '@astryxdesign/core/Table';
import {Page} from '@/components/Page';
import exams from '@/data/exams.json';

type Exam = {level: string; session: string; folder: string};

/**
 * Kho đề thi thật: chỉ chủ tài khoản được xem (sẽ khoá bằng Supabase Auth + RLS).
 * Trang công khai chỉ liệt kê danh mục; nội dung đề không nằm trong mã nguồn.
 */
export default function ArchivePage() {
  const list = exams as Exam[];
  return (
    <Page title="Kho đề riêng" lead="5 kỳ thi gần nhất của mỗi cấp. Chỉ tài khoản chủ web mở được nội dung đề.">
      <VStack gap={4}>
        <Banner
          status="info"
          title="Đề thi có bản quyền"
          description="Đề và file nghe được lưu riêng tư, không đưa vào trang công khai."
          collapsible={false}
        />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Cấp</TableHeaderCell>
              <TableHeaderCell>Kỳ thi</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map(e => (
              <TableRow key={e.level + e.session}>
                <TableCell>{e.level}</TableCell>
                <TableCell>{e.session}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </VStack>
    </Page>
  );
}
