import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RoomFit - 3D 인테리어 디자인",
  description: "정확한 치수로 인테리어를 디자인하세요. 오늘의집처럼 예쁘게, 더 정확하게.",
  keywords: ["인테리어", "3D", "가구배치", "평면도", "층고", "홈스타일링"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
