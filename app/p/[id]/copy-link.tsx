"use client";

import { useState } from "react";

export function CopyLink() {
  const [message, setMessage] = useState("링크 복사");

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage("복사했어요");
    } catch {
      setMessage("복사하지 못했어요. 주소창의 주소를 복사해 주세요.");
    }
  }

  return (
    <button onClick={copy} className="rounded border border-gray-400 p-2">
      {message}
    </button>
  );
}
