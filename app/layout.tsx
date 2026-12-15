import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MANE-tenance | Campus map",
  description: "Explore Columbia campus and report facilities issues in Lerner Hall.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
