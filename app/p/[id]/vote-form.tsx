"use client";

import { startTransition, useActionState, useState } from "react";
import { Carrot } from "@/components/carrot";
import { QuestionLabel } from "@/components/question-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { submitVote, type VoteState } from "./actions";

export type Poll = {
  deadline: string;
  questions: {
    id: string;
    title: string;
    allowAbstain: boolean;
    options: { id: string; label: string }[];
  }[];
};

export type Ballot = {
  closed: boolean;
  voterCount: number;
  name: string | null;
  // 일 id -> 고른 선택지 id (기권이면 null)
  choices: Record<string, string | null>;
};

const ABSTAIN = "당근을 흔들게요.";

// 선택지 줄: 테두리 없이, 고른 줄만 연한 주색 바탕
const row = "flex min-h-12 items-center gap-2 rounded-lg px-4 py-2 break-words";

export function VoteForm({
  pollId,
  poll,
  ballot,
}: {
  pollId: string;
  poll: Poll;
  ballot: Ballot;
}) {
  const [mode, setMode] = useState<"view" | "editing" | "edited">("view");
  const [state, formAction, pending] = useActionState(
    async (prev: VoteState, formData: FormData) => {
      const next = await submitVote(pollId, prev, formData);
      if (!next.error) {
        // 새 선택이 화면에 그려질 때 함께 "고치는 중"을 끝내요.
        startTransition(() =>
          setMode((m) => (m === "editing" ? "edited" : m)),
        );
      }
      return next;
    },
    { error: "" },
  );
  // 아직 보내지 않고 화면에서 고른 일 (몇 개 골랐는지 세는 데만 써요)
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const editing = mode === "editing";
  const chosenCount = poll.questions.filter(
    (q) => q.id in ballot.choices || picked[q.id],
  ).length;
  const hasRemaining = poll.questions.some((q) => !(q.id in ballot.choices));
  const hasChoice = Object.keys(ballot.choices).length > 0;
  const canSubmit = hasRemaining || editing;

  return (
    <form
      // action 대신 onSubmit을 써서, 저장에 실패해도 고른 것이 지워지지 않게 해요.
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="flex flex-col gap-12"
    >
      {canSubmit &&
        (ballot.name === null ? (
          <label className="flex flex-col gap-2">
            이름 (별명도 괜찮아요)
            <Input name="name" maxLength={20} className="h-10 px-4 md:text-base" />
          </label>
        ) : (
          <p>
            {ballot.name}님,{" "}
            {editing ? "고치는 중이에요." : "아직 안 고른 일이 있어요."}
          </p>
        ))}

      {poll.questions.map((question) => {
        const answered = question.id in ballot.choices;
        const mine = ballot.choices[question.id];
        const items = [
          ...question.options.map((o) => ({ value: o.id, label: o.label })),
          ...(question.allowAbstain
            ? [{ value: "abstain", label: ABSTAIN }]
            : []),
        ];

        return (
          <section
            key={question.id}
            data-question
            className="flex flex-col gap-4"
          >
            <QuestionLabel id={`q-${question.id}`}>
              {question.title}
            </QuestionLabel>
            {answered && !editing ? (
              <p className={`${row} bg-selected`}>
                내 선택:{" "}
                {mine === null
                  ? ABSTAIN
                  : question.options.find((o) => o.id === mine)?.label}
              </p>
            ) : (
              <RadioGroup
                name={`q:${question.id}`}
                aria-labelledby={`q-${question.id}`}
                defaultValue={answered ? (mine ?? "abstain") : undefined}
                onValueChange={() =>
                  setPicked((p) => ({ ...p, [question.id]: true }))
                }
                className="grid-cols-2"
              >
                {items.map((item) => (
                  <label
                    key={item.value}
                    className={`${row} cursor-pointer has-data-[state=checked]:bg-selected ${item.value === "abstain" ? "col-span-2" : ""}`}
                  >
                    <RadioGroupItem value={item.value} />
                    {item.value === "abstain" ? (
                      <>
                        <span className="flex flex-col">
                        <span>
                          {item.label}
                          <Carrot />
                        </span>
                        <span className="text-xs text-muted-foreground">
                          이번에는 참여할 수 없어요
                        </span>
                      </span>
                      </>
                    ) : (
                      item.label
                    )}
                  </label>
                ))}
              </RadioGroup>
            )}
          </section>
        );
      })}

      {(mode === "edited" || canSubmit || hasChoice) && (
        // 핵심 버튼은 화면 아래에 붙어 있어요 (docs/design.md)
        <div className="sticky bottom-0 flex flex-col gap-2 bg-background py-4">
          {mode === "edited" && <p role="status">고쳤어요.</p>}

          {canSubmit && (
            <>
              <p className="text-xs text-muted-foreground">
                {poll.questions.length}개 중 {chosenCount}개 골랐어요 · 마감
                후에는 이름과 고른 것이 공개돼요.
              </p>
              <p aria-live="polite" className="text-xs text-destructive">
                {state.error}
              </p>
              <Button key="submit" disabled={pending} className="h-12">
                {pending
                  ? "보내는 중..."
                  : editing
                    ? "고친 것 보내기"
                    : "보내기"}
              </Button>
            </>
          )}

          {hasChoice && (
            // key를 따로 줘야, 누른 버튼이 "보내기" 버튼으로 바뀌어 바로 전송되지 않아요.
            <Button
              key={editing ? "cancel" : "edit"}
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => setMode(editing ? "view" : "editing")}
              className="h-12"
            >
              {editing ? "취소" : "다시 고르기"}
            </Button>
          )}
        </div>
      )}
    </form>
  );
}
