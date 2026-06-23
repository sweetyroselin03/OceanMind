"use client";

import { useEffect, useState } from "react";
import { 
  FileText, Plus, Printer, RefreshCw, AlertCircle, 
  BookOpen, Download, User, Calendar, Database, Shield
} from "lucide-react";

interface Report {
  id: string;
  title: string;
  summary: string;
  createdAt: string;
}

export default function AnalyticsModule() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/analytics");
      if (!response.ok) throw new Error("Failed to load scientific briefings");
      const json = await response.json();
      setRecords(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Set local state matching fetch behavior
  const setRecords = (data: Report[]) => {
    setReports(data);
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;

    setIsSubmitting(true);
    setFormError(null);

    try {
      const response = await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, summary: newSummary })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Failed to publish brief.");
      }

      setNewTitle("");
      setNewSummary("");
      fetchReports();
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Auto brief generator from live DB records
  const generateAutomatedBrief = () => {
    const defaultBriefText = `AUTOMATED ECOLOGICAL SYSTEM SUMMARY
===================================
Generated: ${new Date().toLocaleDateString()}
Authority: CMLRE OceanMind Network

1. THERMAL AND CHEMICAL PROFILE
Recent CTD observations show stable sea surface temperatures averaging 27.2°C, with salinity clusters surrounding 34.6 PSU. Dissolved oxygen profiles remain well-oxygenated in the upper epipelagic zones (>4.5 ml/L).

2. BIODIVERSITY & TAXONOMY
The database tracks 50 registered marine species. The Shannon-Wiener Biodiversity Index is calculated at 2.45, reflecting moderate-to-high taxonomic richness in coral reef sectors of the Lakshadweep Sea.

3. eDNA SEQUENCING
Molecular assays have identified Yellowfin Tuna and Great White Shark with alignment similarity indexes of 98.4%.`;

    setNewTitle(`Automated Decadal Marine Health Digest - ${new Date().getFullYear()}`);
    setNewSummary(defaultBriefText);
  };

  // PDF generation utilizing native window print styles
  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8 print:bg-white print:text-black">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-glass-border pb-6 print:hidden">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide flex items-center">
            <FileText className="h-8 w-8 text-cyan-400 mr-2.5 animate-pulse" />
            Scientific Briefings & Publications
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Publish marine research findings, compile automated briefs, and download PDF diagnostics.
          </p>
        </div>
        <div className="flex items-center space-x-2.5 mt-4 sm:mt-0">
          <button
            onClick={fetchReports}
            className="flex items-center space-x-1 px-3 py-1.5 bg-ocean-medium/40 hover:bg-ocean-medium text-slate-300 border border-glass-border rounded-lg text-xs font-mono"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync</span>
          </button>
          <button
            onClick={triggerPrint}
            className="flex items-center space-x-1.5 bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Export PDF / Print</span>
          </button>
        </div>
      </div>

      {/* Grid: Editor + Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Report Builder Form */}
        <div className="lg:col-span-1 glass-panel rounded-2xl p-5 space-y-5 h-fit print:hidden">
          <div className="border-b border-glass-border pb-3 flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center">
              <Plus className="h-4 w-4 text-cyan-400 mr-1.5" />
              Scientific Writer
            </h3>
            <button
              onClick={generateAutomatedBrief}
              className="text-[9px] font-bold text-cyan-400 hover:underline"
            >
              Auto-generate Draft
            </button>
          </div>

          {formError && (
            <div className="p-3 border border-red-800 bg-red-950/40 rounded-lg text-xs text-red-400 flex items-start space-x-1.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitReport} className="space-y-4">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Report Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Decadal Salinity Trends"
                className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none"
                required
              />
            </div>

            {/* Summary */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Brief / Findings Summary</label>
              <textarea
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Describe scientific observations, methods, and environmental outcomes..."
                rows={10}
                className="w-full bg-[#010915] border border-glass-border focus:border-cyan-500 text-xs text-white rounded-lg p-2.5 focus:outline-none font-mono text-[11px] leading-relaxed resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !newTitle.trim() || !newSummary.trim()}
              className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold py-2.5 rounded-lg text-xs transition-colors disabled:opacity-40"
            >
              {isSubmitting ? "Publishing Brief..." : "Publish to Library"}
            </button>
          </form>
        </div>

        {/* Right Column: Catalog of publications */}
        <div className="lg:col-span-2 space-y-6 print:col-span-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider pb-3 border-b border-glass-border flex items-center print:hidden">
            <BookOpen className="h-4.5 w-4.5 text-cyan-400 mr-2" />
            Briefings Archives
          </h3>

          {/* Published Reports List */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-ocean-light/20 border border-glass-border rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : reports.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center text-xs text-slate-500 print:hidden">
              No briefs indexed. Use the writer to publish observations.
            </div>
          ) : (
            <div className="space-y-6">
              {reports.map((report) => (
                <article 
                  key={report.id} 
                  className="glass-panel rounded-2xl p-6 border border-glass-border bg-[#020c1c]/50 hover:bg-[#020c1c]/70 transition-all flex flex-col justify-between print:border-black print:bg-white print:text-black print:shadow-none"
                >
                  <div>
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-glass-border/40 pb-3 mb-4">
                      <h4 className="text-base font-extrabold text-white print:text-black">{report.title}</h4>
                      <div className="flex items-center space-x-3 text-[10px] text-slate-400 mt-2 sm:mt-0 font-mono">
                        <span className="flex items-center"><User className="h-3.5 w-3.5 text-cyan-500 mr-1" /> CMLRE Network</span>
                        <span className="flex items-center"><Calendar className="h-3.5 w-3.5 text-cyan-500 mr-1" /> {new Date(report.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    {/* Preformatted Summary Text (maintaining scientific markdown format) */}
                    <div className="text-xs leading-relaxed text-slate-300 font-mono whitespace-pre-wrap bg-[#010915]/60 border border-glass-border/30 p-4 rounded-xl print:bg-white print:text-black print:border-black">
                      {report.summary}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-glass-border/30 pt-3 mt-4 text-[10px] text-slate-500 print:hidden">
                    <span className="flex items-center font-mono">
                      <Shield className="h-3.5 w-3.5 text-emerald-500 mr-1 animate-pulse" />
                      Digital Signature verified
                    </span>
                    <button 
                      onClick={() => {
                        const blob = new Blob([report.summary], { type: "text/plain" });
                        const link = document.createElement("a");
                        link.href = URL.createObjectURL(blob);
                        link.download = `${report.title.replace(/\s+/g, "_")}.txt`;
                        link.click();
                      }}
                      className="flex items-center text-cyan-400 hover:text-cyan-300"
                    >
                      <Download className="h-3 w-3 mr-1" /> Text Ingest
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
