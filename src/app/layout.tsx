import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import OfflineStatus from "@/components/OfflineStatus";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mankind Foundation Ghana - Patient Registration System",
  description: "Comprehensive patient registration and screening database for Mankind Foundation Ghana outreach programs",
  keywords: "patient registration, healthcare, NGO, Ghana, screening, medical records",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-white">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white min-h-screen`}
      >
        {children}
        <Toaster position="top-right" />
        <OfflineStatus />
      </body>
    </html>
  );
}
