-- Вставь ВЕСЬ этот текст в Supabase: слева SQL Editor -> New query -> вставить -> Run.
-- Можно запускать повторно, ничего не сломается.

-- 1. Таблица для данных (заметки, ДЗ, доски, настройки…). Одна запись = один объект.
create table if not exists public.docs (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id      text not null,
  data    jsonb,
  deleted boolean not null default false,
  t       bigint not null,
  srv     timestamptz not null default clock_timestamp(),
  primary key (user_id, id)
);
create index if not exists docs_srv_idx on public.docs (user_id, srv);

-- 2. Защита: каждый видит только свои записи.
alter table public.docs enable row level security;
drop policy if exists "own docs" on public.docs;
create policy "own docs" on public.docs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3. Старая версия записи не может затереть более свежую; время на сервере ставится само.
create or replace function public.docs_guard() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.t < old.t then
    return null;
  end if;
  new.srv := clock_timestamp();
  return new;
end $$;
drop trigger if exists docs_guard on public.docs;
create trigger docs_guard before insert or update on public.docs
  for each row execute function public.docs_guard();

-- 4. Хранилище для файлов (фото, вложения, видео), приватное.
insert into storage.buckets (id, name, public) values ('files', 'files', false)
  on conflict (id) do nothing;
drop policy if exists "own files" on storage.objects;
create policy "own files" on storage.objects for all to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text);

-- 5. Мгновенная синхронизация: сервер сообщает устройствам об изменениях сразу.
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when others then null;
end $$;

-- 6. История приложения: снимки всех данных (откат всего приложения).
create table if not exists public.snapshots (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  kind       text not null default 'auto',
  summary    jsonb,
  size       integer not null default 0,
  data       jsonb not null
);
create index if not exists snapshots_user_idx on public.snapshots (user_id, created_at desc);
alter table public.snapshots enable row level security;
drop policy if exists "own snapshots" on public.snapshots;
create policy "own snapshots" on public.snapshots for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Экономия места: за сутки по снимку в час, за месяц по одному в день, дальше по одному в неделю.
create or replace function public.prune_snapshots() returns void
language plpgsql as $$
begin
  delete from public.snapshots
  where user_id = auth.uid() and kind = 'auto'
    and id not in (
      select distinct on (b) id from (
        select id, created_at,
          case when created_at > now() - interval '1 day'   then date_trunc('hour', created_at)
               when created_at > now() - interval '30 days' then date_trunc('day',  created_at)
               else date_trunc('week', created_at) end as b
        from public.snapshots where user_id = auth.uid() and kind = 'auto'
      ) x order by b, created_at desc);
  delete from public.snapshots
  where user_id = auth.uid() and kind = 'prerestore' and created_at < now() - interval '60 days';
  delete from public.snapshots where id in (
    select id from (
      select id, kind, sum(size) over (order by created_at desc) as run
      from public.snapshots where user_id = auth.uid()
    ) t where run > 150000000 and kind = 'auto');
end $$;

-- 7. Помощник на ИИ: суточный лимит вопросов на человека (защита бесплатной квоты).
create table if not exists public.ai_usage (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  day     date not null default current_date,
  n       integer not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
create or replace function public.ai_hit(max integer default 60) returns boolean
language plpgsql security definer set search_path = public as $$
declare c integer;
begin
  insert into public.ai_usage (user_id, day, n) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set n = public.ai_usage.n + 1
  returning n into c;
  return c <= max;
end $$;
revoke all on function public.ai_hit(integer) from public;
grant execute on function public.ai_hit(integer) to authenticated;
