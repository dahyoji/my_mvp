// 각 일의 라벨: 검정 상자에 주색 글자 (docs/design.md). 주색을 글자색으로 쓰는 유일한 곳이에요.
export function QuestionLabel({
  id,
  children,
}: {
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <h2
      id={id}
      className="max-w-full self-start bg-foreground px-4 py-1 text-base font-bold break-words text-primary"
    >
      {children}
    </h2>
  );
}
