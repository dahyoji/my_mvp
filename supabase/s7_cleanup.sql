-- S7: 마감 90일 뒤 자동 삭제
-- s1~s6 SQL을 실행한 뒤, SQL Editor에서 전체를 한 번 실행하세요.

begin;

-- 예약 실행 기능(Supabase Cron)을 켜요.
create extension if not exists pg_cron with schema pg_catalog;

-- 마감이 90일 넘게 지난 링크를 지우고, 지운 개수를 돌려줘요.
-- 딸린 questions, options, ballots, votes는 on delete cascade로 함께 지워져요.
create function public.delete_expired_polls()
returns integer
language sql
set search_path = ''
as $$
  with deleted as (
    delete from public.polls
     where deadline < now() - interval '90 days'
    returning 1
  )
  select count(*)::integer from deleted;
$$;

-- 방문자는 실행할 수 없어요. Supabase는 새 함수에 anon 실행 권한을 자동으로 주기 때문에
-- public뿐 아니라 anon, authenticated에서도 따로 빼야 해요.
revoke execute on function public.delete_expired_polls() from public, anon, authenticated;

-- 하루 한 번: 18:00 UTC = 한국 시간 새벽 3시
select cron.schedule(
  'delete-expired-polls',
  '0 18 * * *',
  'select public.delete_expired_polls()'
);

commit;
