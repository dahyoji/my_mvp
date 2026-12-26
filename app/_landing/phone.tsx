// 아이폰 테두리. 그림이라서 화면 읽기 프로그램과 키보드에는 잡히지 않아요.
// 아래 1/3은 잘라요: 전체 높이 536px 중 360px만 보여요 (docs/design.md의 랜딩 예외).
export function Phone({
  ref,
  children,
}: {
  ref: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
}) {
  return (
    <div
      ref={ref}
      aria-hidden
      inert
      className="mx-auto h-90 w-64 overflow-hidden select-none"
    >
      <div className="h-134 overflow-hidden rounded-phone border-8 border-foreground bg-background">
        <div className="relative size-full overflow-hidden">
          {/* 실제 화면 너비(375px)로 그린 뒤 240px에 맞게 줄여요 */}
          <div className="absolute top-0 left-0 h-203 w-93.75 origin-top-left scale-64 bg-background">
            <div className="flex h-12 items-center justify-center">
              <div className="h-6 w-24 rounded-4xl bg-foreground" />
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
