-- codeIO 초기 스키마
-- 콘텐츠(챕터·문제·테스트)는 Git(src/content)에서 관리하고, DB에는 사용자 데이터만 둔다.
-- 적용: Supabase 대시보드 SQL Editor에 붙여넣거나 `supabase db push`

create table public.submissions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade default auth.uid(),
  problem_slug text not null check (char_length(problem_slug) <= 64),
  language     text not null check (language in ('javascript', 'java')),
  code         text not null check (char_length(code) <= 50000),
  verdict      text not null check (verdict in ('AC', 'WA', 'TLE', 'RE', 'CE')),
  passed_count int  not null check (passed_count >= 0),
  total_count  int  not null check (total_count >= 0),
  created_at   timestamptz not null default now()
);
create index submissions_user_problem_idx on public.submissions (user_id, problem_slug, created_at desc);

create table public.user_progress (
  user_id      uuid not null references auth.users (id) on delete cascade,
  problem_slug text not null,
  status       text not null check (status in ('attempted', 'solved')),
  solved_at    timestamptz,
  updated_at   timestamptz not null default now(),
  primary key (user_id, problem_slug)
);

-- RLS: 내 데이터만 읽고 쓴다. 클라이언트 코드에 버그가 있어도 DB가 막는다.
-- https://supabase.com/docs/guides/database/postgres/row-level-security
alter table public.submissions   enable row level security;
alter table public.user_progress enable row level security;

create policy "own submissions read"   on public.submissions for select to authenticated using ((select auth.uid()) = user_id);
create policy "own submissions insert" on public.submissions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own progress read"      on public.user_progress for select to authenticated using ((select auth.uid()) = user_id);
-- user_progress는 아래 트리거만 쓴다(사용자가 직접 수정 불가).

create or replace function public.sync_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_progress (user_id, problem_slug, status, solved_at)
  values (
    new.user_id,
    new.problem_slug,
    case when new.verdict = 'AC' then 'solved' else 'attempted' end,
    case when new.verdict = 'AC' then new.created_at end
  )
  on conflict (user_id, problem_slug) do update
    set status     = case when public.user_progress.status = 'solved' or excluded.status = 'solved' then 'solved' else 'attempted' end,
        solved_at  = coalesce(public.user_progress.solved_at, excluded.solved_at),
        updated_at = now();
  return new;
end;
$$;

create trigger submissions_sync_progress
after insert on public.submissions
for each row execute function public.sync_progress();
