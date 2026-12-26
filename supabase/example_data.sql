-- 키스크린 확인용 예시 데이터. 지우는 SQL: example_data_delete.sql
-- 4주차 지표를 세기 전에 꼭 지우세요.
-- s1~s7 SQL을 실행한 뒤, SQL Editor에서 전체를 한 번 실행하세요. 다시 실행해도 새로 채워져요.

begin;

-- 예시 링크 두 개는 id를 정해 둬요. 지울 때 이 id로 찾아요.
delete from public.polls
 where id in ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', '7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c402');

-- 1) 채워진 링크: 어제 마감 (결과 화면)
-- 2) 아무도 안 고른 링크: 29일 뒤 마감 (고르기 화면)
insert into public.polls (id, deadline) values
  ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', now() - interval '1 day'),
  ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c402', now() + interval '29 days');

insert into public.questions (poll_id, title, position, allow_abstain) values
  ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', '[예시] 1회차 점심', 1, true),
  ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', '[예시] 2회차 장소', 2, true),
  ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', '[예시] 3회차 간식', 3, true),
  ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', '[예시] 4회차 뒤풀이', 4, true),
  ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c402', '[예시] 연말 행사', 1, true);

insert into public.options (question_id, label, position, draw_order)
select q.id, v.label, v.position, v.position
  from (values
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401'::uuid, 1, 1, '김밥'),
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', 1, 2, '국수'),
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', 2, 1, '회의실'),
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', 2, 2, '카페'),
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', 3, 1, '빵'),
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', 3, 2, '과일'),
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', 4, 1, '치킨'),
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', 4, 2, '피자'),
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c402', 1, 1, '볼링'),
    ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c402', 1, 2, '보드게임')
  ) as v (poll_id, question_position, position, label)
  join public.questions q
    on q.poll_id = v.poll_id and q.position = v.question_position;

-- 고른 사람 5명 (첫 번째 링크)
insert into public.ballots (poll_id, voter_token, name, created_at)
select '7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', gen_random_uuid(), v.name,
       now() - interval '3 days' + v.n * interval '1 minute'
  from (values (1, '지민'), (2, '수아'), (3, '하준'), (4, '도윤'), (5, '서연')) as v (n, name);

-- 1·2 = 선택지 번호, 0 = 빠짐(당근). 줄이 없으면 안 고른 거예요.
-- 지민 4회, 수아·하준 3회 (완주) / 도윤 2회, 서연 1회 (완주 못 함)
-- 2회차는 2:2 동률이라 추첨 안내가 보여요.
insert into public.votes (ballot_id, question_id, option_id, is_abstain)
select b.id, q.id, o.id, v.choice = 0
  from (values
    ('지민', 1, 1), ('지민', 2, 1), ('지민', 3, 2), ('지민', 4, 1),
    ('수아', 1, 1), ('수아', 2, 2), ('수아', 3, 2), ('수아', 4, 0),
    ('하준', 1, 2), ('하준', 2, 1), ('하준', 3, 0), ('하준', 4, 2),
    ('도윤', 1, 1), ('도윤', 2, 2), ('도윤', 3, 0), ('도윤', 4, 0),
    ('서연', 1, 0),                               ('서연', 4, 2)
  ) as v (name, question_position, choice)
  join public.ballots b
    on b.poll_id = '7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401' and b.name = v.name
  join public.questions q
    on q.poll_id = b.poll_id and q.position = v.question_position
  left join public.options o
    on o.question_id = q.id and o.position = v.choice;

commit;

-- 확인: 첫 번째 줄은 일 4, 사람 5, 선택 18 / 두 번째 줄은 일 1, 사람 0, 선택 0
select p.id,
       (select count(*) from public.questions q where q.poll_id = p.id) as questions,
       (select count(*) from public.ballots b where b.poll_id = p.id) as people,
       (select count(*) from public.votes v join public.ballots b on b.id = v.ballot_id
         where b.poll_id = p.id) as votes
  from public.polls p
 where p.id in ('7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c401', '7b0e4c1a-5d2f-4a8b-9c31-e0a1f2b3c402')
 order by p.id;
