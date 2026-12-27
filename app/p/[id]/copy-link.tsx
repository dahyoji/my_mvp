"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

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
    <Button
      variant="outline"
      onClick={copy}
      className="h-auto min-h-12 whitespace-normal"
    >
      {message}
    </Button>
  );
}
