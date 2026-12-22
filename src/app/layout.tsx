import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shiva Sai Baba Temple",
  description: "Stage 1 foundation shell for the Shiva Sai Baba Temple web application.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
