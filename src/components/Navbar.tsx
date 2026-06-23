"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { useStore } from "@/store/useStore";
import { 
  Menu, X, Sun, Moon, Bell, User, LogOut, ShieldAlert,
  ChevronDown, HelpCircle, Database, Waves, Fish, ShieldAlert as BioIcon, 
  FileText, MessageSquareShare, Info
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, notifications, dismissNotification, setChatOpen } = useStore();
  const { data: session } = useSession();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const menuItems = [
    { name: "Home", href: "/", icon: Waves },
    { name: "Dashboard", href: "/dashboard", icon: Database },
    { name: "Ocean Data", href: "/ocean", icon: Waves },
    { name: "Fisheries", href: "/fisheries", icon: Fish },
    { name: "Biodiversity", href: "/biodiversity", icon: BioIcon },
    { name: "Analytics", href: "/analytics", icon: FileText },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-glass-border bg-[#010712]/70 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <Waves className="h-7 w-7 text-cyan-400 animate-pulse-slow" />
              <span className="text-xl font-bold tracking-wider text-white">
                Ocean<span className="text-cyan-400 font-extrabold">Mind</span>
                <span className="text-xs bg-cyan-950 text-cyan-300 border border-cyan-800 px-1.5 py-0.5 rounded ml-2 font-mono">AI</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-4">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:text-cyan-400 hover:bg-ocean-medium/40 ${
                    isActive ? "text-cyan-400 border-b-2 border-cyan-400 rounded-none bg-transparent" : "text-slate-300"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
            
            {/* AI Assistant Link (Floating trigger) */}
            <button
              onClick={() => setChatOpen(true)}
              className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-cyan-400 hover:bg-ocean-medium/40 transition-all duration-200"
            >
              <MessageSquareShare className="h-4 w-4 text-cyan-400" />
              <span>AI Assistant</span>
            </button>

            {/* About Link */}
            <Link
              href="/#about"
              className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-cyan-400 hover:bg-ocean-medium/40 transition-all duration-200"
            >
              <Info className="h-4 w-4" />
              <span>About</span>
            </Link>
          </div>

          {/* User Controls */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notifications Menu */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-1.5 rounded-lg border border-glass-border hover:border-glass-border-hover text-slate-300 hover:text-white transition-all"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-[#010712]">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-glass-border bg-ocean-dark p-2 shadow-2xl backdrop-blur-lg">
                  <div className="flex items-center justify-between border-b border-glass-border px-3 py-2 text-xs font-bold text-slate-400 uppercase">
                    <span>Active Telemetry Logs</span>
                    <span className="text-[10px] lowercase text-cyan-400 bg-cyan-950/50 border border-cyan-800 px-1 rounded">CMLRE Network</span>
                  </div>
                  <div className="mt-1 max-h-60 overflow-y-auto space-y-1">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-500">No active telemetry events.</div>
                    ) : (
                      notifications.map((notif) => (
                        <div key={notif.id} className="group relative rounded-lg border border-transparent p-2 hover:bg-ocean-medium/50 transition-colors">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-xs font-semibold text-white">{notif.title}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5">{notif.message}</p>
                            </div>
                            <button
                              onClick={() => dismissNotification(notif.id)}
                              className="text-[10px] text-slate-500 hover:text-red-400 ml-2"
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            {session ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center space-x-2 p-1 rounded-full border border-glass-border hover:border-glass-border-hover bg-ocean-medium/30 transition-all"
                >
                  <img
                    src={session.user?.image || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80"}
                    alt="Profile"
                    className="h-7 w-7 rounded-full object-cover border border-cyan-500"
                  />
                  <ChevronDown className="h-3 w-3 text-slate-300 pr-1" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-glass-border bg-ocean-dark p-1 shadow-2xl backdrop-blur-lg">
                    <div className="border-b border-glass-border px-3 py-2">
                      <p className="text-xs font-semibold text-white truncate">{session.user?.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{session.user?.email}</p>
                      <p className="text-[9px] text-cyan-400 font-mono mt-1 uppercase bg-cyan-950 px-1 rounded w-fit">
                        {(session.user as any).role || "Scientist"}
                      </p>
                    </div>
                    <div className="mt-1">
                      {((session.user as any).role === "admin" || (session.user as any).role === "researcher") && (
                        <Link
                          href="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex w-full items-center px-3 py-2 text-xs text-slate-300 hover:text-cyan-400 hover:bg-ocean-medium/50 rounded-md transition-colors"
                        >
                          <ShieldAlert className="mr-2 h-3.5 w-3.5" />
                          Admin Portal
                        </Link>
                      )}
                      <button
                        onClick={() => { signOut(); setProfileOpen(false); }}
                        className="flex w-full items-center px-3 py-2 text-xs text-red-400 hover:bg-red-950/30 rounded-md transition-colors"
                      >
                        <LogOut className="mr-2 h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => signIn()}
                className="flex items-center space-x-1.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md hover:shadow-cyan-500/20"
              >
                <User className="h-3.5 w-3.5" />
                <span>Portal Log-In</span>
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-white hover:bg-ocean-medium/40"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#010712]/95 border-b border-glass-border px-2 pt-2 pb-3 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive ? "text-cyan-400 bg-ocean-medium/30" : "text-slate-300 hover:bg-ocean-medium/20"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
          
          <button
            onClick={() => { setChatOpen(true); setMobileMenuOpen(false); }}
            className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-cyan-400 hover:bg-ocean-medium/20 transition-colors"
          >
            AI Assistant (OceanGPT)
          </button>

          <div className="border-t border-glass-border pt-3 mt-3 px-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ThemeToggle />
              <span className="text-xs text-slate-400 font-mono">Toggle Theme</span>
            </div>
            {session ? (
              <button
                onClick={() => { signOut(); setMobileMenuOpen(false); }}
                className="flex items-center space-x-2 text-red-400"
              >
                <LogOut className="h-5 w-5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                onClick={() => { signIn(); setMobileMenuOpen(false); }}
                className="flex items-center space-x-2 text-cyan-400"
              >
                <User className="h-5 w-5" />
                <span>Portal Sign In</span>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
