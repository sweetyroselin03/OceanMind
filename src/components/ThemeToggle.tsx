"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-11 w-11 rounded-full border border-glass-border bg-slate-950/20 backdrop-blur-md opacity-25" />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="relative group flex h-11 w-11 items-center justify-center rounded-full border border-cyan-500/25 dark:border-cyan-400/30 bg-white/30 dark:bg-[#020617]/50 text-cyan-600 dark:text-cyan-400 backdrop-blur-md transition-all duration-300 hover:border-cyan-400 hover:scale-110 active:scale-95 shadow-[0_0_15px_rgba(6,182,212,0.1)] hover:shadow-[0_0_20px_rgba(6,182,212,0.35)] overflow-hidden cursor-pointer"
      title={isDark ? "Switch to Tropical Ocean Daylight" : "Switch to Deep Ocean Exploration"}
      aria-label="Toggle Ocean Theme"
    >
      {/* Background glow sweep */}
      <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-teal-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.div
            key="dark"
            initial={{ y: 20, opacity: 0, rotate: -45, scale: 0.6 }}
            animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
            exit={{ y: -20, opacity: 0, rotate: 45, scale: 0.6 }}
            transition={{ duration: 0.4, ease: "backOut" }}
            className="flex flex-col items-center justify-center space-y-0.5 z-10"
          >
            {/* Moon Icon */}
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              stroke="currentColor"
              strokeWidth="2"
              fill="currentColor"
              className="text-cyan-300 drop-shadow-[0_0_4px_#00D4FF]"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
            
            {/* Submarine Icon */}
            <motion.svg
              viewBox="0 0 24 24"
              width="22"
              height="11"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              animate={{ x: [-2, 2, -2] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="text-cyan-400"
            >
              <path d="M2 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" />
              <path d="M10 3V1h2" />
              <path d="M19 6l2-2v4z" />
              <circle cx="6" cy="6" r="0.5" fill="currentColor" />
              <circle cx="10" cy="6" r="0.5" fill="currentColor" />
              <circle cx="14" cy="6" r="0.5" fill="currentColor" />
            </motion.svg>
          </motion.div>
        ) : (
          <motion.div
            key="light"
            initial={{ y: -20, opacity: 0, rotate: 45, scale: 0.6 }}
            animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
            exit={{ y: 20, opacity: 0, rotate: -45, scale: 0.6 }}
            transition={{ duration: 0.4, ease: "backOut" }}
            className="flex flex-col items-center justify-center space-y-0.5 z-10"
          >
            {/* Sun Icon */}
            <motion.svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
              className="text-amber-500 drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]"
            >
              <circle cx="12" cy="12" r="5" fill="rgba(245,158,11,0.2)" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </motion.svg>
            
            {/* Ocean Wave Icon */}
            <motion.svg
              viewBox="0 0 24 24"
              width="22"
              height="10"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
              animate={{ x: [2, -2, 2] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="text-sky-500"
            >
              <path d="M2 5c3-2 5-2 8 0s5 2 8 0 5-2 8 0" />
            </motion.svg>
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}
