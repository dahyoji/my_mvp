"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(REDUCE);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// 장면을 차례로 돌려요. 화면에 보일 때만 재생하고,
// "움직임 줄이기"를 켠 기기에서는 still 장면 한 장만 보여 줘요.
export function useLoop(durations: number[], still: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (!entry.isIntersecting) setStep(0); // 다시 보이면 처음부터
      },
      { threshold: 0.4 },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  const duration = durations[step];
  const count = durations.length;
  useEffect(() => {
    if (!visible || reduced) return;
    const timer = setTimeout(() => setStep((s) => (s + 1) % count), duration);
    return () => clearTimeout(timer);
  }, [visible, reduced, step, duration, count]);

  return [ref, reduced ? still : step] as const;
}
