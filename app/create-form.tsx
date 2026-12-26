"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { createPoll, type Question } from "./actions";

const input = "w-full rounded border border-gray-400 bg-transparent p-2";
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
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="questions" value={JSON.stringify(questions)} />

      {questions.map((question, index) => (
        <fieldset
          key={question.key}
          className="flex flex-col gap-2 rounded border border-gray-400 p-3"
        >
          <legend className="px-1">일 {index + 1}</legend>
          <label className="flex flex-col gap-1">
            정할 일
            <input
              maxLength={50}
              value={question.title}
              onChange={(e) => update(question.key, { title: e.target.value })}
              className={input}
            />
          </label>

          <span>선택지 (2~5개)</span>
          {question.options.map((value, i) => (
            <input
              key={i}
              aria-label={`일 ${index + 1}의 선택지 ${i + 1}`}
              placeholder={`선택지 ${i + 1}${i < 2 ? "" : " (안 써도 돼요)"}`}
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

          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={question.allowAbstain}
              onChange={(e) =>
                update(question.key, { allowAbstain: e.target.checked })
              }
            />
            빠질 수 있어요 (&quot;당근을 흔들어주세요&quot; 추가)
          </label>

          {questions.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setQuestions(questions.filter((q) => q.key !== question.key))
              }
              className="self-end underline"
            >
              이 일 빼기
            </button>
          )}
        </fieldset>
      ))}

      {questions.length < 5 && (
        <button
          type="button"
          onClick={() =>
            setQuestions([
              ...questions,
              { key: nextKey.current++, ...emptyQuestion() },
            ])
          }
          className="rounded border border-gray-400 p-2"
        >
          일 추가 ({questions.length}/5)
        </button>
      )}

      <label className="flex flex-col gap-1">
        마감 (한국 시간, 30일 이내)
        <input
          type="datetime-local"
          name="deadline"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className={input}
        />
      </label>

      <p aria-live="polite" className="text-red-600">
        {state.error}
      </p>

      <button
        disabled={pending}
        className="rounded bg-foreground p-2 text-background disabled:opacity-50"
      >
        {pending ? "보내는 중..." : "만들기"}
      </button>
    </form>
  );
}
