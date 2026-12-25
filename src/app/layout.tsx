import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Velu · Get known, chosen and paid",
  description:
    "Velu gets people and businesses known, chosen and paid: brand, sales, money and systems, built for you or taught to you. Founded by Amaka Asadu and David Ejere.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Smooth scrolling is for jumps within a page. The attribute tells Next to
    // switch it off while changing pages, so a new page starts at the top.
    <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
