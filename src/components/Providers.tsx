"use client";

import { SessionProvider } from "next-auth/react";
import OceanGPT from "./OceanGPT";
import { ThemeProvider } from "./ThemeProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <SessionProvider>
        {children}
        {/* Floating AI Assistant overlay globally accessible */}
        <OceanGPT />
      </SessionProvider>
    </ThemeProvider>
  );
}
