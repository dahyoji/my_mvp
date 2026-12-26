"use server";

import { cookies } from "next/headers";
import { getSupabase } from "@/lib/supabase";
import { VOTER_COOKIE } from "@/lib/voter";

export type VoteState = { error: string };

export async function submitVote(
  pollId: string,
  _prev: VoteState,
  formData: FormData,
): Promise<VoteState> {
  const choices: { questionId: string; optionId: string | null }[] = [];
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("q:")) continue;
    choices.push({
      questionId: key.slice(2),
      optionId: value === "abstain" ? null : String(value),
    });
  }
  if (choices.length === 0) return { error: "하나 이상 골라 주세요." };

  const cookieStore = await cookies();
  const token = cookieStore.get(VOTER_COOKIE)?.value ?? crypto.randomUUID();

  const { error } = await getSupabase().rpc("submit_vote", {
    p_poll_id: pollId,
    p_token: token,
    p_name: String(formData.get("name") ?? ""),
    p_choices: choices,
  });

  if (error) {
    if (error.code === "P0001") return { error: error.message };
    console.error("submit_vote failed", error);
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  // 쿠키를 저장하면 Next.js가 화면을 새로 그려서 "내 선택"이 보여요.
  cookieStore.set(VOTER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 120, // 마감(30일) + 보관(90일)
    path: "/",
  });
  return { error: "" };
}
