"use client";

// 핵심 기능 3개를 보여 주는 움직이는 목업이에요. 누르기 → 화면 바뀜 → 결과를 반복해요.
// 데이터는 모두 예시이고, 아무것도 저장하지 않아요.
import { ResultView, type Result } from "@/app/p/[id]/result";
import { Carrot } from "@/components/carrot";
import { QuestionLabel } from "@/components/question-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Phone } from "./phone";
import { useLoop } from "./use-loop";

const input = "h-10 px-4 md:text-base";
const row = "flex min-h-12 items-center gap-2 rounded-lg px-4 py-2";
const enter = "animate-in fade-in duration-300 motion-reduce:animate-none";

// 화면 하나. 바뀔 때 0.3초 동안 나타나요.
function Screen({ children }: { children: React.ReactNode }) {
  return <div className={`flex flex-col gap-12 px-6 ${enter}`}>{children}</div>;
}

// 누르는 순간: 버튼이 살짝 눌리고 손가락 자리가 보여요.
function TapDot() {
  return (
    <span className="absolute top-1/2 left-1/2 size-12 -translate-x-1/2 -translate-y-1/2 animate-in rounded-full bg-muted-foreground/50 duration-300 zoom-in-50 motion-reduce:animate-none" />
  );
}

function Press({
  pressed,
  variant,
  children,
}: {
  pressed: boolean;
  variant?: "default" | "outline";
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant={variant}
      className={`relative h-12 w-full ${pressed ? "translate-y-px" : ""}`}
    >
      {children}
      {pressed && <TapDot />}
    </Button>
  );
}

function Toast({ children }: { children: string }) {
  return (
    <div className="absolute inset-x-6 top-120 animate-in rounded-lg border bg-popover p-4 text-sm duration-300 fade-in slide-in-from-bottom-2 motion-reduce:animate-none">
      {children}
    </div>
  );
}

function Title({ children, meta }: { children: string; meta?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-3xl font-bold">{children}</p>
      {meta && <p className="text-xs text-muted-foreground">{meta}</p>}
    </div>
  );
}

// 1. 만들기 → 링크 복사 → "복사했어요"
export function CreateDemo() {
  const [ref, step] = useLoop([1200, 300, 1000, 300, 1900], 4);

  return (
    <Phone ref={ref}>
      {step < 2 ? (
        <Screen key="form">
          <Title>정할 일 만들기</Title>
          <div className="flex flex-col gap-4">
            <p className="text-xl font-bold">마감</p>
            <Input readOnly value="12월 30일 오후 6:00" className={input} />
          </div>
          <div className="flex flex-col gap-4">
            <QuestionLabel>일 1</QuestionLabel>
            <Input readOnly value="회식 메뉴" className={input} />
            <div className="grid grid-cols-2 gap-2">
              <Input readOnly value="삼겹살" className={input} />
              <Input readOnly value="초밥" className={input} />
            </div>
          </div>
          <Press pressed={step === 1}>만들기</Press>
        </Screen>
      ) : (
        <Screen key="link">
          <div className="flex flex-col gap-4">
            <QuestionLabel>회식 메뉴</QuestionLabel>
            <RadioGroup value="" className="grid-cols-2">
              {["삼겹살", "초밥"].map((label) => (
                <label key={label} className={row}>
                  <RadioGroupItem value={label} />
                  {label}
                </label>
              ))}
            </RadioGroup>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              1개 중 0개 골랐어요 · 마감 후에는 이름과 고른 것이 공개돼요.
            </p>
            <Button type="button" className="h-12">
              보내기
            </Button>
            <Press variant="outline" pressed={step === 3}>
              링크 복사
            </Press>
          </div>
        </Screen>
      )}
      {step === 4 && <Toast>복사했어요</Toast>}
    </Phone>
  );
}

// 2. 고르기 → 보내기 → "내 선택"
export function VoteDemo() {
  const [ref, step] = useLoop([1100, 300, 800, 300, 2300], 4);
  const picked = step >= 1 ? "삼겹살" : "";
  const choices = ["삼겹살", "초밥", "당근을 흔들게요."];

  return (
    <Phone ref={ref}>
      {step < 4 ? (
        <Screen key="vote">
          <Title meta="마감: 12월 30일 오후 6:00 · 지금까지 고른 사람 3명">
            정할 일 고르기
          </Title>
          <label className="flex flex-col gap-2">
            이름 (별명도 괜찮아요)
            <Input readOnly value="서준" className={input} />
          </label>
          <div className="flex flex-col gap-4">
            <QuestionLabel>회식 메뉴</QuestionLabel>
            <RadioGroup value={picked} className="grid-cols-2">
              {choices.map((label, i) => (
                <label
                  key={label}
                  className={`${row} relative has-data-[state=checked]:bg-selected ${i === 2 ? "col-span-2" : ""}`}
                >
                  <RadioGroupItem value={label} />
                  {i === 2 ? (
                    <>
                      <span className="flex flex-col">
                        <span>
                          {label}
                          <Carrot />
                        </span>
                        <span className="text-xs text-muted-foreground">
                          이번에는 참여할 수 없어요
                        </span>
                      </span>
                    </>
                  ) : (
                    label
                  )}
                  {step === 1 && i === 0 && <TapDot />}
                </label>
              ))}
            </RadioGroup>
          </div>
          <Press pressed={step === 3}>보내기</Press>
        </Screen>
      ) : (
        <Screen key="done">
          <Title meta="마감: 12월 30일 오후 6:00 · 지금까지 고른 사람 4명">
            정할 일 고르기
          </Title>
          <div className="flex flex-col gap-4">
            <QuestionLabel>회식 메뉴</QuestionLabel>
            <p className={`${row} bg-selected`}>내 선택: 삼겹살</p>
          </div>
          <Button type="button" variant="outline" className="h-12">
            다시 고르기
          </Button>
        </Screen>
      )}
    </Phone>
  );
}

const RESULT: Result = {
  questions: [
    {
      id: "menu",
      title: "회식 메뉴",
      winnerId: "a",
      tied: false,
      participantCount: 4,
      options: [
        { id: "a", label: "삼겹살", names: ["지민", "서준"] },
        { id: "b", label: "초밥", names: ["하린"] },
        { id: "c", label: "파스타", names: ["도윤"] },
      ],
      abstainNames: [],
    },
  ],
};

// 3. 단톡방의 링크 누르기 → 결과 화면
export function ResultDemo() {
  const [ref, step] = useLoop([1500, 300, 3000], 2);

  return (
    <Phone ref={ref}>
      {step < 2 ? (
        <Screen key="chat">
          <Title meta="마감 시간이 지난 뒤">팀 단톡방</Title>
          <div className="flex flex-col items-start gap-2">
            <p className="rounded-lg bg-muted p-4">회식 메뉴 뭐로 됐어요?</p>
            <p
              className={`relative rounded-lg bg-muted p-4 underline ${step === 1 ? "translate-y-px" : ""}`}
            >
              아까 보낸 투표 링크
              {step === 1 && <TapDot />}
            </p>
          </div>
        </Screen>
      ) : (
        <Screen key="result">
          <Title meta="마감: 12월 30일 오후 6:00 · 고른 사람 4명">
            정해진 결과
          </Title>
          <ResultView result={RESULT} />
        </Screen>
      )}
    </Phone>
  );
}
