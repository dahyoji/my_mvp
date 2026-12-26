import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  SERVICE_AUDIENCE,
  SERVICE_HEADLINE,
  SERVICE_NAME,
} from "@/lib/service";
import { CreateDemo, ResultDemo, VoteDemo } from "./_landing/demos";

// 순서는 docs/slices.md의 핵심 흐름(만들기 → 고르기 → 결과)이에요.
const FEATURES = [
  {
    who: "나서는 팀원",
    title: "한 번 만들어 링크로 보내요",
    lines: ["정할 일과 선택지, 마감을 담아요.", "링크를 복사해 단톡방에 보내요."],
    Demo: CreateDemo,
  },
  {
    who: "나머지 팀원",
    title: "링크를 열고 고르면 끝이에요",
    lines: ["이름이나 별명을 적고 골라요.", "빠질 수 있는 일은 당근을 흔들어요."],
    Demo: VoteDemo,
  },
  {
    who: "팀 모두",
    title: "마감이 지나면 정해져 있어요",
    lines: ["다시 묻지 않아도 결과가 나와요.", "못 고른 사람은 결과를 따라요."],
    Demo: ResultDemo,
  },
];

function Start() {
  return (
    <Button asChild className="h-12 w-full md:w-64">
      <Link href="/new">시작하기</Link>
    </Button>
  );
}

export default function LandingPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-24 p-6">
      <header className="flex flex-col items-center gap-4 pt-12 text-center">
        <p className="text-sm font-bold">{SERVICE_NAME}</p>
        <h1 className="text-3xl font-bold break-keep">{SERVICE_HEADLINE}</h1>
        <p className="text-xs text-muted-foreground">{SERVICE_AUDIENCE}</p>
        <Start />
        <p className="text-xs text-muted-foreground">
          회원가입 없이 링크만으로 써요.
        </p>
      </header>

      {FEATURES.map(({ who, title, lines, Demo }) => (
        <section
          key={title}
          className="grid gap-4 md:grid-cols-2 md:items-center md:gap-12"
        >
          <div className="flex flex-col items-start gap-4">
            <Badge variant="outline">{who}</Badge>
            <h2 className="text-xl font-bold break-keep">{title}</h2>
            <p className="text-muted-foreground break-keep">
              {lines[0]}
              <br />
              {lines[1]}
            </p>
          </div>
          <Demo />
        </section>
      ))}

      <footer className="flex flex-col items-center gap-4 pb-12">
        <p className="text-xl font-bold">다음 약속부터 써 보세요</p>
        <Start />
      </footer>
    </main>
  );
}
