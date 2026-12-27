import { QuestionLabel } from "@/components/question-label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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

// 가장 크게 보이는 것은 "뭘로 정해졌는지" 하나예요.
// 표 수는 작고 흐린 글씨로, 누가 뭘 골랐는지는 그 아래 표로 보여 줘요.

// 일 하나에서 한 사람은 하나만 고르므로 이름 하나가 표의 한 줄이에요.
// 이름이 같은 사람이 있을 수 있어서 이름으로 합치지 않아요.
function PickTable({ question }: { question: Result["questions"][number] }) {
  const columns = [
    ...question.options,
    ...(question.abstainNames.length > 0
      ? [{ id: "abstain", label: "빠짐", names: question.abstainNames }]
      : []),
  ];
  const rows = columns.flatMap((column) =>
    column.names.map((name, i) => ({
      key: `${column.id}-${i}`,
      name,
      columnId: column.id,
    })),
  );
  if (rows.length === 0) return null;

  return (
    <Table aria-label={`${question.title}: 누가 뭘 골랐는지`}>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">이름</TableHead>
          {columns.map((column) => (
            <TableHead
              key={column.id}
              className="h-12 text-center break-keep whitespace-normal"
            >
              {column.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key} className="text-muted-foreground">
            <TableCell className="pl-4">{row.name}</TableCell>
            {columns.map((column) => (
              <TableCell key={column.id} className="text-center">
                {column.id === row.columnId ? (
                  "○"
                ) : (
                  <span className="sr-only">없음</span>
                )}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function ResultView({ result }: { result: Result }) {
  return (
    <div className="flex flex-col gap-12">
      <p>마감됐어요. 안 고른 사람은 이 결과를 따라요.</p>

      {result.questions.map((question) => {
        const winner = question.options.find((o) => o.id === question.winnerId);

        return (
          <section key={question.id} className="flex flex-col gap-4">
            <QuestionLabel>{question.title}</QuestionLabel>
            {winner ? (
              <div className="flex flex-col items-start gap-2">
                <Badge variant="done">정해짐</Badge>
                <p className="text-3xl font-bold break-words">{winner.label}</p>
                {question.tied && (
                  <p className="text-xs text-muted-foreground">
                    동률이라 추첨으로 정했어요.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xl font-bold">
                참여한 사람이 없어 정해지지 않았어요.
              </p>
            )}
            <ul className="flex flex-col gap-2 text-sm break-words text-muted-foreground">
              <li>
                {[
                  ...question.options.map(
                    (o) => `${o.label} ${o.names.length}표`,
                  ),
                  ...(question.abstainNames.length > 0
                    ? [`빠짐 ${question.abstainNames.length}명`]
                    : []),
                ].join(" · ")}
              </li>
              <li>하는 사람 {question.participantCount}명</li>
            </ul>
            <PickTable question={question} />
          </section>
        );
      })}
    </div>
  );
}
