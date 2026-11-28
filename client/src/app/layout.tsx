import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: "Bayt Al Rawdah",
  description: "Shop seven signature Bayt Al Rawdah perfumes — Flora royale, pure purpose, rose majesty, black majesty, Rawdah intence, Ameer al oud and gold saffron. Browse by note, family and price.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap" rel="stylesheet" />
        <meta name="shell-type" content="mobile_tab" />
      </head>
      <body className={`${playfair.variable} ${jakarta.variable} bg-surface text-on-surface antialiased min-h-screen`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
