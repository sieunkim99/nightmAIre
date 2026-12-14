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

-- 참여 가족 (7일 연구). 로그인 대신 사람마다 개인 링크 코드(code)를 발급한다.
-- 이름·나이는 사전 인터뷰·설문에서 연구자가 넣는다. 코드와 실제 사람의 대응·연락처는 여기 두지 않는다.
create table if not exists public.families (
  id         text primary key,
  label      text not null,
  test       boolean not null default true,
  note       text,
  created_at timestamptz not null default now()
);

create table if not exists public.participants (
  id         text primary key,
  family_id  text not null references public.families(id) on delete cascade,
  role       text not null check (role in ('child', 'parent')),
  code       text not null unique,
  name       text,
  age        int,
  band       text,
  state      jsonb not null default '{}'::jsonb,  -- 웹앱 상태: 조수, 시작일, 꿈들(재료·악몽·What if)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists participants_family_idx on public.participants (family_id);

alter table public.families enable row level security;
alter table public.participants enable row level security;

-- 링크 끊기: revoked가 true면 그 사람의 링크는 열리지 않는다 (다시 발급하면 새 코드가 생기고 false로 돌아간다).
alter table public.participants add column if not exists revoked boolean not null default false;

-- 보호자와 아이의 관계 (엄마, 아빠 등). 아이 화면에서 "지현 (엄마)"처럼 보여 주는 데 쓴다. 비어 있으면 "보호자"로 보인다.
alter table public.participants add column if not exists relation text;
