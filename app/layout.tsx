import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "miniX",
  description: "A minimal X (Twitter) clone — Next.js + Prisma + SQLite",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
