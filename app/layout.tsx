import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Multi-Personality AI - One Platform, Multiple Perspectives",
  description:
    "Three AI-generated educational personalities: an Islamic Scholar style persona, a Scientist & Thinker, and a Business & Software Mentor. Transparent AI personas - no real person is speaking.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl px-4 pb-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
