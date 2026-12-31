import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { BechedawAssistant } from "@/components/assistant/BechedawAssistant";
import { AuthProvider } from "@/components/auth/AuthContext";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Bechedaw.com — Verified Community Buy & Sell Marketplace",
  description:
    "Buy and sell verified pre-owned electronics, furniture, vehicles, books, and everyday goods across Bangladesh with secure payments and moderated listings.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="flex min-h-screen flex-col bg-[#F6F5F0] text-[#171918]">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BechedawAssistant />
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
