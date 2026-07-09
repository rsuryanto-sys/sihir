import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sihir",
  description: "Create music playlists from the visual vibe of your surroundings."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
