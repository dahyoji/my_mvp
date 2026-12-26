-- S5: 마감 후 결과 보기
-- s3_vote.sql을 실행한 뒤, SQL Editor에서 전체를 한 번 실행하세요.

begin;

-- 마감 전에는 null을 돌려줘서, 남의 이름과 선택이 미리 보이지 않게 해요.
-- 기권은 option_id가 없어서 득표에 들어가지 않아요.
create function public.get_result(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'questions', (
      select jsonb_agg(
        jsonb_build_object(
          'id', q.id,
          'title', q.title,
          -- 1등이 하나일 때만 정해져요. 동률과 0표는 null (S6에서 처리)
          'winnerId', (
            select case when count(*) = 1 then min(top.option_id::text) end
              from (
                select v.option_id, rank() over (order by count(*) desc) as place
                  from public.votes v
                 where v.question_id = q.id and v.option_id is not null
                 group by v.option_id
              ) top
             where top.place = 1
          ),
          'participantCount', (
            select count(*) from public.votes v
             where v.question_id = q.id and v.option_id is not null
          ),
          'options', (
            select jsonb_agg(
              jsonb_build_object(
                'id', o.id,
                'label', o.label,
                'names', coalesce((
                  select jsonb_agg(b.name order by b.created_at)
                    from public.votes v
                    join public.ballots b on b.id = v.ballot_id
                   where v.option_id = o.id
                ), '[]'::jsonb)
              ) order by o.position
            )
              from public.options o
             where o.question_id = q.id
          ),
          'abstainNames', coalesce((
            select jsonb_agg(b.name order by b.created_at)
              from public.votes v
              join public.ballots b on b.id = v.ballot_id
             where v.question_id = q.id and v.is_abstain
          ), '[]'::jsonb)
        ) order by q.position
      )
        from public.questions q
       where q.poll_id = p.id
    )
  )
    from public.polls p
   where p.id = p_id and p.deadline <= now();
$$;

revoke execute on function public.get_result(uuid) from public;
grant execute on function public.get_result(uuid) to anon;

commit;
