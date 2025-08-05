import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Terraria ultimate guide",
  description:
    "Made by a terraria fan fed up switching wikis and wanting more ease of use",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
