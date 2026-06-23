"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/store/useStore";
import { 
  Search, Filter, Fish, Info, Tag, Compass, 
  X, ChevronRight, RefreshCw, Eye
} from "lucide-react";

interface Species {
  id: string;
  scientificName: string;
  commonName: string;
  family: string;
  habitat: string;
  conservationStatus: string;
  distribution: string;
  imageUrl: string;
}

export default function BiodiversityModule() {
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Zustand state for species details drawer
  const { selectedSpeciesId, setSelectedSpeciesId } = useStore();

  // Search & Filter options
  const [search, setSearch] = useState("");
  const [familyFilter, setFamilyFilter] = useState("All");
  const [habitatFilter, setHabitatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [families, setFamilies] = useState<string[]>([]);
  const [habitats, setHabitats] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);

  const fetchSpecies = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/species");
      if (!response.ok) throw new Error("Failed to fetch species catalog");
      const json: Species[] = await response.json();
      setSpeciesList(json);

      // Extract unique values for filter dropdowns
      const uniqueFamilies = Array.from(new Set(json.map(s => s.family))).sort();
      const uniqueHabitats = Array.from(new Set(json.map(s => s.habitat))).sort();
      const uniqueStatuses = Array.from(new Set(json.map(s => s.conservationStatus))).sort();

      setFamilies(uniqueFamilies);
      setHabitats(uniqueHabitats);
      setStatuses(uniqueStatuses);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpecies();
  }, []);

  // Filter implementation
  const filteredSpecies = speciesList.filter(s => {
    const matchesSearch = s.commonName.toLowerCase().includes(search.toLowerCase()) || 
                          s.scientificName.toLowerCase().includes(search.toLowerCase()) ||
                          s.family.toLowerCase().includes(search.toLowerCase());
    
    const matchesFamily = familyFilter === "All" || s.family === familyFilter;
    const matchesHabitat = habitatFilter === "All" || s.habitat === habitatFilter;
    const matchesStatus = statusFilter === "All" || s.conservationStatus === statusFilter;

    return matchesSearch && matchesFamily && matchesHabitat && matchesStatus;
  });

  const selectedSpecies = speciesList.find(s => s.id === selectedSpeciesId);

  // IUCN status color helper
  const getStatusBadge = (status: string) => {
    const cleanStatus = status.toLowerCase();
    if (cleanStatus.includes("critically") || cleanStatus.includes("endangered") || cleanStatus === "en") {
      return "bg-red-950 text-red-400 border border-red-800";
    }
    if (cleanStatus.includes("vulnerable") || cleanStatus === "vu") {
      return "bg-amber-950 text-amber-400 border border-amber-800";
    }
    if (cleanStatus.includes("least concern") || cleanStatus === "lc") {
      return "bg-emerald-950 text-emerald-400 border border-emerald-800";
    }
    return "bg-cyan-950 text-cyan-400 border border-cyan-800";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-glass-border pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide flex items-center">
            <Fish className="h-8 w-8 text-cyan-400 mr-2.5 animate-pulse" />
            Molecular Biodiversity & Taxonomy Catalog
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Reference classifications, morphological indicators, and conservation registers.
          </p>
        </div>
        <button
          onClick={fetchSpecies}
          className="flex items-center space-x-1 px-3 py-1.5 mt-4 sm:mt-0 bg-ocean-medium/40 hover:bg-ocean-medium text-slate-300 border border-glass-border rounded-lg text-xs font-mono w-fit"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Sync</span>
        </button>
      </div>

      {/* Main Grid: Filters + Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Side: Filter Options */}
        <div className="lg:col-span-1 glass-panel rounded-2xl p-5 space-y-5 h-fit">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider pb-3 border-b border-glass-border flex items-center">
            <Filter className="h-4 w-4 text-cyan-400 mr-1.5" />
            Taxon Filters
          </h3>

          {/* Search */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Scientific / Common Name</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search taxon..."
                className="w-full bg-ocean-dark border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg pl-9 pr-3 py-2 focus:outline-none"
              />
            </div>
          </div>

          {/* Family */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Taxonomic Family</label>
            <select
              value={familyFilter}
              onChange={(e) => setFamilyFilter(e.target.value)}
              className="w-full bg-ocean-dark border border-glass-border text-xs text-white rounded-lg p-2 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All Families</option>
              {families.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

          {/* Habitat */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Ecological Habitat</label>
            <select
              value={habitatFilter}
              onChange={(e) => setHabitatFilter(e.target.value)}
              className="w-full bg-ocean-dark border border-glass-border text-xs text-white rounded-lg p-2 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All Habitats</option>
              {habitats.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>

          {/* Conservation Status */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">IUCN Red List Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-ocean-dark border border-glass-border text-xs text-white rounded-lg p-2 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All Statuses</option>
              {statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Right Side: Species Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-ocean-light/20 border border-glass-border rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : filteredSpecies.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center text-xs text-slate-500">
              No taxonomic records match the selected filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSpecies.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setSelectedSpeciesId(s.id)}
                  className="glass-panel rounded-2xl overflow-hidden group cursor-pointer hover:-translate-y-1 transition-all flex flex-col justify-between"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                    <img
                      src={s.imageUrl}
                      alt={s.commonName}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020c1c]/90 via-transparent to-transparent" />
                    <span className={`absolute top-3 right-3 text-[9px] font-bold px-2 py-0.5 rounded uppercase ${getStatusBadge(s.conservationStatus)}`}>
                      {s.conservationStatus.split(" ")[0]}
                    </span>
                  </div>
                  
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
                        {s.commonName}
                      </h4>
                      <p className="text-[11px] text-slate-400 italic font-medium mt-0.5">
                        {s.scientificName}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-glass-border/60 pt-3 mt-4 text-[10px] text-slate-400">
                      <div className="flex items-center space-x-1">
                        <Tag className="h-3 w-3 text-cyan-400" />
                        <span>{s.family}</span>
                      </div>
                      <div className="flex items-center space-x-1 hover:text-cyan-400 transition-colors">
                        <Eye className="h-3.5 w-3.5 text-cyan-500" />
                        <span>Inspect</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Slide-out Drawer for Selected Species */}
      {selectedSpecies && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          {/* Drawer backdrop dismiss click */}
          <div className="absolute inset-0" onClick={() => setSelectedSpeciesId(null)} />
          
          <div className="relative w-full max-w-lg h-full bg-[#020c1c] border-l border-glass-border shadow-2xl p-6 flex flex-col justify-between overflow-y-auto z-10">
            <div>
              {/* Header */}
              <div className="flex justify-between items-start border-b border-glass-border pb-4 mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedSpecies.commonName}</h3>
                  <p className="text-xs text-slate-400 italic mt-0.5">{selectedSpecies.scientificName}</p>
                </div>
                <button
                  onClick={() => setSelectedSpeciesId(null)}
                  className="p-1 rounded-full bg-slate-900 text-slate-400 hover:text-white"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Image */}
              <div className="h-56 rounded-xl overflow-hidden border border-glass-border bg-slate-900 mb-6">
                <img
                  src={selectedSpecies.imageUrl}
                  alt={selectedSpecies.commonName}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Info Matrix */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider border-b border-glass-border/40 pb-1">Taxonomic Metadata</h4>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="bg-ocean-medium/30 p-2.5 rounded-lg border border-glass-border">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Family Class</p>
                    <p className="text-white font-medium mt-1">{selectedSpecies.family}</p>
                  </div>
                  <div className="bg-ocean-medium/30 p-2.5 rounded-lg border border-glass-border">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">IUCN Red List Status</p>
                    <p className="text-white font-medium mt-1 flex items-center">
                      <span className={`h-1.5 w-1.5 rounded-full mr-2 bg-emerald-400 ${
                        selectedSpecies.conservationStatus.includes("Endangered") ? "bg-red-500" : "bg-cyan-500"
                      }`}></span>
                      {selectedSpecies.conservationStatus}
                    </p>
                  </div>
                  <div className="bg-ocean-medium/30 p-2.5 rounded-lg border border-glass-border">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Marine Habitat</p>
                    <p className="text-white font-medium mt-1">{selectedSpecies.habitat}</p>
                  </div>
                  <div className="bg-ocean-medium/30 p-2.5 rounded-lg border border-glass-border">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Biogeographic Distribution</p>
                    <p className="text-white font-medium mt-1 flex items-center">
                      <Compass className="h-3.5 w-3.5 text-cyan-400 mr-1.5" />
                      {selectedSpecies.distribution}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-glass-border pt-4 mt-8">
              <div className="flex items-start space-x-2 text-[10px] text-slate-500 leading-normal">
                <Info className="h-4 w-4 text-cyan-400 shrink-0" />
                <p>
                  To update this taxonomic profile or request molecular sequencing, please sign in with an authorized researcher account and navigate to the Admin Portal.
                </p>
              </div>
              <button
                onClick={() => setSelectedSpeciesId(null)}
                className="w-full mt-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 rounded-lg text-xs transition-colors"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
