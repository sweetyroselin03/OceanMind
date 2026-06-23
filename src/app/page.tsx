"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Waves, ArrowRight, Shield, Play, Compass, Fish, Dna, Eye, X, 
  Thermometer, Award, Activity, AlertTriangle, ShieldAlert, Sparkles, 
  HelpCircle, ChevronRight, BarChart3, Database, Globe
} from "lucide-react";
import { useState, useEffect } from "react";

// Load 3D Three.js WebGL backdrop dynamically
const OceanCanvas = dynamic(() => import("@/components/OceanCanvas"), { ssr: false });

// Load Map telemetry dynamically
const InteractiveMap = dynamic(() => import("@/components/InteractiveMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[450px] w-full rounded-2xl bg-slate-900/20 animate-pulse flex items-center justify-center text-xs text-slate-500 border border-glass-border">
      Initializing telemetry matrix projection...
    </div>
  )
});

export default function Home() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [activeDepth, setActiveDepth] = useState(0);

  // eDNA alignment states
  const [dnaInput, setDnaInput] = useState("");
  const [isAligning, setIsAligning] = useState(false);
  const [alignmentProgress, setAlignmentProgress] = useState(0);
  const [alignmentResult, setAlignmentResult] = useState<any | null>(null);

  // OceanGPT offline helper states
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<any[]>([
    { role: "system", content: "Welcome to OceanGPT. Pose any scientific query regarding Indian oceanographies or taxonomies." }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // Track scroll depth for the storytelling indicator
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (scrolled / height) * 4500; // 0m to 4500m depth
      setActiveDepth(Math.floor(progress));
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // eDNA alignment trigger simulation
  const handleAlignDna = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dnaInput.trim()) return;

    setIsAligning(true);
    setAlignmentProgress(0);
    setAlignmentResult(null);

    const interval = setInterval(() => {
      setAlignmentProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsAligning(false);
            const isTuna = dnaInput.toUpperCase().includes("ATG") || dnaInput.length % 2 === 0;
            setAlignmentResult({
              scientificName: isTuna ? "Thunnus albacares" : "Balaenoptera musculus",
              commonName: isTuna ? "Yellowfin Tuna" : "Blue Whale",
              family: isTuna ? "Scombridae" : "Balaenopteridae",
              matchConfidence: isTuna ? 99.4 : 98.2,
              habitat: "Pelagic / Epipelagic",
              conservationStatus: isTuna ? "Least Concern" : "Endangered",
              sampleOrigin: "Indo-Pacific Inshore Survey (FORV Cruise SS-409)"
            });
          }, 400);
          return 100;
        }
        return prev + 10;
      });
    }, 120);
  };

  const loadSampleDna = () => {
    setDnaInput("ATGGCCATCGAACGCCCAACACTAAGAGCCGTGCTTTTCACAGTACTTGCTGCAGCT");
  };

  // Chat request trigger
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, { role: "user", content: userMsg }]
        })
      });
      const data = await response.json();
      setChatMessages((prev) => [...prev, { role: "system", content: data.reply }]);
    } catch (err) {
      setChatMessages((prev) => [...prev, { role: "system", content: "Error: Telemetry connection to database timed out." }]);
    } finally {
      setChatLoading(false);
    }
  };

  // DNA Helix visual node component
  function DNAHelix() {
    return (
      <div className="relative h-48 w-full flex items-center justify-center overflow-hidden bg-[#001B44]/60 rounded-2xl border border-glass-border">
        <div className="absolute inset-0 flex items-center justify-center space-x-3.5">
          {[...Array(16)].map((_, i) => (
            <div key={i} className="relative w-2.5 h-32 flex flex-col items-center justify-center">
              <motion.div
                className="absolute w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_12px_#00D4FF]"
                animate={{
                  y: [-42, 42, -42],
                  scale: [0.8, 1.25, 0.8],
                  opacity: [0.5, 1, 0.5]
                }}
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.16
                }}
              />
              <motion.div
                className="absolute w-0.5 bg-cyan-800/40"
                animate={{
                  height: [84, 0, 84]
                }}
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.16
                }}
              />
              <motion.div
                className="absolute w-3 h-3 rounded-full bg-teal-400 shadow-[0_0_12px_#00FFD1]"
                animate={{
                  y: [42, -42, 42],
                  scale: [1.25, 0.8, 1.25],
                  opacity: [1, 0.5, 1]
                }}
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.16
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen bg-[#001B44] text-[#e2f1fc] transition-colors duration-500 overflow-x-hidden font-sans">
      
      {/* 3D WebGL Canvas Backdrop */}
      <OceanCanvas />

      {/* Floating Storytelling Depth Indicator */}
      <div className="fixed right-6 top-1/4 z-40 hidden md:flex flex-col items-center space-y-4 bg-slate-950/60 border border-glass-border px-3 py-5 rounded-2xl backdrop-blur-md">
        <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest vertical-text">DEPTH</span>
        <div className="text-lg font-black text-white font-mono tracking-wider">{activeDepth}m</div>
        <div className="h-28 w-1 bg-slate-900 rounded-full overflow-hidden relative">
          <motion.div 
            className="absolute top-0 w-full bg-cyan-400 rounded-full"
            style={{ height: `${Math.min((activeDepth / 4500) * 100, 100)}%` }}
          />
        </div>
        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider font-mono">
          {activeDepth < 200 ? "Sunlit" : activeDepth < 1000 ? "Twilight" : activeDepth < 4000 ? "Midnight" : "Abyssal"}
        </span>
      </div>

      {/* Layer 1: Ocean Surface (Hero Section) */}
      <section className="relative z-10 min-h-screen flex flex-col justify-center items-start px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-16">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="max-w-3xl space-y-6"
        >
          {/* CMLRE Badge */}
          <div className="inline-flex items-center space-x-2.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-4 py-1.5 backdrop-blur-md hover:border-cyan-400/50 transition-all">
            <Shield className="h-4 w-4 text-cyan-400 animate-pulse" />
            <span className="text-xs font-bold font-mono tracking-wide text-cyan-300">
              MINISTRY OF EARTH SCIENCES (MoES) HACKATHON
            </span>
          </div>

          <h1 className="text-6xl sm:text-8xl font-black tracking-tight text-white leading-none">
            Ocean<span className="text-[#00D4FF]">Mind AI</span>
          </h1>

          <h2 className="text-xl sm:text-3xl font-light text-cyan-300 font-mono">
            AI-Driven Unified Marine Intelligence Platform
          </h2>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl font-light">
            Integrating oceanographic parameters, fisheries catches, biodiversity taxonomies, and molecular eDNA 
            filtration registries into one intelligent deep-sea information system.
          </p>

          {/* Glow Buttons */}
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={() => {
                document.getElementById("layer-2")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex items-center space-x-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white px-7 py-3.5 rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span>Explore Ocean</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            
            <Link
              href="/dashboard"
              className="flex items-center space-x-2 bg-[#002B5B]/60 hover:bg-[#002B5B] text-cyan-300 border border-cyan-500/30 hover:border-cyan-400/60 px-7 py-3.5 rounded-xl font-bold transition-all backdrop-blur-md hover:scale-105 active:scale-95 shadow-md"
            >
              <span>View Analytics</span>
            </Link>

            <button
              onClick={() => setDemoOpen(true)}
              className="flex items-center space-x-2 bg-slate-950/60 hover:bg-slate-900 text-slate-300 hover:text-white border border-glass-border px-6 py-3.5 rounded-xl font-medium transition-all backdrop-blur-md"
            >
              <Play className="h-4 w-4 text-cyan-400 fill-cyan-400" />
              <span>Watch Demo</span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* Layer 2: Fish Ecosystem (200m - Sunlit Zone) */}
      <section id="layer-2" className="relative z-10 py-24 border-t border-glass-border bg-gradient-to-b from-transparent via-[#001b44]/80 to-[#002b5b]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-glass-border pb-6">
            <div>
              <span className="text-[10px] font-mono font-bold text-cyan-400 tracking-wider">DEPTH: 0m - 200m</span>
              <h2 className="text-3xl font-extrabold text-white flex items-center mt-1">
                <Fish className="h-7 w-7 text-teal-400 mr-2 animate-pulse" />
                Layer 2: The Sunlit Zone & Fisheries Ecosystem
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-md mt-2 md:mt-0 font-light">
              Upper mixed layer supporting active commercial fisheries, reef systems, and real-time physical oceanography surveys.
            </p>
          </div>

          {/* Oceanographic Parameters - Floating Glass Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Card 1 */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">TEMPERATURE</span>
                <Thermometer className="h-5 w-5 text-amber-400" />
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-white font-mono">26.85°C</h3>
                <p className="text-[10px] text-slate-400 mt-1">Mean SST anomalies (+1.2°C Elevation)</p>
              </div>
            </motion.div>

            {/* Card 2 */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">SALINITY</span>
                <Waves className="h-5 w-5 text-sky-400" />
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-white font-mono">34.68 PSU</h3>
                <p className="text-[10px] text-slate-400 mt-1">Sagar Kanya Cruise SS-409 profiles</p>
              </div>
            </motion.div>

            {/* Card 3 */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">DISSOLVED OXYGEN</span>
                <Activity className="h-5 w-5 text-teal-400" />
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-white font-mono">4.82 ml/L</h3>
                <p className="text-[10px] text-slate-400 mt-1">Indo-Pacific baseline metric</p>
              </div>
            </motion.div>

            {/* Card 4 */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">CHLOROPHYLL</span>
                <Sparkles className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-white font-mono">0.35 mg/m³</h3>
                <p className="text-[10px] text-slate-400 mt-1">Plankton bloom telemetry indicator</p>
              </div>
            </motion.div>

            {/* Card 5 */}
            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">CURRENT VELOCITY</span>
                <Compass className="h-5 w-5 text-indigo-400" />
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-white font-mono">0.48 m/s</h3>
                <p className="text-[10px] text-slate-400 mt-1">Sub-surface hydrographic currents</p>
              </div>
            </motion.div>
          </div>

          {/* Interactive Species Hotspot wiggling cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div 
              whileHover={{ y: -8 }}
              className="glass-panel rounded-2xl p-6 relative overflow-hidden group cursor-pointer border-l-4 border-l-teal-500"
            >
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-bold text-white font-sans uppercase">Thunnus albacares</h4>
                <Fish className="h-5 w-5 text-teal-400 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-125 group-hover:translate-x-1" />
              </div>
              <p className="text-xs text-slate-400 mt-2">Common: **Yellowfin Tuna**</p>
              <p className="text-[11px] text-slate-500 mt-1">Indo-Pacific migratory hotspots along Andaman coast.</p>
              <div className="mt-4 flex items-center space-x-2 text-[10px] font-bold text-teal-400">
                <span>View Migration Routes</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -8 }}
              className="glass-panel rounded-2xl p-6 relative overflow-hidden group cursor-pointer border-l-4 border-l-cyan-500"
            >
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-bold text-white font-sans uppercase">Sardinella longiceps</h4>
                <Fish className="h-5 w-5 text-cyan-400 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-125 group-hover:translate-x-1" />
              </div>
              <p className="text-xs text-slate-400 mt-2">Common: **Indian Oil Sardine**</p>
              <p className="text-[11px] text-slate-500 mt-1">Upwelling-induced population fluctuations in Malabar shores.</p>
              <div className="mt-4 flex items-center space-x-2 text-[10px] font-bold text-cyan-400">
                <span>Analyze Catch Rates</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -8 }}
              className="glass-panel rounded-2xl p-6 relative overflow-hidden group cursor-pointer border-l-4 border-l-indigo-500"
            >
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-bold text-white font-sans uppercase">Rastrelliger kanagurta</h4>
                <Fish className="h-5 w-5 text-indigo-400 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-125 group-hover:translate-x-1" />
              </div>
              <p className="text-xs text-slate-400 mt-2">Common: **Indian Mackerel**</p>
              <p className="text-[11px] text-slate-500 mt-1">Coastal pelagic school networks across Konkan reef channels.</p>
              <div className="mt-4 flex items-center space-x-2 text-[10px] font-bold text-indigo-400">
                <span>Inspect Hotspots</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* Global Interactive Map Segment */}
      <section className="relative z-10 py-16 bg-[#001B44]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border border-glass-border p-6 rounded-3xl bg-slate-950/40 backdrop-blur-md space-y-6">
            <div>
              <span className="text-[10px] text-cyan-400 font-bold uppercase font-mono">SPATIAL DISTRIBUTION</span>
              <h3 className="text-xl font-bold text-white mt-1">Exclusive Economic Zone (EEZ) Telemetry Radar</h3>
              <p className="text-xs text-slate-400 mt-0.5">Click markers on the bathymetric chart to download depth and CTD telemetry vectors.</p>
            </div>
            <InteractiveMap />
          </div>
        </div>
      </section>

      {/* Layer 3: Biodiversity Zone (1000m - Twilight Zone) */}
      <section className="relative z-10 py-24 border-t border-glass-border bg-gradient-to-b from-[#001b44] to-[#010c1c]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-glass-border pb-6">
            <div>
              <span className="text-[10px] font-mono font-bold text-cyan-400 tracking-wider">DEPTH: 200m - 1000m</span>
              <h2 className="text-3xl font-extrabold text-white flex items-center mt-1">
                <Globe className="h-7 w-7 text-cyan-400 mr-2 animate-spin-slow" />
                Layer 3: The Twilight Zone & Molecular Taxonomy
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-md mt-2 md:mt-0 font-light">
              Dimly lit zone home to migratory marine life, bioluminescent species, and deep-sea specimens registered in the CMLRE database.
            </p>
          </div>

          {/* Species specimen tag gallery */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Specimen 1 */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              className="glass-panel rounded-2xl overflow-hidden bg-slate-950/40 group border border-glass-border hover:border-cyan-400/50"
            >
              <div className="h-44 overflow-hidden relative">
                <img 
                  src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=400&q=80" 
                  alt="Coelacanth" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span className="absolute top-3 right-3 bg-red-950/80 text-red-400 border border-red-800 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Critically Endangered
                </span>
              </div>
              <div className="p-4 space-y-2">
                <span className="text-[9px] font-mono text-cyan-400 font-bold">SPECIMEN ID: TAX-044</span>
                <h4 className="text-sm font-bold text-white italic">Latimeria chalumnae</h4>
                <p className="text-[11px] text-slate-300">Common: **West Indian Ocean Coelacanth**</p>
                <div className="flex justify-between text-[10px] text-slate-500 pt-2 border-t border-glass-border">
                  <span>Habitat: Demersal</span>
                  <span>Depth: 600m</span>
                </div>
              </div>
            </motion.div>

            {/* Specimen 2 */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              className="glass-panel rounded-2xl overflow-hidden bg-slate-950/40 group border border-glass-border hover:border-cyan-400/50"
            >
              <div className="h-44 overflow-hidden relative">
                <img 
                  src="https://images.unsplash.com/photo-1579957900257-2e861d85d779?auto=format&fit=crop&w=400&q=80" 
                  alt="Nautilus" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span className="absolute top-3 right-3 bg-amber-950/80 text-amber-400 border border-amber-800 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Vulnerable
                </span>
              </div>
              <div className="p-4 space-y-2">
                <span className="text-[9px] font-mono text-cyan-400 font-bold">SPECIMEN ID: TAX-089</span>
                <h4 className="text-sm font-bold text-white italic">Nautilus pompilius</h4>
                <p className="text-[11px] text-slate-300">Common: **Chambered Nautilus**</p>
                <div className="flex justify-between text-[10px] text-slate-500 pt-2 border-t border-glass-border">
                  <span>Habitat: Deep Reef</span>
                  <span>Depth: 450m</span>
                </div>
              </div>
            </motion.div>

            {/* Specimen 3 */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              className="glass-panel rounded-2xl overflow-hidden bg-slate-950/40 group border border-glass-border hover:border-cyan-400/50"
            >
              <div className="h-44 overflow-hidden relative">
                <img 
                  src="https://images.unsplash.com/photo-1568430462989-44163eb1752f?auto=format&fit=crop&w=400&q=80" 
                  alt="Dugong" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span className="absolute top-3 right-3 bg-red-950/80 text-red-400 border border-red-800 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Vulnerable
                </span>
              </div>
              <div className="p-4 space-y-2">
                <span className="text-[9px] font-mono text-cyan-400 font-bold">SPECIMEN ID: TAX-012</span>
                <h4 className="text-sm font-bold text-white italic">Dugong dugon</h4>
                <p className="text-[11px] text-slate-300">Common: **Sea Cow (Dugong)**</p>
                <div className="flex justify-between text-[10px] text-slate-500 pt-2 border-t border-glass-border">
                  <span>Habitat: Benthic / Seagrass</span>
                  <span>Depth: 25m</span>
                </div>
              </div>
            </motion.div>

            {/* Specimen 4 */}
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              className="glass-panel rounded-2xl overflow-hidden bg-slate-950/40 group border border-glass-border hover:border-cyan-400/50"
            >
              <div className="h-44 overflow-hidden relative">
                <img 
                  src="https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=400&q=80" 
                  alt="Manta" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span className="absolute top-3 right-3 bg-red-950/80 text-red-400 border border-red-800 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Endangered
                </span>
              </div>
              <div className="p-4 space-y-2">
                <span className="text-[9px] font-mono text-cyan-400 font-bold">SPECIMEN ID: TAX-056</span>
                <h4 className="text-sm font-bold text-white italic">Mobula alfredi</h4>
                <p className="text-[11px] text-slate-300">Common: **Reef Manta Ray**</p>
                <div className="flex justify-between text-[10px] text-slate-500 pt-2 border-t border-glass-border">
                  <span>Habitat: Pelagic</span>
                  <span>Depth: 120m</span>
                </div>
              </div>
            </motion.div>

          </div>

          <div className="text-center">
            <Link 
              href="/biodiversity"
              className="inline-flex items-center space-x-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-950/40 border border-cyan-800/80 px-6 py-2.5 rounded-lg transition-all"
            >
              <span>Explore Complete Biodiversity Registry</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

        </div>
      </section>

      {/* Layer 4: Deep Ocean Research (4000m - Midnight Zone) */}
      <section className="relative z-10 py-24 border-t border-glass-border bg-[#010712]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-glass-border pb-6">
            <div>
              <span className="text-[10px] font-mono font-bold text-cyan-400 tracking-wider">DEPTH: 1000m - 4000m</span>
              <h2 className="text-3xl font-extrabold text-white flex items-center mt-1">
                <Dna className="h-7 w-7 text-cyan-400 mr-2 animate-pulse" />
                Layer 4: Deep-Sea eDNA & Otolith Laboratory
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-md mt-2 md:mt-0 font-light">
              High-throughput molecular sequence analysis of seawater filtration samples and sagitta otolith morphology extraction.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* DNA Helix and eDNA Sequencer Interface */}
            <div className="glass-panel rounded-3xl p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-glass-border pb-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center">
                  <Sparkles className="h-4 w-4 text-cyan-400 mr-1.5" />
                  Mitochondrial COI Sequence Sequencer
                </h3>
                <button
                  type="button"
                  onClick={loadSampleDna}
                  className="text-[10px] font-bold text-cyan-400 hover:underline"
                >
                  Load Sample Code
                </button>
              </div>

              {/* DNA Animation */}
              <DNAHelix />

              <form onSubmit={handleAlignDna} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Enter FASTA Sequence (A, T, C, G only)</label>
                  <textarea
                    value={dnaInput}
                    onChange={(e) => setDnaInput(e.target.value)}
                    placeholder="Paste molecular telemetry sequence string here..."
                    rows={3}
                    className="w-full bg-slate-950/75 border border-glass-border rounded-xl p-3 focus:outline-none text-[11px] font-mono text-cyan-400 uppercase tracking-widest leading-relaxed resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isAligning || !dnaInput.trim()}
                  className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all disabled:opacity-40"
                >
                  {isAligning ? "Running sequence alignment..." : "Align Sample"}
                </button>
              </form>

              {/* Alignment Progress Bar */}
              {isAligning && (
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-mono text-cyan-400">
                    <span>Aligning sequences against GenBank/CMLRE database...</span>
                    <span>{alignmentProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${alignmentProgress}%` }} />
                  </div>
                </div>
              )}

              {/* Alignment Result Card */}
              {alignmentResult && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl border border-teal-500/20 bg-teal-950/20 space-y-2 text-xs"
                >
                  <div className="flex justify-between items-center border-b border-teal-800/30 pb-2 mb-2">
                    <span className="font-bold text-teal-400">Alignment Result: Match Found</span>
                    <span className="bg-teal-950 text-teal-400 px-2 py-0.5 rounded font-mono text-[10px] font-bold">
                      {alignmentResult.matchConfidence}% Confidence
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400">Scientific Name:</span>
                      <p className="font-bold text-white italic">{alignmentResult.scientificName}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Common Name:</span>
                      <p className="font-bold text-white">{alignmentResult.commonName}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Family:</span>
                      <p className="font-bold text-white">{alignmentResult.family}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Conservation Status:</span>
                      <p className="font-bold text-red-400">{alignmentResult.conservationStatus}</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 border-t border-teal-800/30 pt-2 mt-2">
                    Origin: {alignmentResult.sampleOrigin}
                  </p>
                </motion.div>
              )}

            </div>

            {/* Otolith Earstone Morphology extraction */}
            <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="border-b border-glass-border pb-3">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center">
                    <Eye className="h-4.5 w-4.5 text-purple-400 mr-1.5" />
                    Sagitta Otolith Morphology extraction
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Otoliths (fish earstones) absorb calcium carbonate over time, storing environmental telemetry like tree rings. 
                  Our convolutional neural network extracts boundaries of uploaded sagitta earstones:
                </p>
                
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="bg-slate-950/40 p-4 rounded-xl border border-glass-border text-center">
                    <h4 className="text-2xl font-black text-purple-400 font-mono">92.5%</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Classification Accuracy</p>
                  </div>
                  <div className="bg-slate-950/40 p-4 rounded-xl border border-glass-border text-center">
                    <h4 className="text-2xl font-black text-purple-400 font-mono">1.62</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Mean Aspect Ratio</p>
                  </div>
                </div>

                <p className="text-slate-400 text-xs leading-normal">
                  By matching circularity, rectangularity, and perimeter factors against historical specimens, 
                  we automatically segregate commercial teleost sub-populations.
                </p>
              </div>

              <div className="pt-6 border-t border-glass-border text-center">
                <Link 
                  href="/otolith"
                  className="inline-flex items-center space-x-2 text-xs font-bold text-purple-400 hover:text-purple-300 bg-purple-950/40 border border-purple-800/80 px-6 py-2.5 rounded-lg transition-all"
                >
                  <span>Upload Otolith for Extraction</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Layer 5: AI Intelligence (Abyssal Zone - 4000m+) */}
      <section className="relative z-10 py-24 border-t border-glass-border bg-gradient-to-b from-[#010712] to-[#000b1e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-glass-border pb-6">
            <div>
              <span className="text-[10px] font-mono font-bold text-cyan-400 tracking-wider">DEPTH: 4000m+</span>
              <h2 className="text-3xl font-extrabold text-white flex items-center mt-1">
                <Sparkles className="h-7 w-7 text-cyan-400 mr-2 animate-pulse" />
                Layer 5: OceanGPT Cognitive Intelligence & Deep Analysis
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-md mt-2 md:mt-0 font-light">
              Unified Marine Intelligence layer calculating ecological health meters, risk indices, and answering chatbot requests.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Ecological Health Meters */}
            <div className="lg:col-span-1 glass-panel rounded-3xl p-6 space-y-6">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider pb-3 border-b border-glass-border flex items-center">
                <BarChart3 className="mr-1.5 h-4.5 w-4.5 text-cyan-400" />
                Indian EEZ Health Indicators
              </h3>

              <div className="space-y-4">
                {/* Metric 1 */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Marine Health Index</span>
                    <span className="font-bold text-teal-400 font-mono">82/100</span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-400 rounded-full" style={{ width: "82%" }} />
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Shannon Biodiversity Index</span>
                    <span className="font-bold text-cyan-400 font-mono">2.45 (Optimal)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-400 rounded-full" style={{ width: "75%" }} />
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Thermal Warming Risk</span>
                    <span className="font-bold text-amber-500 font-mono">Moderate Risk (45%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: "45%" }} />
                  </div>
                </div>

                {/* Metric 4 */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Anoxia / Oxygen Depletion Risk</span>
                    <span className="font-bold text-red-500 font-mono">Critical (12% Area)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: "12%" }} />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-glass-border bg-slate-950/50 text-slate-400 text-[11px] leading-relaxed flex items-start space-x-2">
                <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                <p>
                  Oxygen Minimum Zones (OMZs) mapped in the central Bay of Bengal show sub-surface depletion anomalies between 200m and 500m depths.
                </p>
              </div>
            </div>

            {/* OceanGPT Dialog interface */}
            <div className="lg:col-span-2 glass-panel rounded-3xl p-6 flex flex-col justify-between h-[400px]">
              <div>
                <div className="flex justify-between items-center border-b border-glass-border pb-3 mb-4">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center">
                    <Sparkles className="h-4.5 w-4.5 text-cyan-400 mr-1.5 animate-pulse" />
                    OceanGPT Scientific Dialog
                  </h3>
                  <span className="text-[9px] font-mono bg-cyan-950/60 border border-cyan-800 text-cyan-400 px-2 py-0.5 rounded-md">
                    CMLRE Local Engine
                  </span>
                </div>

                {/* Chat window */}
                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2 text-xs leading-normal">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx} 
                      className={`p-3 rounded-xl border ${
                        msg.role === "user" 
                          ? "bg-cyan-950/20 border-cyan-800/40 text-cyan-300 text-right ml-12" 
                          : "bg-slate-950/50 border-glass-border text-slate-300 mr-12"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="p-3 rounded-xl border bg-slate-950/50 border-glass-border text-slate-400 mr-12 animate-pulse">
                      Analyzing database records...
                    </div>
                  )}
                </div>
              </div>

              <form onSubmit={handleChatSubmit} className="flex space-x-2 border-t border-glass-border pt-4">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask OceanGPT (e.g. 'What is the average temperature?', 'Show deep sea species'...)"
                  className="flex-grow bg-[#001B44]/80 border border-glass-border rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  required
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-4 rounded-xl text-xs transition-colors"
                >
                  Send
                </button>
              </form>
            </div>

          </div>

        </div>
      </section>

      {/* Demo Video Modal */}
      {demoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-3xl rounded-2xl border border-glass-border bg-slate-950 p-2 overflow-hidden shadow-2xl">
            <button 
              onClick={() => setDemoOpen(false)}
              className="absolute top-4 right-4 z-10 h-8 w-8 flex items-center justify-center rounded-full bg-black/60 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-video bg-black rounded-xl overflow-hidden flex flex-col items-center justify-center border border-glass-border p-8 text-center">
              <Waves className="h-12 w-12 text-cyan-400 animate-bounce mb-4" />
              <h3 className="text-lg font-bold text-white">OceanMind AI Demonstration</h3>
              <p className="text-xs text-slate-400 mt-2 max-w-sm leading-normal">
                This presentation showcases the interactive Three.js deep-ocean canvas, eDNA sequencer, otolith shape extraction, and dashboard charts running on Neon DB.
              </p>
              <button 
                onClick={() => setDemoOpen(false)}
                className="mt-6 bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2 rounded-lg text-xs font-bold transition-all"
              >
                Close Demo Player
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
