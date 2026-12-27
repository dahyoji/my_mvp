"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// 마감 시각이 되면 화면을 새로 불러와 결과로 바꿔요.
// 남은 시간은 서버에서 계산해 받아서, 휴대폰 시계가 틀려도 괜찮아요.
export function DeadlineRefresh({ remainingMs }: { remainingMs: number }) {
  const router = useRouter();

  useEffect(() => {
    const end = Date.now() + remainingMs;
    let timer: ReturnType<typeof setTimeout>;

    function check() {
      clearTimeout(timer);
      const left = end - Date.now();
      if (left <= 0) router.refresh();
      // 아직 안 닫혔으면 5초마다 다시 확인해요. 긴 기다림은 1분씩 나눠요.
      timer = setTimeout(check, left > 0 ? Math.min(left + 500, 60_000) : 5_000);
    }

    check();
    // 다른 앱을 보다가 돌아오면 바로 확인해요.
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [remainingMs, router]);

  return null;
}
