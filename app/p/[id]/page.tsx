import { cookies } from "next/headers";
import { Suspense } from "react";
import { RETENTION_NOTICE } from "@/lib/retention";
import { getSupabase } from "@/lib/supabase";
import { CopyLink } from "./copy-link";
import { ResultView, type Result } from "./result";
import { VoteForm, type Ballot, type Poll } from "./vote-form";
import { VOTER_COOKIE } from "@/lib/voter";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MISSING_LINK = "보관 기간이 지났거나 없는 링크예요";

const formatDeadline = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  dateStyle: "long",
  timeStyle: "short",
});

export default function PollPage({ params }: PageProps<"/p/[id]">) {
  return (
    <main className="mx-auto w-full max-w-md p-6">
      <Suspense fallback={<p>불러오는 중...</p>}>
        <PollView params={params} />
      </Suspense>
    </main>
  );
}

async function PollView({ params }: Pick<PageProps<"/p/[id]">, "params">) {
  const { id } = await params;
  if (!UUID.test(id)) return <p>{MISSING_LINK}</p>;

  const token = (await cookies()).get(VOTER_COOKIE)?.value;
  const supabase = getSupabase();
  const [pollResult, ballotResult] = await Promise.all([
    supabase.rpc("get_poll", { p_id: id }),
    supabase.rpc("get_ballot", {
      p_poll_id: id,
      p_token: token && UUID.test(token) ? token : null,
    }),
  ]);
  const error = pollResult.error ?? ballotResult.error;
  if (error) {
    console.error("poll load failed", error);
    return <p>불러오지 못했어요. 잠시 후 새로고침해 주세요.</p>;
  }
  if (!pollResult.data) return <p>{MISSING_LINK}</p>;
  const poll = pollResult.data as Poll;
  const ballot = ballotResult.data as Ballot;

  // 마감된 뒤에만 결과를 읽어요. 마감 여부는 DB 시각 기준이에요.
  let result: Result | null = null;
  if (ballot.closed) {
    const response = await supabase.rpc("get_result", { p_id: id });
    if (response.error || !response.data) {
      console.error("get_result failed", response.error);
      return <p>결과를 불러오지 못했어요. 잠시 후 새로고침해 주세요.</p>;
    }
    result = response.data as Result;
  }

  return (
    <div className="flex flex-col gap-4">
      <p>마감: {formatDeadline.format(new Date(poll.deadline))} (한국 시간)</p>
      <p>지금까지 고른 사람: {ballot.voterCount}명</p>
      {result ? (
        <ResultView result={result} />
      ) : (
        <VoteForm pollId={id} poll={poll} ballot={ballot} />
      )}
      <CopyLink />
      <p className="text-sm">{RETENTION_NOTICE}</p>
    </div>
  );
}
