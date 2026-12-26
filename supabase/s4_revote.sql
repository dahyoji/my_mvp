-- S4: 마감 전에 다시 고르기
-- s3_vote.sql을 실행한 뒤, SQL Editor에서 전체를 한 번 실행하세요.

begin;

-- 달라진 점: 이미 고른 일을 다시 보내면 거절하지 않고 새 선택으로 바꿔요.
-- 같은 브라우저(p_token)의 선택만, 마감 전에만 바뀌어요. 이름은 처음 적은 것을 그대로 써요.
create or replace function public.submit_vote(p_poll_id uuid, p_token uuid, p_name text, p_choices jsonb)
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

  -- 처음 고를 때만 이름을 받아요.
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

    insert into public.votes (ballot_id, question_id, option_id, is_abstain)
    values (v_ballot_id, v_question_id, v_option_id, v_option_id is null)
    on conflict (ballot_id, question_id)
    do update set option_id = excluded.option_id, is_abstain = excluded.is_abstain;
  end loop;
end;
$$;

commit;
