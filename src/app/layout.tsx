import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Videvo — AI Video Generation Platform",
  description: "Generate publish-ready faceless YouTube videos with AI. Professional narration, cinematic visuals, and engaging storytelling — fully automated.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
