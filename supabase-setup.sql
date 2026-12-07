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
