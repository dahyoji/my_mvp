-- S2: 여러 일(1~5개)과 기권 선택지
-- s1_create_poll.sql을 실행한 뒤, SQL Editor에서 전체를 한 번 실행하세요.

begin;

alter table public.questions add column allow_abstain boolean not null default false;

-- 일 1개짜리 예전 만들기 함수는 지우고 새로 만들어요.
drop function public.create_poll(text, text[], timestamptz);

-- p_questions 예: [{"title":"점심","options":["김밥","국수"],"allowAbstain":false}]
-- 중간에 하나라도 잘못되면 함수 전체가 취소되어 아무것도 저장되지 않아요.
create function public.create_poll(p_questions jsonb, p_deadline timestamptz)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_position bigint;
  v_title text;
  v_options text[];
  v_poll_id uuid;
  v_question_id uuid;
begin
  if p_questions is null or jsonb_typeof(p_questions) <> 'array' then
    raise exception '정할 일은 1~5개를 담아 주세요.';
  end if;
  if jsonb_array_length(p_questions) not between 1 and 5 then
    raise exception '정할 일은 1~5개를 담아 주세요.';
  end if;
  if p_deadline is null then
    raise exception '마감 날짜와 시각을 골라 주세요.';
  end if;
  if p_deadline <= now() or p_deadline > now() + interval '30 days' then
    raise exception '마감은 지금 이후부터 30일 이내로 정해 주세요.';
  end if;

  insert into public.polls (deadline) values (p_deadline) returning id into v_poll_id;

  for v_item, v_position in
    select value, ordinality from jsonb_array_elements(p_questions) with ordinality
  loop
    v_title := btrim(coalesce(v_item ->> 'title', ''));
    if v_title = '' or char_length(v_title) > 50 then
      raise exception '%번째 일: 정할 일은 1~50자로 적어 주세요.', v_position;
    end if;
    if coalesce(jsonb_typeof(v_item -> 'options'), '') <> 'array' then
      raise exception '%번째 일: 선택지는 2~5개를 적어 주세요.', v_position;
    end if;

    select coalesce(array_agg(btrim(label) order by n), '{}')
      into v_options
      from jsonb_array_elements_text(v_item -> 'options') with ordinality as t (label, n)
     where btrim(coalesce(label, '')) <> '';

    if cardinality(v_options) not between 2 and 5 then
      raise exception '%번째 일: 선택지는 2~5개를 적어 주세요.', v_position;
    end if;
    if exists (select 1 from unnest(v_options) as o (label) where char_length(label) > 50) then
      raise exception '%번째 일: 선택지는 50자까지 적을 수 있어요.', v_position;
    end if;

    insert into public.questions (poll_id, title, position, allow_abstain)
    values (v_poll_id, v_title, v_position, coalesce((v_item -> 'allowAbstain') = 'true'::jsonb, false))
    returning id into v_question_id;

    insert into public.options (question_id, label, position, draw_order)
    select v_question_id, label, n, row_number() over (order by random())
      from unnest(v_options) with ordinality as t (label, n);
  end loop;

  return v_poll_id;
end;
$$;

create or replace function public.get_poll(p_id uuid)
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
          'allowAbstain', q.allow_abstain,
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

revoke execute on function public.create_poll(jsonb, timestamptz) from public;
grant execute on function public.create_poll(jsonb, timestamptz) to anon;

commit;
