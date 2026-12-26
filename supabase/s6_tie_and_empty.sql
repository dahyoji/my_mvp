-- S6: 동률이거나 고른 사람이 없어도 결과가 보이게 하기
-- s5_result.sql을 실행한 뒤, SQL Editor에서 전체를 한 번 실행하세요.

begin;

-- 동률이면 만들 때 저장해 둔 추첨 순서(draw_order)가 가장 앞선 선택지를 뽑아요.
-- 그래서 누가 언제 열어도 같은 결과예요. 추첨 순서 자체는 돌려주지 않아요.
create or replace function public.get_result(p_id uuid)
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
          -- 기권 아닌 표가 0개면 null (정해지지 않음)
          'winnerId', (
            select o.id
              from public.votes v
              join public.options o on o.id = v.option_id
             where v.question_id = q.id
             group by o.id, o.draw_order
             order by count(*) desc, o.draw_order
             limit 1
          ),
          -- 1등이 둘 이상이었는지
          'tied', (
            select count(*) > 1
              from (
                select rank() over (order by count(*) desc) as place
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

commit;
