import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IRS Letter — Professional IRS Correspondence in 60 Seconds | $39",
  description:
    "Generate a professional IRS correspondence letter in 60 seconds. Respond to IRS notices, request penalty abatement, set up payment plans, and more. One-time $39. No lawyer needed.",
  keywords: [
    "IRS letter",
    "IRS response letter",
    "penalty abatement",
    "installment agreement",
    "innocent spouse relief",
    "offer in compromise",
    "tax letter",
    "IRS notice response",
    "CP2000 response",
    "tax correspondence",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "IRS Letter",
    title: "IRS Letter — Professional IRS Correspondence in 60 Seconds | $39",
    description:
      "Generate a professional IRS correspondence letter in 60 seconds. No lawyer needed. One-time $39.",
  },
  twitter: {
    card: "summary_large_image",
    title: "IRS Letter — Professional IRS Correspondence in 60 Seconds | $39",
    description:
      "Generate a professional IRS correspondence letter in 60 seconds. No lawyer needed. One-time $39.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
