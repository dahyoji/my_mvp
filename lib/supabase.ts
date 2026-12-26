import { createClient } from "@supabase/supabase-js";

// 값은 .env.local 에서 읽어요. (Vercel에는 같은 이름으로 따로 등록해요.)
// NEXT_PUBLIC_ 값은 process.env.이름 을 그대로 써야 브라우저에도 전달돼요.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function getSupabase() {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Supabase 설정이 없어요. .env.local 에 주소와 키를 넣고 저장한 뒤 서버를 다시 켜 주세요.",
    );
  }
  return createClient(supabaseUrl, supabaseKey);
}
