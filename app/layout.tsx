import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bazar — Nepal's happy place to shop",
  description:
    "Discover everyday essentials, electronics, fashion and more from sellers across Nepal.",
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
