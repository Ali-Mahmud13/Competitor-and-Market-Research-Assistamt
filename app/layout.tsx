import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Competitor & Market Research Assistant",
  description:
    "Google-tools-based AI workspace for competitor research, BigQuery reporting, and stakeholder briefs."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
