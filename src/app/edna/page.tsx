"use client";

import { useState, useEffect } from "react";
import { 
  Dna, Upload, Play, RefreshCw, BarChart2, 
  HelpCircle, Compass, ShieldCheck, AlertCircle
} from "lucide-react";

interface EDNARecord {
  id: string;
  speciesName: string;
  sequence: string;
  similarityScore: number;
  detectedAt: string;
}

interface AlignmentResult {
  record: EDNARecord;
  speciesDetail: {
    scientificName: string;
    commonName: string;
    family: string;
    habitat: string;
    imageUrl: string;
    distribution: string;
  };
}

export default function EDNAModule() {
  const [sequence, setSequence] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AlignmentResult | null>(null);
  const [history, setHistory] = useState<EDNARecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Predefined fasta templates for demo ease-of-use
  const FASTA_TEMPLATES = [
    {
      name: "Thunnus albacares (Yellowfin Tuna) - COI Gene",
      seq: "ATGTTCATCGACCGTCCAACCCTACGAGCAGTATTCTTCACAGCATTGGCTGCAGCT"
    },
    {
      name: "Carcharodon carcharias (Great White Shark) - COI Gene",
      seq: "ATGCGCTCGACCGTCCTACCCGAAGCAGCTGTCTTCACAGCACTGGCCGGGGCT"
    },
    {
      name: "Balaenoptera musculus (Blue Whale) - COI Gene",
      seq: "ATGGCCATCGAACGCCCAACACTAAGAGCCGTGCTTTTCACAGTACTTGCTGCAGCT"
    }
  ];

  const fetchHistory = async () => {
    try {
      const response = await fetch("/api/edna");
      if (!response.ok) throw new Error("Failed to load eDNA log history");
      const json = await response.json();
      setHistory(json);
    } catch (err: any) {
      console.error(err.message);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleAlignment = async () => {
    if (!sequence.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/edna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sequence })
      });
      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Alignment server failed.");
      }
      const json = await response.json();
      setResult(json);
      fetchHistory(); // refresh bottom table logs
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Alignment Visualizer text helper
  const renderAlignmentVisualizer = () => {
    if (!result) return null;
    const query = sequence.replace(/[\s\r\n]+/g, "").toUpperCase();
    
    // Choose the reference sequence to display side-by-side based on match
    const templateMatch = FASTA_TEMPLATES.find(t => t.name.includes(result.speciesDetail.commonName))
      || FASTA_TEMPLATES[0];
      
    const ref = templateMatch.seq;
    const len = Math.min(query.length, ref.length);
    
    const querySlice = query.substring(0, len);
    const refSlice = ref.substring(0, len);
    
    let matchLine = "";
    for (let i = 0; i < len; i++) {
      matchLine += querySlice[i] === refSlice[i] ? "|" : ".";
    }

    return (
      <div className="bg-[#010915] border border-glass-border p-4 rounded-xl font-mono text-[11px] leading-relaxed space-y-1.5 overflow-x-auto text-slate-300">
        <p className="flex"><span className="w-16 shrink-0 text-cyan-400 font-bold">Query:</span> {querySlice}</p>
        <p className="flex"><span className="w-16 shrink-0 text-slate-500 font-bold">Match:</span> <span className="text-emerald-400">{matchLine}</span></p>
        <p className="flex"><span className="w-16 shrink-0 text-teal-400 font-bold">Ref:</span> {refSlice}</p>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-glass-border pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide flex items-center">
            <Dna className="h-8 w-8 text-indigo-400 mr-2.5 animate-pulse" />
            Molecular eDNA Sequence Matcher
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Map filtered seawater DNA sequences to standard reference genomes of marine species.
          </p>
        </div>
      </div>

      {/* Input workspace & analysis outcome */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Input sequencer) */}
        <div className="lg:col-span-2 flex flex-col space-y-6">
          <div className="glass-panel rounded-2xl p-5 flex-1 flex flex-col justify-between min-h-[350px]">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-glass-border pb-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Sequencer Workbench</h3>
                <span className="text-[10px] text-indigo-400 font-mono">FASTA Format / Raw Bases</span>
              </div>

              {/* Text Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Enter DNA Sequence (A, T, C, G)</label>
                <textarea
                  value={sequence}
                  onChange={(e) => setSequence(e.target.value.replace(/[^ATCGatcg\s\n\r]/g, ""))}
                  placeholder="Paste sequence (e.g. ATGTTCATCGACCGTCCAACCCT...)"
                  rows={6}
                  className="w-full bg-[#010915] border border-glass-border focus:border-indigo-500 text-xs text-white rounded-lg p-3 focus:outline-none font-mono tracking-wider resize-none"
                />
              </div>

              {/* Quick load templates */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Reference Templates</span>
                <div className="flex flex-col space-y-1.5">
                  {FASTA_TEMPLATES.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setSequence(item.seq); setResult(null); setError(null); }}
                      className="text-[10px] text-left text-slate-300 hover:text-indigo-400 bg-ocean-medium/40 border border-glass-border hover:border-indigo-900 px-3 py-2 rounded-lg transition-all"
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Run Actions */}
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => { setSequence(""); setResult(null); setError(null); }}
                className="px-4 py-2 border border-glass-border rounded-lg text-xs font-bold text-slate-400 hover:text-white"
              >
                Reset
              </button>
              <button
                onClick={handleAlignment}
                disabled={loading || !sequence.trim()}
                className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white px-4 py-2.5 rounded-lg text-xs font-bold transition-all shadow-md disabled:opacity-40"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>Analyzing Sequence Bases...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Run Alignment Classifier</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column (Sequence alignment results) */}
        <div className="lg:col-span-1 flex flex-col space-y-6">
          <div className="glass-panel rounded-2xl p-5 flex-1 flex flex-col justify-between min-h-[350px]">
            <div>
              <div className="flex items-center justify-between border-b border-glass-border pb-3 mb-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Alignment Analytics</h3>
                {result && (
                  <span className="text-[10px] text-emerald-400 bg-emerald-950/50 border border-emerald-800 px-2 py-0.5 rounded font-bold flex items-center">
                    <ShieldCheck className="h-3.5 w-3.5 mr-1" /> ALIGNED
                  </span>
                )}
              </div>

              {error && (
                <div className="p-3 border border-red-800 bg-red-950/40 rounded-lg text-xs text-red-400 flex items-start space-x-1.5">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {!result && !loading && !error && (
                <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500 p-6">
                  <Dna className="h-8 w-8 text-slate-600 mb-2" />
                  <p className="text-xs">Waiting for molecular sequence...</p>
                  <p className="text-[10px] text-slate-600 mt-1">Paste a raw FASTA sequence or select a template on the left and run alignment.</p>
                </div>
              )}

              {loading && (
                <div className="h-64 flex flex-col items-center justify-center space-y-4">
                  <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                  <div className="text-center">
                    <p className="text-xs text-slate-300">Searching mitochondrial COI genome files...</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-1">Calculating Smith-Waterman matrix</p>
                  </div>
                </div>
              )}

              {result && !loading && (
                <div className="space-y-5 animate-fadeIn">
                  {/* Taxonomy info box */}
                  <div className="flex items-center space-x-4 p-4 rounded-xl border border-glass-border bg-gradient-to-r from-ocean-medium/40 to-transparent">
                    <img
                      src={result.speciesDetail.imageUrl}
                      alt={result.speciesDetail.commonName}
                      className="h-16 w-16 rounded-lg object-cover border border-indigo-500"
                    />
                    <div>
                      <span className="text-[9px] font-bold text-indigo-400 bg-indigo-950 px-1.5 py-0.5 rounded font-mono uppercase">
                        Confidence: {result.record.similarityScore}%
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1.5">{result.speciesDetail.commonName}</h4>
                      <p className="text-xs text-slate-400 italic">{result.speciesDetail.scientificName}</p>
                    </div>
                  </div>

                  {/* Alignment Visualizer panel */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Base-pair Mapping</span>
                    {renderAlignmentVisualizer()}
                  </div>

                  {/* Classification details */}
                  <div className="grid grid-cols-2 gap-3 text-[11px] font-sans">
                    <div className="bg-ocean-medium/20 border border-glass-border p-2.5 rounded-lg">
                      <span className="text-slate-500 font-bold block">Family Class</span>
                      <span className="text-white mt-0.5 block">{result.speciesDetail.family}</span>
                    </div>
                    <div className="bg-ocean-medium/20 border border-glass-border p-2.5 rounded-lg">
                      <span className="text-slate-500 font-bold block">Habitat Zone</span>
                      <span className="text-white mt-0.5 block">{result.speciesDetail.habitat}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* History table */}
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
          Molecular Ingestion Logs
        </h3>
        <div className="overflow-x-auto max-h-[250px]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-glass-border text-slate-400 font-bold uppercase bg-ocean-medium/20">
                <th className="px-4 py-3">Aligned Species Profile</th>
                <th className="px-4 py-3">Sequence Fragment</th>
                <th className="px-4 py-3">Similarity Alignment Index</th>
                <th className="px-4 py-3">Processed Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glass-border font-mono text-slate-300">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-slate-500">No telemetry logs found.</td>
                </tr>
              ) : (
                history.map((h) => (
                  <tr key={h.id} className="hover:bg-ocean-medium/20 transition-colors">
                    <td className="px-4 py-3 text-white font-sans font-medium">{h.speciesName}</td>
                    <td className="px-4 py-3 text-slate-500 max-w-[200px] truncate">{h.sequence}</td>
                    <td className="px-4 py-3 text-indigo-400 font-bold font-mono">{h.similarityScore}%</td>
                    <td className="px-4 py-3 text-slate-500 text-[10px]">{new Date(h.detectedAt).toLocaleString()}</td>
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
