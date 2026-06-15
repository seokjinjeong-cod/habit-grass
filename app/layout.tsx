import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "잔디 습관 트래커",
  description:
    "매일 체크하면 GitHub 잔디처럼 칸이 채워지는 습관 관리 앱. 연속(streak)으로 채울수록 더 진해지는 나만의 잔디밭을 가꿔보세요.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
