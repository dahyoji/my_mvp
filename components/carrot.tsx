import Image from "next/image";

// "당근을 흔들게요." 옆에서 흔들리는 당근. 꾸밈이라 화면 읽기 프로그램은 건너뛰어요.
// 그림: Microsoft Fluent Emoji (MIT, public/carrot.LICENSE.txt)
export function Carrot() {
  return (
    <Image
      src="/carrot.png"
      alt=""
      width={16}
      height={16}
      className="ml-1 inline-block size-4 origin-bottom align-[-2px] animate-wave motion-reduce:animate-none"
    />
  );
}
