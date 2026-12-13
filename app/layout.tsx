import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MANEtenance — Columbia Campus Facilities",
  description:
    "Click any Columbia University Morningside Campus building to report a facilities issue.",
};

function ColumbiaCrownMark() {
  return (
    <svg
      viewBox="0 0 36 28"
      aria-hidden="true"
      className="h-6 w-8 shrink-0"
      fill="none"
    >
      <path
        d="M5 21L3 9.5L10.5 14L18 5.5L25.5 14L33 9.5L31 21H5Z"
        fill="#B9D9EB"
        stroke="#1D4F91"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="5" y="21" width="26" height="4" rx="1.5" fill="#1D4F91" />
      <circle cx="18" cy="4" r="1.75" fill="#1D4F91" />
      <circle cx="3" cy="8.5" r="1.5" fill="#6CACE4" />
      <circle cx="33" cy="8.5" r="1.5" fill="#6CACE4" />
      <circle cx="11.5" cy="17.5" r="1.2" fill="#FFFFFF" />
      <circle cx="18" cy="16.5" r="1.4" fill="#FFFFFF" />
      <circle cx="24.5" cy="17.5" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <body className="flex h-dvh flex-col overflow-hidden bg-[#F4F9FD] text-[#0F2744] selection:bg-[#B9D9EB] selection:text-[#0F2744]">
        <div className="h-1 w-full shrink-0 bg-gradient-to-r from-[#1D4F91] via-[#6CACE4] to-[#B9D9EB]" />

        <header className="z-30 shrink-0 border-b border-[#CBE2F2] bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
            <Link
              href="/"
              className="group flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4F91]"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#CBE2F2] bg-[#EAF4FB] transition-colors group-hover:border-[#6CACE4] group-hover:bg-[#DCEEFB]">
                <ColumbiaCrownMark />
              </div>
              <span className="font-serif text-lg font-bold tracking-tight text-[#0F3566]">
                MANE<span className="text-[#4A90D9]">tenance</span>
              </span>
            </Link>

            <span className="text-xs font-medium text-[#4A6B8A]">
              Columbia University Facilities
            </span>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
