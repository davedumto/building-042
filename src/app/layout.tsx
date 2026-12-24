import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Velu · Skills that move you forward",
  description:
    "Velu empowers people with the skills that matter: marketing, branding and using AI to build smarter, earn more and stay ahead. Founded by David Ejere and Amaka Asadu in Enugu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
