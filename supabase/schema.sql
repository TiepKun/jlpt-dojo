-- Chạy một lần trong Supabase → SQL Editor.

-- Tiến độ học: mỗi người một dòng, chỉ chính chủ đọc/ghi được.
create table if not exists public.progress (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
drop policy if exists "own progress" on public.progress;
create policy "own progress" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Chủ web: thêm user id của bạn vào đây sau khi đăng nhập lần đầu.
create table if not exists public.owners (user_id uuid primary key references auth.users on delete cascade);
alter table public.owners enable row level security;
drop policy if exists "see self" on public.owners;
create policy "see self" on public.owners for select using (auth.uid() = user_id);

-- Kho đề riêng: chỉ chủ web xem được link Drive.
create table if not exists public.private_exams (
  level text not null,
  session text not null,
  drive_url text not null,
  primary key (level, session)
);
alter table public.private_exams enable row level security;
drop policy if exists "owners only" on public.private_exams;
-- 2026-12-12: chủ web quyết định để link đề công khai cho mọi người xem.
drop policy if exists "public read" on public.private_exams;
create policy "public read" on public.private_exams for select using (true);

-- Data API: project tạo với "Grant API access to new tables" tắt, nên cấp quyền rõ ràng.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.progress to authenticated;
grant select on public.owners to authenticated;
grant select on public.private_exams to anon, authenticated;
