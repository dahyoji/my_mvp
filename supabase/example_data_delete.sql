-- 예시 데이터와 시험용 링크를 한 번에 지워요. 4주차 지표를 세기 전에 꼭 실행하세요.
-- 딸린 questions, options, ballots, votes는 함께 지워져요. 되돌릴 수 없어요.

delete from public.polls
 where id in (
   -- example_data.sql로 넣은 예시 링크
   '7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401',
   '7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c402',
   -- 개발하면서 Claude가 만든 시험용 링크 (S7시험, S4시험, 결과시험)
   'ef18a01d-5f2a-4046-9ab9-a5e33024383b',
   '65cc0f1c-ed81-4cf0-a09d-c6fa1b92007e',
   '23b2652f-e199-48ae-a109-9103d34bf76c',
   -- 2026-12-27 시안 A 적용 확인용
   'ed9666e4-9e27-4b98-9f6d-ab44f8f3104e',
   '3981dd3b-7509-4cb5-9559-2fbf25651cc2',
   '66233b89-5aa5-4870-9435-661c00cc2503'
 );

-- 남은 링크 확인: 직접 시험하며 만든 링크가 있으면 여기에 보여요.
select p.id,
       p.created_at at time zone 'Asia/Seoul' as created_kst,
       (select string_agg(q.title, ', ' order by q.position)
          from public.questions q where q.poll_id = p.id) as titles,
       (select count(*) from public.ballots b where b.poll_id = p.id) as people
  from public.polls p
 order by p.created_at;
