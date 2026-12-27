"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CalendarIcon, CheckIcon } from "lucide-react";
import { Carrot } from "@/components/carrot";
import { QuestionLabel } from "@/components/question-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RETENTION_NOTICE } from "@/lib/retention";
import { createPoll, type Question } from "./actions";

const input = "h-10 px-4 md:text-base";
const emptyQuestion = (): Question => ({
  title: "",
  options: ["", "", "", "", ""],
  allowAbstain: false,
});

export function CreateForm() {
  const [state, formAction, pending] = useActionState(createPoll, { error: "" });
  // 값을 state에 담아 두면 저장에 실패해도 입력한 내용이 남아요.
  const [questions, setQuestions] = useState([{ key: 0, ...emptyQuestion() }]);
  const [deadline, setDeadline] = useState("");
  const nextKey = useRef(1);
  // 오류를 본 뒤 무언가 고치면 문구를 지워요. 다시 보내면 새 결과가 나와요.
  const [fixed, setFixed] = useState<typeof state | null>(null);

  function update(key: number, change: Partial<Question>) {
    setQuestions(questions.map((q) => (q.key === key ? { ...q, ...change } : q)));
  }

  return (
    <form
      // action 대신 onSubmit을 써서, 저장에 실패해도 입력한 것이 초기화되지 않게 해요.
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => formAction(formData));
      }}
      onChange={() => setFixed(state)}
      className="flex flex-col gap-12"
    >
      <input type="hidden" name="questions" value={JSON.stringify(questions)} />

      <label className="flex flex-col gap-4">
        <span className="text-xl font-bold">마감</span>
        <span className="flex flex-col gap-2">
          30일 이내
          {/* 휴대폰마다 아이콘이 달라서, 기본 아이콘은 투명하게 두고 달력을 직접 그려요. */}
          <span className="relative flex">
            <Input
              type="datetime-local"
              name="deadline"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={`${input} appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-date-and-time-value]:text-left`}
            />
            <CalendarIcon
              aria-hidden
              className="pointer-events-none absolute top-3 right-4 size-4"
            />
          </span>
        </span>
      </label>

      {/* 묶음은 박스 없이 여백과 글자로만 나눠요 (docs/design.md) */}
      {questions.map((question, index) => (
        <section
          key={question.key}
          aria-labelledby={`q${question.key}`}
          className="flex flex-col gap-4"
        >
          <QuestionLabel id={`q${question.key}`}>일 {index + 1}</QuestionLabel>
          <label className="flex flex-col gap-2">
            정할 일
            <Input
              maxLength={50}
              value={question.title}
              onChange={(e) => update(question.key, { title: e.target.value })}
              className={input}
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <span className="col-span-2">선택지 (2~5개)</span>
            {question.options.map((value, i) => (
              <Input
                key={i}
                aria-label={`일 ${index + 1}의 선택지 ${i + 1}`}
                placeholder={`선택지 ${i + 1}${i < 2 ? "" : " (선택)"}`}
                maxLength={50}
                value={value}
                onChange={(e) =>
                  update(question.key, {
                    options: question.options.map((v, j) =>
                      j === i ? e.target.value : v,
                    ),
                  })
                }
                className={input}
              />
            ))}
          </div>

          <label className="flex items-center gap-2 px-4">
            {/* 기기마다 체크 색이 달라서 직접 그려요: 라임 바탕 + 검정 체크 */}
            <span className="relative flex size-4 shrink-0">
              <input
                type="checkbox"
                checked={question.allowAbstain}
                onChange={(e) =>
                  update(question.key, { allowAbstain: e.target.checked })
                }
                className="peer size-4 appearance-none rounded-lg border border-input outline-none checked:border-primary checked:bg-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <CheckIcon
                aria-hidden
                strokeWidth={3}
                className="pointer-events-none absolute inset-0.5 hidden size-3 text-primary-foreground peer-checked:block"
              />
            </span>
            <span className="flex flex-col">
              <span>
                당근을 흔들게요.
                <Carrot />
              </span>
              <span className="text-xs text-muted-foreground">
                빠질 수 있어요
              </span>
            </span>
          </label>

          {questions.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              onClick={() =>
                setQuestions(questions.filter((q) => q.key !== question.key))
              }
              className="h-12 self-end"
            >
              이 일 빼기
            </Button>
          )}
        </section>
      ))}

      {questions.length < 5 && (
        <Button
          type="button"
          variant="ghost"
          onClick={() =>
            setQuestions([
              ...questions,
              { key: nextKey.current++, ...emptyQuestion() },
            ])
          }
          className="h-12"
        >
          + 일 추가 ({questions.length}/5)
        </Button>
      )}

      {/* 핵심 버튼은 화면 아래에 붙어 있어요 */}
      <div className="sticky bottom-0 flex flex-col gap-2 bg-background py-4">
        <p aria-live="polite" className="text-xs text-destructive">
          {state === fixed ? "" : state.error}
        </p>
        <Button disabled={pending} className="h-12">
          {pending ? "보내는 중..." : "만들기"}
        </Button>
        <p className="text-xs text-muted-foreground">{RETENTION_NOTICE}</p>
      </div>
    </form>
  );
}
