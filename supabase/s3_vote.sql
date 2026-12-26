-- S3: 이름을 적고 고르기
-- s2_multi_questions.sql을 실행한 뒤, SQL Editor에서 전체를 한 번 실행하세요.

begin;

create table public.ballots (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls (id) on delete cascade,
  voter_token uuid not null, -- 브라우저를 구분하는 값 (화면에 보여주지 않음)
  name text not null,
  created_at timestamptz not null default now(),
  unique (poll_id, voter_token)
);

create table public.votes (
  ballot_id uuid not null references public.ballots (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  option_id uuid references public.options (id) on delete cascade,
  is_abstain boolean not null default false,
  unique (ballot_id, question_id),
  -- 기권이면 선택지가 비어 있고, 아니면 선택지가 있어야 해요.
  check (is_abstain = (option_id is null))
);

alter table public.ballots enable row level security;
alter table public.votes enable row level security;
revoke all on public.ballots, public.votes from anon, authenticated;

-- 고르기. p_choices 예: [{"questionId":"...","optionId":"..."}], 기권은 optionId가 null
-- 하나라도 잘못되면 전체가 취소돼요.
create function public.submit_vote(p_poll_id uuid, p_token uuid, p_name text, p_choices jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_deadline timestamptz;
  v_ballot_id uuid;
  v_item jsonb;
  v_question_id uuid;
  v_option_id uuid;
  v_allow_abstain boolean;
begin
  select deadline into v_deadline from public.polls where id = p_poll_id;
  if v_deadline is null then
    raise exception '없는 링크예요.';
  end if;
  if v_deadline <= now() then
    raise exception '마감돼서 고를 수 없어요.';
  end if;
  if p_token is null then
    raise exception '저장하지 못했어요. 새로고침해 주세요.';
  end if;
  if p_choices is null or jsonb_typeof(p_choices) <> 'array' then
    raise exception '하나 이상 골라 주세요.';
  end if;
  if jsonb_array_length(p_choices) not between 1 and 5 then
    raise exception '하나 이상 골라 주세요.';
  end if;

  select id into v_ballot_id
    from public.ballots
   where poll_id = p_poll_id and voter_token = p_token
     for update;

  -- 처음 고를 때만 이름을 받아요. 그다음에는 처음 적은 이름을 그대로 써요.
  if v_ballot_id is null then
    if v_name = '' or char_length(v_name) > 20 then
      raise exception '이름은 1~20자로 적어 주세요.';
    end if;
    insert into public.ballots (poll_id, voter_token, name)
    values (p_poll_id, p_token, v_name)
    on conflict (poll_id, voter_token) do nothing
    returning id into v_ballot_id;
    if v_ballot_id is null then
      raise exception '이미 보냈어요. 새로고침해 주세요.';
    end if;
  end if;

  for v_item in select value from jsonb_array_elements(p_choices)
  loop
    v_question_id := (v_item ->> 'questionId')::uuid;
    v_option_id := (v_item ->> 'optionId')::uuid;

    select allow_abstain into v_allow_abstain
      from public.questions
     where id = v_question_id and poll_id = p_poll_id;
    if v_allow_abstain is null then
      raise exception '고를 수 없는 항목이에요.';
    end if;
    if v_option_id is null and not v_allow_abstain then
      raise exception '이 일은 선택지 중에서 골라야 해요.';
    end if;
    if v_option_id is not null and not exists (
      select 1 from public.options where id = v_option_id and question_id = v_question_id
    ) then
      raise exception '고를 수 없는 항목이에요.';
    end if;
    if exists (
      select 1 from public.votes where ballot_id = v_ballot_id and question_id = v_question_id
    ) then
      raise exception '이미 고른 일이 있어요. 새로고침해 주세요.';
    end if;

    insert into public.votes (ballot_id, question_id, option_id, is_abstain)
    values (v_ballot_id, v_question_id, v_option_id, v_option_id is null);
  end loop;
end;
$$;

-- 내 선택 읽기. 남의 이름과 선택은 돌려주지 않고, 고른 사람 수만 알려줘요.
create function public.get_ballot(p_poll_id uuid, p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'closed', p.deadline <= now(),
    'voterCount', (select count(*) from public.ballots b where b.poll_id = p.id),
    'name', (
      select b.name from public.ballots b
       where b.poll_id = p.id and b.voter_token = p_token
    ),
    'choices', coalesce((
      select jsonb_object_agg(v.question_id, v.option_id)
        from public.ballots b
        join public.votes v on v.ballot_id = b.id
       where b.poll_id = p.id and b.voter_token = p_token
    ), '{}'::jsonb)
  )
    from public.polls p
   where p.id = p_poll_id;
$$;

revoke execute on function public.submit_vote(uuid, uuid, text, jsonb) from public;
revoke execute on function public.get_ballot(uuid, uuid) from public;
grant execute on function public.submit_vote(uuid, uuid, text, jsonb) to anon;
grant execute on function public.get_ballot(uuid, uuid) to anon;

commit;
