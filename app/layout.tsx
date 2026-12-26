import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "나만의 MVP",
  description: "허들링 클럽 MVP 스타터 템플릿",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
