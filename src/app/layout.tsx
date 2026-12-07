import type { Metadata, Viewport } from "next";
import { Noto_Sans, Noto_Sans_Mono } from "next/font/google";
import "./globals.css";

const notoSans = Noto_Sans({
  subsets: ["latin", "cyrillic"],
  variable: "--font-noto-sans",
});

const notoMono = Noto_Sans_Mono({
  subsets: ["latin", "cyrillic"],
  variable: "--font-noto-mono",
});

export const metadata: Metadata = {
  title: "Fraction Master — Энгийн бутархай",
  description: "6-р ангийн математикийн энгийн бутархайн интерактив сургалт: бодлого, алхамчилсан тооны машин, 30 онооны сорил.",
};

export const viewport: Viewport = {
  themeColor: "#3a3fb8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={`bg-background ${notoSans.variable} ${notoMono.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
