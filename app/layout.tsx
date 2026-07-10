import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SmartKarobar – AI-Powered Local Business Marketing",
  description:
    "Automate your local business marketing with AI-generated social media copy, authentic media uploads, and multi-platform publishing to Instagram and Google Business Profile.",
  keywords: [
    "local business marketing",
    "AI marketing",
    "Instagram automation",
    "Google Business Profile",
    "social media management",
    "SmartKarobar",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
