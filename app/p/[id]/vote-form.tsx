"use client";

import { startTransition, useActionState } from "react";
import { submitVote } from "./actions";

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

const ABSTAIN = "당근을 흔들어주세요";

export function VoteForm({
  pollId,
  poll,
  ballot,
}: {
  pollId: string;
  poll: Poll;
  ballot: Ballot;
}) {
  const [state, formAction, pending] = useActionState(
    submitVote.bind(null, pollId),
    { error: "" },
  );
  const remaining = poll.questions.filter((q) => !(q.id in ballot.choices));
  const canVote = remaining.length > 0;

  return (
    <form
      // action 대신 onSubmit을 써서, 저장에 실패해도 고른 것이 지워지지 않게 해요.
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="flex flex-col gap-4"
    >
      {canVote &&
        (ballot.name === null ? (
          <label className="flex flex-col gap-1">
            이름 (별명도 괜찮아요)
            <input
              name="name"
              maxLength={20}
              className="w-full rounded border border-gray-400 bg-transparent p-2"
            />
          </label>
        ) : (
          <p>{ballot.name}님, 아직 안 고른 일이 있어요.</p>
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
          <fieldset
            key={question.id}
            className="rounded border border-gray-400 p-3"
          >
            <legend className="px-1 text-xl font-semibold">
              {question.title}
            </legend>
            {answered ? (
              <p>
                내 선택:{" "}
                {mine === null
                  ? ABSTAIN
                  : question.options.find((o) => o.id === mine)?.label}
              </p>
            ) : (
              items.map((item) => (
                <label key={item.value} className="flex gap-2 py-1">
                  <input
                    type="radio"
                    name={`q:${question.id}`}
                    value={item.value}
                  />
                  {item.label}
                </label>
              ))
            )}
          </fieldset>
        );
      })}

      {canVote && (
        <>
          <p>마감 후에는 이름과 고른 것이 공개돼요.</p>
          <p aria-live="polite" className="text-red-600">
            {state.error}
          </p>
          <button
            disabled={pending}
            className="rounded bg-foreground p-2 text-background disabled:opacity-50"
          >
            {pending ? "보내는 중..." : "보내기"}
          </button>
        </>
      )}
    </form>
  );
}
