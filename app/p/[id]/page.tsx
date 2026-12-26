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
      <Suspense fallback={<Loading />}>
        <PollView params={params} />
      </Suspense>
    </main>
  );
}

// 불러오는 동안: 제목, 일 라벨, 두 칸 선택지가 놓일 자리를 옅게 보여 줘요.
function Loading() {
  return (
    <div role="status" className="flex flex-col gap-12">
      <p className="text-3xl font-bold">불러오는 중...</p>
      <div aria-hidden className="flex animate-pulse flex-col gap-4">
        <div className="h-8 w-1/4 rounded-lg bg-muted" />
        <div className="grid grid-cols-2 gap-2">
          <div className="h-12 rounded-lg bg-muted" />
          <div className="h-12 rounded-lg bg-muted" />
        </div>
      </div>
    </div>
  );
}

// 화면 전체가 안내 하나인 상태 (없는 링크, 불러오기 실패)
function Notice({ title, children }: { title: string; children?: string }) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold break-keep">{title}</h1>
      {children && <p className="text-muted-foreground">{children}</p>}
    </div>
  );
}

async function PollView({ params }: Pick<PageProps<"/p/[id]">, "params">) {
  const { id } = await params;
  if (!UUID.test(id)) return <Notice title={MISSING_LINK} />;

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
    return (
      <Notice title="불러오지 못했어요">잠시 후 새로고침해 주세요.</Notice>
    );
  }
  if (!pollResult.data) return <Notice title={MISSING_LINK} />;
  const poll = pollResult.data as Poll;
  const ballot = ballotResult.data as Ballot;

  // 마감된 뒤에만 결과를 읽어요. 마감 여부는 DB 시각 기준이에요.
  let result: Result | null = null;
  if (ballot.closed) {
    const response = await supabase.rpc("get_result", { p_id: id });
    if (response.error || !response.data) {
      console.error("get_result failed", response.error);
      return (
        <Notice title="결과를 불러오지 못했어요">
          잠시 후 새로고침해 주세요.
        </Notice>
      );
    }
    result = response.data as Result;
  }

  // 화면 순서: 제목 → 고르기(또는 결과) → 링크 복사 (docs/design.md)
  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">
          {result ? "정해진 결과" : "정할 일 고르기"}
        </h1>
        <p className="text-xs text-muted-foreground">
          마감: {formatDeadline.format(new Date(poll.deadline))} (한국 시간)
          {result
            ? ` · 고른 사람 ${ballot.voterCount}명`
            : ` · 지금까지 고른 사람 ${ballot.voterCount}명`}
        </p>
      </header>
      {result ? (
        <ResultView result={result} />
      ) : (
        <VoteForm pollId={id} poll={poll} ballot={ballot} />
      )}
      <div className="flex flex-col gap-2">
        <CopyLink />
        <p className="text-xs text-muted-foreground">{RETENTION_NOTICE}</p>
      </div>
    </div>
  );
}
