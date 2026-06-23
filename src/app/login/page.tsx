"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Waves, Mail, Lock, Shield, Sparkles, RefreshCw, LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        email,
        password: password || "demo123",
        redirect: false
      });

      if (res?.error) {
        setError("Invalid portal authorization credentials.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError("Scientific authentication network is currently offline.");
    } finally {
      setLoading(false);
    }
  };

  const triggerQuickDemo = async (demoEmail: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await signIn("credentials", {
        email: demoEmail,
        password: "demo123",
        redirect: false
      });

      if (res?.error) {
        setError("Failed to initialize demo credentials.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError("Demo credential server offline.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center relative px-4">
      {/* Glow overlays */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none" />
      
      {/* Login Card */}
      <div className="glass-panel w-full max-w-md rounded-2xl p-8 border border-glass-border shadow-2xl relative">
        
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-xl bg-cyan-950 border border-cyan-500 flex items-center justify-center mb-3">
            <Waves className="h-6 w-6 text-cyan-400 animate-pulse" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-wider">OceanMind Portal</h2>
          <p className="text-xs text-slate-400 mt-1">CMLRE Integrated Scientist Database</p>
        </div>

        {error && (
          <div className="mb-4 p-3 border border-red-800 bg-red-950/40 rounded-lg text-xs text-red-400 flex items-center space-x-1.5">
            <Shield className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleCredentialsSubmit} className="space-y-4">
          
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Scientist Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="scientist@cmlre.gov.in"
                className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg pl-9 pr-3 py-2.5 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Portal Passphrase</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg pl-9 pr-3 py-2.5 focus:outline-none"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold py-2.5 rounded-lg text-xs transition-colors shadow-md disabled:opacity-40"
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                <span>Authorize Credentials</span>
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-5 items-center">
          <div className="flex-grow border-t border-glass-border"></div>
          <span className="flex-shrink mx-4 text-[9px] font-bold text-slate-500 uppercase font-mono">Quick Access shortcuts</span>
          <div className="flex-grow border-t border-glass-border"></div>
        </div>

        {/* Demo login shortcuts */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => triggerQuickDemo("admin@cmlre.gov.in")}
            disabled={loading}
            className="flex flex-col items-center justify-center p-3 rounded-xl border border-glass-border hover:border-cyan-500/40 bg-ocean-medium/20 text-center transition-all group"
          >
            <Shield className="h-4.5 w-4.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-white mt-1.5">Admin Scientist</span>
            <span className="text-[8px] text-slate-500 mt-0.5 font-mono">Full Write Access</span>
          </button>
          <button
            type="button"
            onClick={() => triggerQuickDemo("researcher@nio.res.in")}
            disabled={loading}
            className="flex flex-col items-center justify-center p-3 rounded-xl border border-glass-border hover:border-teal-500/40 bg-ocean-medium/20 text-center transition-all group"
          >
            <Sparkles className="h-4.5 w-4.5 text-teal-400 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-white mt-1.5">Guest Researcher</span>
            <span className="text-[8px] text-slate-500 mt-0.5 font-mono">Standard Read Access</span>
          </button>
        </div>

      </div>
    </div>
  );
}
