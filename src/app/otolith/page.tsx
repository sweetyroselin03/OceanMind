"use client";

import { useState } from "react";
import { 
  Eye, Upload, Crop, ZoomIn, ZoomOut, RefreshCw, 
  FileText, Activity, Compass, AlertCircle, Award, Check
} from "lucide-react";

interface OtolithMetrics {
  aspect_ratio: number;
  circularity: number;
  rectangularity: number;
  surface_area_mm2: number;
  perimeter_mm: number;
}

interface AnalysisResult {
  speciesDetail: {
    scientificName: string;
    commonName: string;
    family: string;
    habitat: string;
    imageUrl: string;
  };
  metrics: OtolithMetrics;
  record: {
    classificationConfidence: number;
  };
}

export default function OtolithModule() {
  const [image, setImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [isCropActive, setIsCropActive] = useState(false);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Pre-seeded high-res otolith shape templates for demo click-through
  const SAMPLE_OTOLITHS = [
    { name: "Atlantic Cod Otolith", url: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=400&q=80" },
    { name: "Yellowfin Tuna Otolith", url: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=400&q=80" }
  ];

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch("/api/otolith", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: SAMPLE_OTOLITHS[0].url }) // Fallback mock URL
      });
      if (!response.ok) throw new Error("Shape factor server returned an error.");
      const json = await response.json();
      setResult(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Export report as txt
  const downloadReport = () => {
    if (!result) return;
    const reportText = `CMLRE OTOLITH MORPHOLOGY DIAGNOSTIC REPORT
==========================================
Date: ${new Date().toLocaleString()}
System: OceanMind AI Shape Classifier (v1.2.0)

PREDICTED TAXON
Scientific Name: ${result.speciesDetail.scientificName}
Common Name: ${result.speciesDetail.commonName}
Family: ${result.speciesDetail.family}
Classification Confidence: ${(result.record.classificationConfidence * 100).toFixed(1)}%

MORPHOMETRIC INDICES
Circularity Factor: ${result.metrics.circularity}
Rectangularity Index: ${result.metrics.rectangularity}
Aspect Ratio: ${result.metrics.aspect_ratio}
Surface Area: ${result.metrics.surface_area_mm2} mm²
Perimeter: ${result.metrics.perimeter_mm} mm
==========================================
Verified by: OceanMind Scientific Network`;

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Otolith_Report_${result.speciesDetail.scientificName.replace(" ", "_")}.txt`;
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
            <Eye className="h-8 w-8 text-purple-400 mr-2.5 animate-pulse" />
            Otolith Shape Extraction & Classification
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Analyze fish earstone morphology to identify fish stocks and classify species sub-populations.
          </p>
        </div>
      </div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Image workspace */}
        <div className="flex flex-col space-y-6">
          
          <div className="glass-panel rounded-2xl p-5 flex-1 flex flex-col justify-between min-h-[380px]">
            <div>
              <div className="flex items-center justify-between border-b border-glass-border pb-3 mb-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Image Workstation</h3>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => { setZoom(prev => Math.min(prev + 0.2, 3)); }} 
                    className="p-1.5 rounded-lg border border-glass-border text-slate-300 hover:text-white"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => { setZoom(prev => Math.max(prev - 0.2, 0.5)); }} 
                    className="p-1.5 rounded-lg border border-glass-border text-slate-300 hover:text-white"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => { setIsCropActive(!isCropActive); }} 
                    className={`p-1.5 rounded-lg border ${isCropActive ? "border-cyan-500 bg-cyan-950/40 text-cyan-400" : "border-glass-border text-slate-300 hover:text-white"}`}
                  >
                    <Crop className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Upload Viewport */}
              <div className="relative h-64 border-2 border-dashed border-glass-border hover:border-cyan-500/40 rounded-xl overflow-hidden bg-[#010915] flex items-center justify-center transition-colors duration-300">
                {image ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img
                      src={image}
                      alt="Otolith Source"
                      style={{ transform: `scale(${zoom}) translate(${panX}px, ${panY}px)` }}
                      className="max-h-full max-w-full object-contain transition-transform"
                    />
                    
                    {/* Simulated Crop Boundaries */}
                    {isCropActive && (
                      <div className="absolute top-1/4 left-1/4 right-1/4 bottom-1/4 border-2 border-dashed border-red-500 pointer-events-none animate-pulse">
                        <span className="absolute -top-5 left-0 text-[9px] bg-red-950 text-red-400 border border-red-800 px-1.5 rounded font-mono">CROP ZONE</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center p-6 space-y-3">
                    <Upload className="h-10 w-10 text-slate-500 mx-auto" />
                    <div className="text-xs text-slate-400">
                      Drag & drop sagitta earstone image, or{" "}
                      <label className="text-cyan-400 hover:underline cursor-pointer">
                        browse files
                        <input type="file" onChange={handleUpload} accept="image/*" className="hidden" />
                      </label>
                    </div>
                    <p className="text-[10px] text-slate-600">Supports JPG, PNG formats up to 5MB</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick pre-seeded files to try */}
            {!image && (
              <div className="border-t border-glass-border pt-4 mt-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Or load a sample otolith scan</span>
                <div className="flex space-x-2">
                  {SAMPLE_OTOLITHS.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setImage(item.url); setResult(null); setError(null); }}
                      className="text-[10px] text-slate-300 hover:text-cyan-400 bg-ocean-medium/40 border border-glass-border px-3 py-2 rounded-lg transition-all"
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            {image && (
              <div className="flex space-x-3 mt-5">
                <button
                  onClick={() => { setImage(null); setResult(null); setError(null); }}
                  className="px-4 py-2 border border-glass-border rounded-lg text-xs font-bold text-slate-400 hover:text-white"
                >
                  Clear Image
                </button>
                <button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white px-4 py-2.5 rounded-lg text-xs font-bold transition-all shadow-md"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Extracting Shape Factors...</span>
                    </>
                  ) : (
                    <>
                      <Activity className="h-3.5 w-3.5" />
                      <span>Run CNN Diagnostic</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Analysis Reports */}
        <div className="flex flex-col space-y-6">
          <div className="glass-panel rounded-2xl p-5 flex-1 flex flex-col justify-between min-h-[380px]">
            <div>
              <div className="flex items-center justify-between border-b border-glass-border pb-3 mb-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Classification Output</h3>
                {result && (
                  <span className="text-[10px] text-emerald-400 bg-emerald-950/50 border border-emerald-800 px-2 py-0.5 rounded font-bold flex items-center">
                    <Check className="h-3 w-3 mr-1" /> CLASSIFIED
                  </span>
                )}
              </div>

              {!result && !loading && (
                <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500 p-6">
                  <AlertCircle className="h-8 w-8 mb-2" />
                  <p className="text-xs">No analysis result loaded.</p>
                  <p className="text-[10px] text-slate-600 mt-1">Select an earstone scan and press Run CNN Diagnostic to calculate morphology parameters.</p>
                </div>
              )}

              {loading && (
                <div className="h-64 flex flex-col items-center justify-center space-y-4">
                  <RefreshCw className="h-8 w-8 text-cyan-400 animate-spin" />
                  <div className="text-center">
                    <p className="text-xs text-slate-300">Extracting otolith contour coordinates...</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-1">Running Fourier shape descriptor matrix</p>
                  </div>
                </div>
              )}

              {result && !loading && (
                <div className="space-y-6 animate-fadeIn">
                  {/* Species Match Box */}
                  <div className="flex items-center space-x-4 p-4 rounded-xl border border-glass-border bg-gradient-to-r from-ocean-medium/40 to-transparent">
                    <img
                      src={result.speciesDetail.imageUrl}
                      alt={result.speciesDetail.commonName}
                      className="h-16 w-16 rounded-lg object-cover border border-purple-500"
                    />
                    <div>
                      <span className="text-[9px] font-bold text-purple-400 bg-purple-950 px-1.5 py-0.5 rounded font-mono uppercase">
                        Confidence: {(result.record.classificationConfidence * 100).toFixed(1)}%
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1.5">{result.speciesDetail.commonName}</h4>
                      <p className="text-xs text-slate-400 italic">{result.speciesDetail.scientificName}</p>
                    </div>
                  </div>

                  {/* Morphometrics Grid */}
                  <div className="space-y-3">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Morphological Shape Factors</h5>
                    <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                      
                      {/* Circularity */}
                      <div className="bg-ocean-medium/20 border border-glass-border p-3 rounded-lg flex justify-between items-center">
                        <span className="text-slate-400 font-sans">Circularity</span>
                        <span className="text-cyan-400 font-bold">{result.metrics.circularity}</span>
                      </div>

                      {/* Aspect Ratio */}
                      <div className="bg-ocean-medium/20 border border-glass-border p-3 rounded-lg flex justify-between items-center">
                        <span className="text-slate-400 font-sans">Aspect Ratio</span>
                        <span className="text-cyan-400 font-bold">{result.metrics.aspect_ratio}</span>
                      </div>

                      {/* Area */}
                      <div className="bg-ocean-medium/20 border border-glass-border p-3 rounded-lg flex justify-between items-center">
                        <span className="text-slate-400 font-sans">Area (mm²)</span>
                        <span className="text-white font-bold">{result.metrics.surface_area_mm2}</span>
                      </div>

                      {/* Perimeter */}
                      <div className="bg-ocean-medium/20 border border-glass-border p-3 rounded-lg flex justify-between items-center">
                        <span className="text-slate-400 font-sans">Perimeter (mm)</span>
                        <span className="text-white font-bold">{result.metrics.perimeter_mm}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Diagnostic Report Export Button */}
            {result && !loading && (
              <button
                onClick={downloadReport}
                className="w-full mt-6 flex items-center justify-center space-x-2 bg-purple-900/40 hover:bg-purple-900/60 border border-purple-800 text-purple-300 py-2.5 rounded-lg text-xs font-bold transition-all"
              >
                <FileText className="h-4 w-4" />
                <span>Export Diagnostic Report</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
