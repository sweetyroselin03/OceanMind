"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { 
  Database, Waves, Fish, Dna, Eye, Activity, 
  TrendingUp, Thermometer, Compass, Calendar, AlertCircle
} from "lucide-react";
import { 
  ResponsiveContainer, LineChart, Line, BarChart, Bar, 
  XAxis, YAxis, Tooltip, Legend, CartesianGrid 
} from "recharts";

interface Stats {
  totalSpecies: number;
  oceanSurveys: number;
  fishRecords: number;
  ednaCount: number;
  otolithCount: number;
  biodiversityIndex: number;
}

interface ChartsData {
  speciesTrends: any[];
  fishPopulationTrends: any[];
  oceanParameterTrends: any[];
  biodiversityHeatmap: any[];
  monthlyActivity: any[];
}

export default function Dashboard() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = mounted && theme === "light";

  const strokeColor = isLight ? "#0F172A" : "#64748b";
  const gridColor = isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(255, 255, 255, 0.05)";
  const tooltipBg = isLight ? "#ffffff" : "#020c1c";
  const tooltipBorder = isLight ? "1px solid rgba(2, 132, 199, 0.3)" : "1px solid rgba(20, 184, 166, 0.2)";
  const tooltipText = isLight ? "#0f172a" : "#f8fafc";

  const tempStroke = isLight ? "#0284c7" : "#06b6d4";
  const salStroke = isLight ? "#0d9488" : "#14b8a6";
  const barSurveys = isLight ? "#0284c7" : "#06b6d4";
  const barEdna = isLight ? "#2563eb" : "#4f46e5";
  const barOtoliths = isLight ? "#7c3aed" : "#9333ea";
  const barQuantity = isLight ? "#059669" : "#10b981";

  const [stats, setStats] = useState<Stats | null>(null);
  const [charts, setCharts] = useState<ChartsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await fetch("/api/dashboard");
        if (!response.ok) throw new Error("Failed to fetch dashboard metrics");
        const data = await response.json();
        setStats(data.summary);
        setCharts(data.charts);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-pulse">
        {/* Header Skeleton */}
        <div className="h-10 w-64 bg-ocean-light/50 rounded-lg"></div>
        {/* Cards Grid Skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-ocean-light/30 border border-glass-border rounded-xl"></div>
          ))}
        </div>
        {/* Charts Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-ocean-light/20 border border-glass-border rounded-xl"></div>
          <div className="h-80 bg-ocean-light/20 border border-glass-border rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (error || !stats || !charts) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-bold text-white">Metrics Server Unreachable</h3>
        <p className="text-xs text-slate-400 mt-1">{error || "Please run prisma migrations and database seeding."}</p>
      </div>
    );
  }

  const statCards = [
    { name: "Total Species", value: stats.totalSpecies, icon: Fish, desc: "Seeded Taxon Catalog", color: "text-cyan-400" },
    { name: "Ocean Surveys", value: stats.oceanSurveys, icon: Compass, desc: "Active vessel cruises", color: "text-blue-400" },
    { name: "Fish Records", value: stats.fishRecords, icon: TrendingUp, desc: "Regional abundance checks", color: "text-teal-400" },
    { name: "eDNA Records", value: stats.ednaCount, icon: Dna, desc: "Filter sequence matches", color: "text-indigo-400" },
    { name: "Otolith Samples", value: stats.otolithCount, icon: Eye, desc: "Classification logs", color: "text-purple-400" },
    { name: "Biodiversity Index", value: stats.biodiversityIndex, icon: Activity, desc: "Shannon Index (H')", color: "text-emerald-400" }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-glass-border pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide">Marine Analytics Terminal</h1>
          <p className="text-xs text-slate-400 mt-1">CMLRE Operational Dashboard • Indian Ocean EEZ Ecosystem Ingests</p>
        </div>
        <div className="flex items-center space-x-2.5 mt-4 sm:mt-0 bg-ocean-medium/30 border border-glass-border px-3 py-1.5 rounded-lg text-xs text-slate-300 font-mono">
          <Calendar className="h-4 w-4 text-cyan-400" />
          <span>Telemetry Stream: ACTIVE</span>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {statCards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div key={idx} className="glass-panel rounded-xl p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{c.name}</span>
                <Icon className={`h-4.5 w-4.5 ${c.color}`} />
              </div>
              <div className="mt-4">
                <span className="text-2xl font-black text-white font-mono">{c.value}</span>
                <p className="text-[9px] text-slate-500 mt-1 leading-normal">{c.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ocean Parameters Line Chart */}
        <div className="glass-panel rounded-xl p-5">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center">
            <Thermometer className="h-4 w-4 text-cyan-400 mr-2" />
            Ocean temperature & Salinity Trends (2026)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.oceanParameterTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" stroke={strokeColor} fontSize={10} />
                <YAxis stroke={strokeColor} fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: tooltipBg, border: tooltipBorder }} 
                  itemStyle={{ color: tooltipText }} 
                  labelStyle={{ color: tooltipText }}
                />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="temperature" name="Temp (°C)" stroke={tempStroke} strokeWidth={2.5} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="salinity" name="Salinity (PSU)" stroke={salStroke} strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Activity Bar Chart */}
        <div className="glass-panel rounded-xl p-5">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center">
            <Activity className="h-4 w-4 text-teal-400 mr-2" />
            Expedition Activity Log (Surveys vs Bio-Assays)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthlyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" stroke={strokeColor} fontSize={10} />
                <YAxis stroke={strokeColor} fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: tooltipBg, border: tooltipBorder }} 
                  itemStyle={{ color: tooltipText }} 
                  labelStyle={{ color: tooltipText }}
                />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="Surveys" fill={barSurveys} radius={[4, 4, 0, 0]} />
                <Bar dataKey="eDNA" fill={barEdna} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Otoliths" fill={barOtoliths} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Grid Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Regional Fish Catch Abundance */}
        <div className="glass-panel rounded-xl p-5 lg:col-span-2">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center">
            <Fish className="h-4 w-4 text-emerald-400 mr-2" />
            Regional Biomass Abundance Distribution (Bi-Monthly Index)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.fishPopulationTrends} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" stroke={strokeColor} fontSize={10} />
                <YAxis type="category" dataKey="region" stroke={strokeColor} fontSize={10} width={90} />
                <Tooltip 
                  contentStyle={{ backgroundColor: tooltipBg, border: tooltipBorder }} 
                  itemStyle={{ color: tooltipText }} 
                  labelStyle={{ color: tooltipText }}
                />
                <Bar dataKey="abundance" name="Fish Quantity" fill={barQuantity} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Biodiversity Heatmap / Area richness Index */}
        <div className="glass-panel rounded-xl p-5 lg:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center">
              <Database className="h-4 w-4 text-indigo-400 mr-2" />
              EEZ Richness Indicators
            </h3>
            <div className="space-y-3.5 mt-2">
              {charts.biodiversityHeatmap.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-glass-border pb-2">
                  <div>
                    <p className="text-xs font-bold text-slate-200">{item.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono">lat: {item.coords[0]} lng: {item.coords[1]}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-white">{item.value} / 100</span>
                    <span className={`h-2 w-2 rounded-full ${
                      item.value > 90 ? "bg-emerald-500" : item.value > 75 ? "bg-cyan-500" : "bg-amber-500"
                    }`}></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="text-[10px] text-slate-500 italic mt-4 border-t border-glass-border pt-3">
            Scores calculated based on taxon density observations per grid node.
          </div>
        </div>
      </div>
    </div>
  );
}
