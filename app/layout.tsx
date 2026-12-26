import type { Metadata } from "next";
import {
  SERVICE_HEADLINE,
  SERVICE_NAME,
  SERVICE_SENTENCE,
  SITE_URL,
} from "@/lib/service";
import "./globals.css";

const title = `${SERVICE_NAME} - ${SERVICE_HEADLINE}`;

// 링크를 공유할 때 보이는 제목과 설명이에요. 미리보기 이미지는 opengraph-image.png예요.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${SERVICE_NAME}` },
  description: SERVICE_SENTENCE,
  openGraph: {
    title,
    description: SERVICE_SENTENCE,
    siteName: SERVICE_NAME,
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
