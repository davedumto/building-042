import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Velu · Get paid for what you’re good at",
  description:
    "David and Amaka here. We help you get noticed and earn more from your work, whether we do it for you or teach you how.",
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
