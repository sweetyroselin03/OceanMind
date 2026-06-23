"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { 
  ShieldAlert, Upload, Plus, FileText, Database, 
  Trash2, RefreshCw, AlertCircle, CheckCircle, Tag, Globe, Waves, Fish
} from "lucide-react";

interface DatasetLog {
  id: string;
  title: string;
  description: string;
  type: string;
  uploadedBy: string;
  createdAt: string;
}

export default function AdminPortal() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Tabs: "ingest" | "species" | "datasets"
  const [activeTab, setActiveTab] = useState<"ingest" | "species" | "datasets">("ingest");

  // Ingest states
  const [dataType, setDataType] = useState<"species" | "ocean" | "fisheries">("ocean");
  const [ingestTitle, setIngestTitle] = useState("");
  const [ingestDesc, setIngestDesc] = useState("");
  const [rawContent, setRawContent] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [payloadFormat, setPayloadFormat] = useState<"json" | "csv">("json");
  
  // Manual Species form states
  const [scientificName, setScientificName] = useState("");
  const [commonName, setCommonName] = useState("");
  const [family, setFamily] = useState("");
  const [habitat, setHabitat] = useState("Pelagic");
  const [statusVal, setStatusVal] = useState("Least Concern");
  const [distribution, setDistribution] = useState("");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80");

  // Uploaded dataset logs
  const [datasets, setDatasets] = useState<DatasetLog[]>([]);

  const fetchDatasets = async () => {
    try {
      const response = await fetch("/api/upload");
      if (!response.ok) throw new Error("Failed to load dataset archives");
      const json = await response.json();
      setDatasets(json);
    } catch (err: any) {
      console.error(err.message);
    }
  };

  useEffect(() => {
    // Redirect standard users who try to access admin
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (session && (session.user as any).role !== "admin") {
      // Allow for development fallback but warn
      console.warn("User does not have administrator privileges");
    }
    fetchDatasets();
  }, [session, status, router]);

  // Client-side CSV Parser
  const parseCSV = (text: string): any[] => {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map(h => h.replace(/^["']|["']$/g, "").trim());
    const records = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map(v => v.replace(/^["']|["']$/g, "").trim());
      if (values.length !== headers.length) continue;

      const record: any = {};
      headers.forEach((header, index) => {
        const val = values[index];
        if (val === "") {
          record[header] = null;
        } else if (!isNaN(Number(val))) {
          record[header] = Number(val);
        } else {
          record[header] = val;
        }
      });
      records.push(record);
    }
    return records;
  };

  // Load predefined sample dataset structures to make ingestion testable instantly!
  const loadSampleData = () => {
    if (payloadFormat === "json") {
      if (dataType === "ocean") {
        setIngestTitle("FORV Sagar Sampada Cruise SS-411 Telemetries");
        setIngestDesc("Conductivity-Temperature-Depth sensor logs near Lakshadweep Sea.");
        setRawContent(JSON.stringify([
          { location: "Lakshadweep Outer Shelf (Stn 12)", temperature: 28.1, salinity: 34.2, oxygen: 4.6, chlorophyll: 0.8, currentSpeed: 0.4 },
          { location: "Minicoy Lagoon Entrance", temperature: 29.4, salinity: 34.0, oxygen: 4.8, chlorophyll: 1.2, currentSpeed: 0.9 }
        ], null, 2));
      } else if (dataType === "species") {
        setIngestTitle("Marine Taxon Expansion Pack - Decapoda");
        setIngestDesc("Additional deep-sea shrimp species classifications.");
        setRawContent(JSON.stringify([
          { scientificName: "Aristeus alcocki", commonName: "Red Ring Shrimp", family: "Aristeidae", habitat: "Benthic", conservationStatus: "Least Concern", distribution: "Arabian Sea", imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=400&q=80" }
        ], null, 2));
      } else if (dataType === "fisheries") {
        setIngestTitle("Cochin Harbour Landings Report - Q2 2026");
        setIngestDesc("Commercial catch hauls registered at primary Kerala harbors.");
        setRawContent(JSON.stringify([
          { speciesName: "Thunnus albacares", region: "Arabian Sea", abundance: 450 }
        ], null, 2));
      }
    } else {
      // Load CSV templates
      if (dataType === "ocean") {
        setIngestTitle("FORV Sagar Sampada Cruise SS-411 Telemetries (CSV)");
        setIngestDesc("CSV CTD sensor logs near Lakshadweep Sea.");
        setRawContent(
          "location,temperature,salinity,oxygen,chlorophyll,currentSpeed\n" +
          "Lakshadweep Outer Shelf (Stn 12),28.1,34.2,4.6,0.8,0.4\n" +
          "Minicoy Lagoon Entrance,29.4,34.0,4.8,1.2,0.9"
        );
      } else if (dataType === "species") {
        setIngestTitle("Marine Taxon Expansion Pack - Decapoda (CSV)");
        setIngestDesc("CSV Additional deep-sea shrimp species classifications.");
        setRawContent(
          "scientificName,commonName,family,habitat,conservationStatus,distribution,imageUrl\n" +
          "Aristeus alcocki,Red Ring Shrimp,Aristeidae,Benthic,Least Concern,Arabian Sea,https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=400&q=80"
        );
      } else if (dataType === "fisheries") {
        setIngestTitle("Cochin Harbour Landings Report - Q2 2026 (CSV)");
        setIngestDesc("CSV Commercial catch hauls registered at primary Kerala harbors.");
        setRawContent(
          "speciesName,region,abundance\n" +
          "Thunnus albacares,Arabian Sea,450"
        );
      }
    }
  };

  const handleIngestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingestTitle || !rawContent) return;

    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      let parsedData;
      if (payloadFormat === "json") {
        try {
          parsedData = JSON.parse(rawContent);
        } catch (err) {
          throw new Error("Invalid JSON syntax. Please verify array brackets and formatting.");
        }
      } else {
        try {
          parsedData = parseCSV(rawContent);
          if (parsedData.length === 0) {
            throw new Error("CSV parsing yielded 0 rows. Please check headers and data columns.");
          }
        } catch (err: any) {
          throw new Error(`CSV parsing error: ${err.message}`);
        }
      }

      if (!Array.isArray(parsedData)) {
        throw new Error("Telemetry payload must resolve to an array of records.");
      }

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: ingestTitle,
          description: ingestDesc || "Manual bulk ingest",
          type: payloadFormat,
          dataType,
          uploadedBy: session?.user?.email || "admin@cmlre.gov.in",
          data: parsedData
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Ingestion transaction failed.");
      }

      const result = await response.json();
      setSuccessMsg(`Ingest Successful! ${result.message}`);
      setIngestTitle("");
      setIngestDesc("");
      setRawContent("");
      fetchDatasets();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSpecies = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/species", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scientificName,
          commonName,
          family,
          habitat,
          conservationStatus: statusVal,
          distribution,
          imageUrl
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Species registration failed.");
      }

      setSuccessMsg(`Species "${commonName}" registered successfully in CMLRE catalog.`);
      setScientificName("");
      setCommonName("");
      setFamily("");
      setDistribution("");
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDataset = async (id: string) => {
    if (!confirm("Are you sure you want to purge this dataset?")) return;
    try {
      const response = await fetch(`/api/upload?id=${id}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Deletion failed.");
      fetchDatasets();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-glass-border pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide flex items-center">
            <ShieldAlert className="h-8 w-8 text-cyan-400 mr-2.5 animate-pulse" />
            CMLRE Administration Terminal
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Data Ingestion portal, manual taxon logs, database backups.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-ocean-medium/30 border border-glass-border rounded-lg p-0.5 text-xs mt-4 sm:mt-0">
          <button
            onClick={() => { setActiveTab("ingest"); setSuccessMsg(null); setErrorMsg(null); }}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === "ingest" ? "bg-cyan-600 text-white font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            Bulk Ingest
          </button>
          <button
            onClick={() => { setActiveTab("species"); setSuccessMsg(null); setErrorMsg(null); }}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === "species" ? "bg-cyan-600 text-white font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            Add Species
          </button>
          <button
            onClick={() => { setActiveTab("datasets"); setSuccessMsg(null); setErrorMsg(null); }}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === "datasets" ? "bg-cyan-600 text-white font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            Manage Datasets
          </button>
        </div>
      </div>

      {/* Operation Feedback */}
      {successMsg && (
        <div className="p-4 border border-emerald-800 bg-emerald-950/40 rounded-xl text-xs text-emerald-400 flex items-center space-x-2">
          <CheckCircle className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 border border-red-800 bg-red-950/40 rounded-xl text-xs text-red-400 flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tab Contents */}
      {activeTab === "ingest" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 glass-panel rounded-2xl p-5 space-y-4">
            <div className="border-b border-glass-border pb-3 flex justify-between items-center">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Bulk Telemetry Ingest Parser</h3>
              <button
                onClick={loadSampleData}
                className="text-[10px] text-cyan-400 font-bold hover:underline"
              >
                Load Sample Payload
              </button>
            </div>

            <form onSubmit={handleIngestSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Dataset Name</label>
                  <input
                    type="text"
                    value={ingestTitle}
                    onChange={(e) => setIngestTitle(e.target.value)}
                    placeholder="e.g. Cochin Port Haul logs"
                    className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none"
                    required
                  />
                </div>
                {/* Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Ingestion Type</label>
                  <select
                    value={dataType}
                    onChange={(e) => setDataType(e.target.value as any)}
                    className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none"
                  >
                    <option value="ocean">Oceanography (CTD Telemetry)</option>
                    <option value="species">Taxon Registry (Species)</option>
                    <option value="fisheries">Fisheries Catches (Abundance)</option>
                  </select>
                </div>
                {/* Format */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Payload Format</label>
                  <select
                    value={payloadFormat}
                    onChange={(e) => setPayloadFormat(e.target.value as any)}
                    className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none"
                  >
                    <option value="json">JSON Array</option>
                    <option value="csv">CSV (Comma-separated)</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Brief Description</label>
                <input
                  type="text"
                  value={ingestDesc}
                  onChange={(e) => setIngestDesc(e.target.value)}
                  placeholder="Vessel parameters, dates, cruise logs description..."
                  className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none"
                />
              </div>

              {/* Ingest text */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  {payloadFormat === "json" ? "JSON Payload Array" : "CSV Raw Records (First line headers)"}
                </label>
                <textarea
                  value={rawContent}
                  onChange={(e) => setRawContent(e.target.value)}
                  placeholder={
                    payloadFormat === "json" 
                      ? "Paste JSON record array here..." 
                      : "Paste CSV raw lines (e.g., location,temperature,salinity...)"
                  }
                  rows={8}
                  className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-3 focus:outline-none font-mono text-[11px] leading-relaxed resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !ingestTitle || !rawContent}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2.5 rounded-lg text-xs transition-colors shadow-md disabled:opacity-40"
              >
                {loading ? "Processing transaction..." : "Commit transaction"}
              </button>
            </form>
          </div>

          {/* Quick Guide */}
          <div className="lg:col-span-1 glass-panel rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider pb-3 border-b border-glass-border flex items-center">
              <Upload className="mr-1.5 h-4 w-4 text-cyan-400" />
              Ingestion standards
            </h3>
            <div className="text-xs text-slate-300 space-y-3 leading-relaxed">
              <p>Verify that your JSON file structure matches one of these parameters before uploading:</p>
              <div className="space-y-1 bg-[#010915] border border-glass-border p-2.5 rounded-lg font-mono text-[10px]">
                <p className="font-bold text-cyan-400">Oceanographic keys:</p>
                <p>location (string), temperature (float), salinity (float), oxygen (float), chlorophyll (float), currentSpeed (float)</p>
              </div>
              <div className="space-y-1 bg-[#010915] border border-glass-border p-2.5 rounded-lg font-mono text-[10px]">
                <p className="font-bold text-teal-400">Fisheries keys:</p>
                <p>speciesName (scientific/common name string), region (string), abundance (int)</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "species" && (
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-glass-border pb-3 mb-6 flex items-center">
            <Plus className="mr-1.5 h-4.5 w-4.5 text-cyan-400" />
            Manual Taxon Registry
          </h3>

          <form onSubmit={handleCreateSpecies} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Scientific Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Scientific Name</label>
                <input
                  type="text"
                  value={scientificName}
                  onChange={(e) => setScientificName(e.target.value)}
                  placeholder="e.g. Thunnus albacares"
                  className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none italic"
                  required
                />
              </div>

              {/* Common Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Common Name</label>
                <input
                  type="text"
                  value={commonName}
                  onChange={(e) => setCommonName(e.target.value)}
                  placeholder="e.g. Yellowfin Tuna"
                  className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none"
                  required
                />
              </div>

              {/* Family */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Family</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={family}
                    onChange={(e) => setFamily(e.target.value)}
                    placeholder="e.g. Scombridae"
                    className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg pl-9 pr-3 py-2.5 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Habitat */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Habitat</label>
                <div className="relative">
                  <Waves className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={habitat}
                    onChange={(e) => setHabitat(e.target.value)}
                    placeholder="e.g. Pelagic"
                    className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg pl-9 pr-3 py-2.5 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">IUCN Status</label>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value)}
                  className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none"
                >
                  <option value="Least Concern">Least Concern</option>
                  <option value="Near Threatened">Near Threatened</option>
                  <option value="Vulnerable">Vulnerable</option>
                  <option value="Endangered">Endangered</option>
                  <option value="Critically Endangered">Critically Endangered</option>
                </select>
              </div>

              {/* Distribution */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Distribution</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={distribution}
                    onChange={(e) => setDistribution(e.target.value)}
                    placeholder="e.g. Indo-Pacific, Arabian Sea"
                    className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg pl-9 pr-3 py-2.5 focus:outline-none"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Image URL */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Species Illustration Image URL</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2.5 rounded-lg text-xs transition-colors shadow-md disabled:opacity-40"
            >
              {loading ? "Registering Species..." : "Register Species"}
            </button>
          </form>
        </div>
      )}

      {activeTab === "datasets" && (
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex justify-between items-center border-b border-glass-border pb-3 mb-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Ingested Datasets</h3>
            <button
              onClick={fetchDatasets}
              className="text-[10px] text-slate-400 hover:text-white flex items-center space-x-1"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-glass-border text-slate-400 font-bold uppercase bg-ocean-medium/20">
                  <th className="px-4 py-3">Dataset Name</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Format</th>
                  <th className="px-4 py-3">Uploaded By</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3 text-right">Purge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-glass-border text-slate-300">
                {datasets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-slate-500">No bulk datasets recorded.</td>
                  </tr>
                ) : (
                  datasets.map((d) => (
                    <tr key={d.id} className="hover:bg-ocean-medium/10 transition-colors font-mono">
                      <td className="px-4 py-3 font-sans font-bold text-white">{d.title}</td>
                      <td className="px-4 py-3 font-sans max-w-[200px] truncate text-slate-400">{d.description}</td>
                      <td className="px-4 py-3 text-cyan-400 uppercase">{d.type}</td>
                      <td className="px-4 py-3 font-sans">{d.uploadedBy}</td>
                      <td className="px-4 py-3 text-[10px] text-slate-500">{new Date(d.createdAt).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleDeleteDataset(d.id)}
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
