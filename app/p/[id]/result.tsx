export type Result = {
  questions: {
    id: string;
    title: string;
    winnerId: string | null;
    tied: boolean;
    participantCount: number;
    options: { id: string; label: string; names: string[] }[];
    abstainNames: string[];
  }[];
};

export function ResultView({ result }: { result: Result }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="font-semibold">마감됐어요.</p>

      {result.questions.map((question) => {
        const winner = question.options.find((o) => o.id === question.winnerId);

        return (
          <section
            key={question.id}
            className="rounded border border-gray-400 p-3"
          >
            <h2 className="text-xl font-semibold">{question.title}</h2>
            {winner ? (
              <p className="my-2 text-lg font-semibold">
                정해진 것: {winner.label}
              </p>
            ) : (
              <p className="my-2">참여한 사람이 없어 정해지지 않았어요.</p>
            )}
            {question.tied && <p>동률이라 추첨으로 정했어요.</p>}
            <p>하는 사람: {question.participantCount}명</p>
            <ul className="list-disc pl-5">
              {question.options.map((option) => (
                <li key={option.id}>
                  {option.label}: {option.names.length}표
                  {option.names.length > 0 && ` (${option.names.join(", ")})`}
                </li>
              ))}
            </ul>
            {question.abstainNames.length > 0 && (
              <p>빠지는 사람: {question.abstainNames.join(", ")}</p>
            )}
          </section>
        );
      })}

      <p>안 고른 사람은 이 결과를 따라요.</p>
    </div>
  );
}
