import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DocSpace — Lightweight Collaborative Editor",
  description: "Ajaia AI-Native Full Stack Developer Assignment",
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
