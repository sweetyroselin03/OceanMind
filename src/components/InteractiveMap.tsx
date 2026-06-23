"use client";

import { useState } from "react";
import { MapPin, Info, Waves, Thermometer, Compass, Compass as SalIcon } from "lucide-react";

interface Hotspot {
  id: string;
  name: string;
  lat: number;
  lng: number;
  region: string;
  temp: number;
  salinity: number;
  richness: string; // "High", "Moderate", "Critical"
  depth: string;
  species: string[];
}

const surveyHotspots: Hotspot[] = [
  {
    id: "h-1",
    name: "Lakshadweep Reefs",
    lat: 10.56,
    lng: 72.64,
    region: "Lakshadweep Sea",
    temp: 28.4,
    salinity: 34.2,
    richness: "Critical Richness",
    depth: "12m",
    species: ["Blue Tang", "Clown Anemonefish", "Hawksbill Turtle"]
  },
  {
    id: "h-2",
    name: "Mumbai High Slope",
    lat: 19.42,
    lng: 71.35,
    region: "Northern Arabian Sea",
    temp: 26.8,
    salinity: 35.5,
    richness: "High Richness",
    depth: "85m",
    species: ["Yellowfin Tuna", "Tiger Shark", "Atlantic Mackerel"]
  },
  {
    id: "h-3",
    name: "Gulf of Mannar Coral Zone",
    lat: 8.98,
    lng: 78.18,
    region: "Gulf of Mannar",
    temp: 27.9,
    salinity: 34.8,
    richness: "Critical Richness",
    depth: "18m",
    species: ["Dugong", "Longsnout Seahorse", "Spotted Eagle Ray"]
  },
  {
    id: "h-4",
    name: "Andaman Trench Station 14",
    lat: 11.74,
    lng: 92.74,
    region: "Andaman Sea",
    temp: 14.2,
    salinity: 34.6,
    richness: "Moderate Richness",
    depth: "640m",
    species: ["West Indian Ocean Coelacanth", "Chambered Nautilus", "Frilled Shark"]
  },
  {
    id: "h-5",
    name: "Bay of Bengal Central Pool",
    lat: 15.00,
    lng: 88.00,
    region: "Central Bay of Bengal",
    temp: 25.4,
    salinity: 33.1,
    richness: "High Richness",
    depth: "120m",
    species: ["Blue Whale", "Moon Jellyfish", "Sperm Whale"]
  }
];

export default function InteractiveMap() {
  const [selectedPoint, setSelectedPoint] = useState<Hotspot>(surveyHotspots[0]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[500px]">
      {/* Map Canvas Fallback */}
      <div className="lg:col-span-3 relative rounded-2xl border border-glass-border bg-[#010a15] overflow-hidden group shadow-2xl">
        {/* Decorative Grid Overlays */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:30px_30px]" />
        
        {/* Ocean Bathymetry Styled Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] rounded-full border border-cyan-950/40 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] rounded-full border border-cyan-950/20 pointer-events-none" />
        
        {/* India Outline Map Placeholder SVG (Clean styling) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 select-none">
          <svg width="100%" height="100%" viewBox="0 0 500 500" fill="none" className="max-w-[400px]">
            {/* Outline of Southern India & EEZ */}
            <path 
              d="M150,50 L200,80 L230,120 L250,150 L270,180 L290,210 L310,240 L260,260 L240,280 L220,310 L230,340 L220,360 L200,380 L180,350 L170,300 L160,250 L140,200 L120,180 Z" 
              fill="#06b6d4" 
              fillOpacity="0.1" 
              stroke="#06b6d4" 
              strokeWidth="2" 
              strokeDasharray="4 4"
            />
            {/* EEZ Limit boundaries */}
            <path 
              d="M100,120 C130,220 120,330 180,440 C220,440 280,410 320,340 C340,260 380,240 370,150" 
              stroke="#14b8a6" 
              strokeWidth="1.5" 
              strokeOpacity="0.4"
            />
          </svg>
        </div>

        {/* EEZ Label */}
        <div className="absolute top-4 left-4 z-10 bg-cyan-950/70 border border-cyan-800/80 px-2.5 py-1 rounded-md text-[10px] text-cyan-300 font-mono flex items-center space-x-1 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-ping"></span>
          <span>INDIAN EEZ TELEMETRY ZONE</span>
        </div>

        {/* Major Water Body Labels */}
        <div className="absolute top-1/4 left-1/4 text-xs font-semibold text-slate-500 font-mono tracking-wider select-none pointer-events-none">
          ARABIAN SEA
        </div>
        <div className="absolute top-1/3 right-1/4 text-xs font-semibold text-slate-500 font-mono tracking-wider select-none pointer-events-none">
          BAY OF BENGAL
        </div>
        <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 text-xs font-semibold text-slate-500 font-mono tracking-wider select-none pointer-events-none">
          INDIAN OCEAN
        </div>

        {/* Hotspots Map Pins (Blinking Radar) */}
        {surveyHotspots.map((h) => {
          // Absolute coordinates matching map visual layout
          let top = "50%";
          let left = "50%";
          
          if (h.id === "h-1") { top = "58%"; left = "35%"; }
          else if (h.id === "h-2") { top = "32%"; left = "30%"; }
          else if (h.id === "h-3") { top = "68%"; left = "48%"; }
          else if (h.id === "h-4") { top = "52%"; left = "82%"; }
          else if (h.id === "h-5") { top = "42%"; left = "68%"; }

          const isSelected = selectedPoint.id === h.id;

          return (
            <div
              key={h.id}
              style={{ top, left }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer"
              onClick={() => setSelectedPoint(h)}
            >
              {/* Radar pulse rings */}
              <span className={`absolute inline-flex h-8 w-8 rounded-full bg-cyan-400 opacity-30 -left-2.5 -top-2.5 ${
                isSelected ? "animate-ping" : "animate-pulse"
              }`}></span>
              
              {/* Pin marker */}
              <div className={`flex items-center justify-center h-6 w-6 rounded-full border shadow-lg transition-all ${
                isSelected 
                  ? "bg-cyan-500 border-white scale-125 text-white" 
                  : "bg-ocean-dark border-cyan-500/80 text-cyan-400 hover:scale-110"
              }`}>
                <MapPin className="h-3 w-3" />
              </div>

              {/* Hover label */}
              <div className="absolute left-7 top-0 bg-ocean-dark/90 border border-glass-border px-2 py-0.5 rounded text-[9px] font-bold text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none font-mono">
                {h.name}
              </div>
            </div>
          );
        })}
      </div>

      {/* Point Telemetry Sidebar Details */}
      <div className="lg:col-span-1 flex flex-col justify-between border border-glass-border bg-ocean-dark/70 rounded-2xl p-4 backdrop-blur-md">
        <div>
          <div className="border-b border-glass-border pb-3">
            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
              selectedPoint.richness.includes("Critical") 
                ? "bg-red-950 text-red-400 border border-red-900" 
                : "bg-cyan-950 text-cyan-400 border border-cyan-900"
            }`}>
              {selectedPoint.richness}
            </span>
            <h4 className="text-sm font-bold text-white mt-2 flex items-center">
              <Compass className="h-4 w-4 text-cyan-400 mr-1.5" />
              {selectedPoint.name}
            </h4>
            <p className="text-[11px] text-slate-400 font-mono mt-1">
              Coordinates: {selectedPoint.lat}°N, {selectedPoint.lng}°E
            </p>
          </div>

          <div className="mt-4 space-y-3">
            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">CTD Telemetry Profiles</h5>
            
            {/* Temp */}
            <div className="flex items-center justify-between rounded-lg bg-ocean-medium/30 border border-glass-border px-3 py-2">
              <div className="flex items-center space-x-2">
                <Thermometer className="h-4 w-4 text-amber-500" />
                <span className="text-xs text-slate-300">SST Temperature</span>
              </div>
              <span className="text-xs font-bold text-white font-mono">{selectedPoint.temp}°C</span>
            </div>

            {/* Salinity */}
            <div className="flex items-center justify-between rounded-lg bg-ocean-medium/30 border border-glass-border px-3 py-2">
              <div className="flex items-center space-x-2">
                <Waves className="h-4 w-4 text-sky-400" />
                <span className="text-xs text-slate-300">Mean Salinity</span>
              </div>
              <span className="text-xs font-bold text-white font-mono">{selectedPoint.salinity} PSU</span>
            </div>

            {/* Depth */}
            <div className="flex items-center justify-between rounded-lg bg-ocean-medium/30 border border-glass-border px-3 py-2">
              <div className="flex items-center space-x-2">
                <Compass className="h-4 w-4 text-teal-400" />
                <span className="text-xs text-slate-300">Station Depth</span>
              </div>
              <span className="text-xs font-bold text-white font-mono">{selectedPoint.depth}</span>
            </div>
          </div>

          {/* Bio indicator */}
          <div className="mt-5 space-y-2">
            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">High Abundance Species</h5>
            <div className="flex flex-wrap gap-1.5">
              {selectedPoint.species.map((sp, idx) => (
                <span key={idx} className="text-[9px] font-bold bg-ocean-medium/60 text-slate-200 border border-glass-border px-2 py-0.5 rounded-full">
                  {sp}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-glass-border pt-3 mt-4">
          <div className="flex items-start space-x-1.5 text-[10px] text-slate-500 leading-normal">
            <Info className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
            <p>Select another radar node on the telemetry grid map to load localized CTD profile analytics.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
