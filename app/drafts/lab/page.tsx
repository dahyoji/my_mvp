import type { Metadata } from "next";
import { Lab } from "./lab";

// 디자인 토큰 확인용 페이지예요. 검색에는 나오지 않게 해요.
export const metadata: Metadata = {
  title: "디자인 확인",
  robots: { index: false, follow: false },
};

export default function LabPage() {
  return <Lab />;
}
