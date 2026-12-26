-- S1: 일 1개를 만들어 링크 받기
-- Supabase 화면의 SQL Editor에 전체를 붙여넣고 한 번 실행하세요.

begin;

create table public.polls (
  id uuid primary key default gen_random_uuid(),
  deadline timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls (id) on delete cascade,
  title text not null,
  position int not null,
  unique (poll_id, position)
);

create table public.options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  label text not null,
  position int not null,
  draw_order int not null, -- 동률일 때 쓰는 추첨 순서 (화면에 보여주지 않음)
  unique (question_id, position),
  unique (question_id, draw_order)
);

-- 권한: RLS를 켜고 정책은 만들지 않아요. 방문자는 표를 직접 읽거나 쓸 수 없어요.
alter table public.polls enable row level security;
alter table public.questions enable row level security;
alter table public.options enable row level security;
revoke all on public.polls, public.questions, public.options from anon, authenticated;

-- 만들기. 공개 키로 누구나 부를 수 있어서 여기서도 입력을 검사해요.
create function public.create_poll(p_title text, p_options text[], p_deadline timestamptz)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_title text := btrim(coalesce(p_title, ''));
  v_options text[];
  v_poll_id uuid;
  v_question_id uuid;
begin
  select coalesce(array_agg(btrim(label) order by n), '{}')
    into v_options
    from unnest(p_options) with ordinality as t (label, n)
   where btrim(coalesce(label, '')) <> '';

  if v_title = '' or char_length(v_title) > 50 then
    raise exception '정할 일은 1~50자로 적어 주세요.';
  end if;
  if cardinality(v_options) not between 2 and 5 then
    raise exception '선택지는 2~5개를 적어 주세요.';
  end if;
  if exists (select 1 from unnest(v_options) as o (label) where char_length(label) > 50) then
    raise exception '선택지는 50자까지 적을 수 있어요.';
  end if;
  if p_deadline is null then
    raise exception '마감 날짜와 시각을 골라 주세요.';
  end if;
  if p_deadline <= now() or p_deadline > now() + interval '30 days' then
    raise exception '마감은 지금 이후부터 30일 이내로 정해 주세요.';
  end if;

  insert into public.polls (deadline) values (p_deadline) returning id into v_poll_id;
  insert into public.questions (poll_id, title, position)
  values (v_poll_id, v_title, 1)
  returning id into v_question_id;

  insert into public.options (question_id, label, position, draw_order)
  select v_question_id, label, n, row_number() over (order by random())
    from unnest(v_options) with ordinality as t (label, n);

  return v_poll_id;
end;
$$;

-- 읽기. 링크(id)를 아는 경우에만 그 한 건을 돌려줘요. 추첨 순서는 빼요.
create function public.get_poll(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'deadline', p.deadline,
    'questions', (
      select jsonb_agg(
        jsonb_build_object(
          'id', q.id,
          'title', q.title,
          'options', (
            select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label) order by o.position)
              from public.options o
             where o.question_id = q.id
          )
        ) order by q.position
      )
        from public.questions q
       where q.poll_id = p.id
    )
  )
    from public.polls p
   where p.id = p_id;
$$;

revoke execute on function public.create_poll(text, text[], timestamptz) from public;
revoke execute on function public.get_poll(uuid) from public;
grant execute on function public.create_poll(text, text[], timestamptz) to anon;
grant execute on function public.get_poll(uuid) to anon;

commit;
