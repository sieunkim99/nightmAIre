-- nightmAIre 저장소 스키마. Supabase 대시보드 → SQL Editor에 붙여넣고 Run.
-- 여러 번 실행해도 안전하다.

-- 세션 로그 (예전 server/data/events.jsonl 한 줄 = 한 행)
create table if not exists public.events (
  id         bigint generated always as identity primary key,
  ts         timestamptz not null default now(),
  type       text not null,
  session_id text,
  payload    jsonb not null default '{}'::jsonb
);
create index if not exists events_session_idx on public.events (session_id);
create index if not exists events_type_ts_idx on public.events (type, ts);

-- RLS를 켜고 정책은 만들지 않는다 → 서버의 secret(service_role) 키로만 읽고 쓸 수 있다.
alter table public.events enable row level security;

-- 장면 그림: 비공개 버킷. 서버가 서명 URL을 만들어 브라우저에 건넨다.
insert into storage.buckets (id, name, public)
values ('dream-images', 'dream-images', false)
on conflict (id) do nothing;
