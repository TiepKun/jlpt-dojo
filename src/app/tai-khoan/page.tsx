'use client';

import {useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {Badge} from '@astryxdesign/core/Badge';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Page} from '@/components/Page';
import {useProgress} from '@/lib/progress';
import {supabase} from '@/lib/supabase';

const SYNC_LABEL = {
  local: 'Chỉ lưu trên máy này',
  syncing: 'Đang đồng bộ…',
  synced: 'Đã đồng bộ với tài khoản',
  error: 'Đồng bộ lỗi, sẽ thử lại ở lần lưu sau',
} as const;

export default function AccountPage() {
  const {user, isOwner, syncState} = useProgress();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!supabase) return;
    setBusy(true);
    setErr('');
    const {error} = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {emailRedirectTo: `${window.location.origin}/tai-khoan`},
    });
    setBusy(false);
    if (error) setErr(error.message);
    else setSent(true);
  };

  return (
    <Page title="Tài khoản" lead="Đăng nhập để giữ tiến độ học trên mọi thiết bị.">
      <Card padding={6}>
        {!supabase ? (
          <Banner
            status="warning"
            title="Chưa cấu hình đăng nhập"
            description="Web đang chạy ở chế độ lưu trên máy. Cần đặt NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY."
            collapsible={false}
          />
        ) : user ? (
          <VStack gap={3}>
            <HStack gap={2} vAlign="center" wrap="wrap">
              <Text weight="semibold">{user.email}</Text>
              {isOwner && <Badge label="Chủ web" />}
            </HStack>
            <Text color="secondary">{SYNC_LABEL[syncState]}</Text>
            <HStack gap={2}>
              <Button label="Đăng xuất" variant="secondary" onClick={() => supabase!.auth.signOut()} />
            </HStack>
          </VStack>
        ) : sent ? (
          <Banner
            status="success"
            title="Đã gửi link đăng nhập"
            description={`Mở email ${email} và bấm vào link. Tiến độ trên máy này sẽ được gộp vào tài khoản.`}
            collapsible={false}
          />
        ) : (
          <VStack gap={3}>
            <TextInput
              type="email"
              label="Email"
              placeholder="ban@vidu.com"
              value={email}
              onChange={setEmail}
            />
            {err && <Banner status="error" title="Không gửi được link" description={err} collapsible={false} />}
            <HStack gap={2}>
              <Button
                label="Gửi link đăng nhập"
                variant="primary"
                isDisabled={busy || !email.includes('@')}
                onClick={send}
              />
            </HStack>
            <Text type="supporting">Không cần mật khẩu. Mỗi lần đăng nhập, web gửi một link vào email của bạn.</Text>
          </VStack>
        )}
      </Card>
    </Page>
  );
}
