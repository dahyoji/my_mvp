"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { CREATED_COOKIE } from "@/lib/voter";

export type CreateState = { error: string };

export type Question = {
  title: string;
  options: string[];
  allowAbstain: boolean;
};

export async function createPoll(
  _prev: CreateState,
  formData: FormData,
): Promise<CreateState> {
  let questions: Question[];
  try {
    questions = JSON.parse(String(formData.get("questions")));
  } catch {
    return { error: "입력한 내용을 읽지 못했어요. 새로고침해 주세요." };
  }
  const local = String(formData.get("deadline") ?? "");

  // 입력한 시각은 한국 시간으로 봐요.
  const deadline = new Date(`${local}:00+09:00`);
  if (!local || Number.isNaN(deadline.getTime())) {
    return { error: "마감 날짜와 시각을 골라 주세요." };
  }

  // 일과 선택지 개수, 30일 범위 같은 나머지 검사는 DB 시각 기준으로 create_poll 안에서 해요.
  const { data, error } = await getSupabase().rpc("create_poll", {
    p_questions: questions,
    p_deadline: deadline.toISOString(),
  });

  if (error) {
    // P0001: DB 함수가 직접 적은 안내 문구
    if (error.code === "P0001") return { error: error.message };
    console.error("create_poll failed", error);
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  // 만든 사람에게만 "링크 보내기" 안내를 보여 주려고 1시간 동안 표시해 둬요.
  // 주소에 붙이지 않아서 링크를 복사해도 따라가지 않아요.
  (await cookies()).set(CREATED_COOKIE, "1", {
    path: `/p/${data}`,
    maxAge: 60 * 60,
    httpOnly: true,
    sameSite: "lax",
  });

  redirect(`/p/${data}`);
}
