import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Velu · Skills that move you forward",
  description:
    "Velu is a marketing, branding and AI agency. We do client work and teach the skills that turn good work into income. Founded by Amaka Asadu and David Ejere.",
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
