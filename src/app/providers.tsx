"use client";

import { SessionProvider } from "next-auth/react";
import OceanGPT from "@/components/OceanGPT";
import { ThemeProvider } from "@/components/ThemeProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider 
      attribute="class" 
      defaultTheme="dark" 
      enableSystem={true} 
      disableTransitionOnChange={false}
    >
      <SessionProvider>
        {children}
        {/* Floating AI Assistant overlay globally accessible */}
        <OceanGPT />
      </SessionProvider>
    </ThemeProvider>
  );
}
