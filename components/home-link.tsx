import Link from "next/link";
import { SERVICE_NAME } from "@/lib/service";

// 화면 맨 위의 서비스 이름. 누르면 첫 화면으로 가요.
export function HomeLink() {
  return (
    <Link href="/" className="mb-4 inline-block py-2 text-sm font-bold">
      {SERVICE_NAME}
    </Link>
  );
}
