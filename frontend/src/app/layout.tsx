import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import "./globals.css";

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "نظام إدارة المدارس | Enterprise School Management System",
  description: "Enterprise multi-tenant School Management System for Saudi Arabia",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning className={`${ibmPlexArabic.variable} ${inter.variable}`}>
      <body className="antialiased font-[family-name:var(--font-arabic),var(--font-inter),sans-serif]">
        {children}
      </body>
    </html>
  );
}
