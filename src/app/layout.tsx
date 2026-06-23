import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Providers from "@/app/providers";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "OceanMind AI - Unified Marine Intelligence Platform",
  description: "National scientific repository for oceanographic parameters, fisheries catch rates, sagitta otolith morphology, and molecular eDNA sequence matching. Prepared for CMLRE Ministry of Earth Sciences.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="min-h-full flex flex-col bg-ocean-bg text-foreground font-sans">
        <Providers>
          <Navbar />
          <div className="flex-grow">{children}</div>
        </Providers>
      </body>
    </html>
  );
}

