"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";

const InteractiveMap = dynamic(() => import("@/components/InteractiveMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[450px] w-full rounded-2xl bg-slate-900/20 animate-pulse flex items-center justify-center text-xs text-slate-500 border border-glass-border">
      Initializing telemetry matrix projection...
    </div>
  )
});
import { 
  Waves, Search, SlidersHorizontal, Download, 
  Thermometer, Droplet, Wind, RefreshCw, Calendar
} from "lucide-react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid 
} from "recharts";

interface OceanDataPoint {
  id: string;
  location: string;
  temperature: number;
  salinity: number;
  oxygen: number;
  chlorophyll: number;
  currentSpeed: number;
  timestamp: string;
}

export default function OceanModule() {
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

  const [data, setData] = useState<OceanDataPoint[]>([]);
  const [filteredData, setFilteredData] = useState<OceanDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [tempMin, setTempMin] = useState<number>(-2);
  const [tempMax, setTempMax] = useState<number>(40);
  const [salinityMin, setSalinityMin] = useState<number>(25);
  const [salinityMax, setSalinityMax] = useState<number>(45);

  const fetchOceanData = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/ocean");
      if (!response.ok) throw new Error("Failed to fetch ocean telemetries");
      const json = await response.json();
      setData(json);
      setFilteredData(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOceanData();
  }, []);

  // Filter logic
  useEffect(() => {
    let result = data;

    if (search) {
      result = result.filter(item => 
        item.location.toLowerCase().includes(search.toLowerCase())
      );
    }

    result = result.filter(item => 
      item.temperature >= tempMin && 
      item.temperature <= tempMax &&
      item.salinity >= salinityMin &&
      item.salinity <= salinityMax
    );

    setFilteredData(result);
  }, [search, tempMin, tempMax, salinityMin, salinityMax, data]);

  // Export to CSV helper
  const exportCSV = () => {
    if (filteredData.length === 0) return;
    
    const headers = ["ID", "Location", "Temperature (C)", "Salinity (PSU)", "Dissolved Oxygen (ml/L)", "Chlorophyll (mg/m3)", "Current Speed (m/s)", "Timestamp"];
    const rows = filteredData.map(item => [
      item.id,
      `"${item.location}"`,
      item.temperature,
      item.salinity,
      item.oxygen,
      item.chlorophyll,
      item.currentSpeed,
      item.timestamp
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CMLRE_Ocean_Telemetry_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-glass-border pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide flex items-center">
            <Waves className="h-8 w-8 text-cyan-400 mr-2.5 animate-pulse" />
            Oceanographic Telemetry Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Conductivity-Temperature-Depth (CTD) sensors and regional telemetry grids.
          </p>
        </div>
        <div className="flex items-center space-x-2.5 mt-4 sm:mt-0">
          <button
            onClick={fetchOceanData}
            className="flex items-center space-x-1 px-3 py-1.5 bg-ocean-medium/40 hover:bg-ocean-medium text-slate-300 border border-glass-border rounded-lg text-xs font-mono"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync</span>
          </button>
          <button
            onClick={exportCSV}
            disabled={filteredData.length === 0}
            className="flex items-center space-x-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Map Section */}
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center">
          <SlidersHorizontal className="h-4.5 w-4.5 text-cyan-400 mr-2" />
          Indian Ocean Basin Survey Grids
        </h3>
        <InteractiveMap />
      </div>

      {/* Filters & Visuals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filter Panel */}
        <div className="lg:col-span-1 glass-panel rounded-2xl p-5 space-y-5 h-fit">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider pb-3 border-b border-glass-border">
            Filter Telemetry
          </h3>

          {/* Search Location */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Station Location</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search station..."
                className="w-full bg-ocean-dark border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg pl-9 pr-3 py-2 focus:outline-none"
              />
            </div>
          </div>

          {/* Temperature slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
              <span>SST Temp Range</span>
              <span className="text-cyan-400 font-mono">{tempMin}°C - {tempMax}°C</span>
            </div>
            <div className="flex space-x-2">
              <input
                type="range"
                min="0"
                max="40"
                value={tempMax}
                onChange={(e) => setTempMax(parseFloat(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>

          {/* Salinity slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
              <span>Salinity Range</span>
              <span className="text-cyan-400 font-mono">{salinityMin} - {salinityMax} PSU</span>
            </div>
            <div className="flex space-x-2">
              <input
                type="range"
                min="20"
                max="45"
                value={salinityMax}
                onChange={(e) => setSalinityMax(parseFloat(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Parameter Charts */}
        <div className="lg:col-span-3 glass-panel rounded-2xl p-5">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center">
            <Waves className="h-4.5 w-4.5 text-cyan-400 mr-2" />
            Parameter Density Profile comparison (Filtered Logs)
          </h3>
          <div className="h-64">
            {filteredData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No telemetries match current filters.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredData.slice(0, 15)}>
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={tempStroke} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={tempStroke} stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorSal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={salStroke} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={salStroke} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="location" stroke={strokeColor} fontSize={9} tickFormatter={(val) => val.split("(")[0]} />
                  <YAxis stroke={strokeColor} fontSize={9} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: tooltipBg, border: tooltipBorder }} 
                    itemStyle={{ color: tooltipText }} 
                    labelStyle={{ color: tooltipText }}
                  />
                  <Area type="monotone" dataKey="temperature" name="Temp (°C)" stroke={tempStroke} fillOpacity={1} fill="url(#colorTemp)" />
                  <Area type="monotone" dataKey="salinity" name="Salinity (PSU)" stroke={salStroke} fillOpacity={1} fill="url(#colorSal)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Telemetry Table */}
      <div className="glass-panel rounded-2xl p-5 overflow-hidden">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
          Telemetry Database Log
        </h3>
        <div className="overflow-x-auto max-h-[350px]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-glass-border text-slate-400 font-bold uppercase tracking-wider bg-ocean-medium/20">
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3 flex items-center"><Thermometer className="h-3.5 w-3.5 text-amber-500 mr-1" /> Temp</th>
                <th className="px-4 py-3"><Droplet className="h-3.5 w-3.5 text-sky-400 inline mr-1" /> Salinity</th>
                <th className="px-4 py-3">Oxygen</th>
                <th className="px-4 py-3">Chlorophyll</th>
                <th className="px-4 py-3 flex items-center"><Wind className="h-3.5 w-3.5 text-slate-400 mr-1" /> Currents</th>
                <th className="px-4 py-3 flex items-center"><Calendar className="h-3.5 w-3.5 text-teal-400 mr-1" /> Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glass-border font-mono">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-500">Syncing telemetry networks...</td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-500">No records found.</td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-ocean-medium/20 text-slate-300 transition-colors">
                    <td className="px-4 py-3 font-sans font-medium text-white">{item.location}</td>
                    <td className="px-4 py-3 text-cyan-400 font-bold">{item.temperature}°C</td>
                    <td className="px-4 py-3">{item.salinity} PSU</td>
                    <td className="px-4 py-3">{item.oxygen} ml/L</td>
                    <td className="px-4 py-3">{item.chlorophyll} mg/m³</td>
                    <td className="px-4 py-3">{item.currentSpeed} m/s</td>
                    <td className="px-4 py-3 text-slate-500 text-[10px]">{new Date(item.timestamp).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
