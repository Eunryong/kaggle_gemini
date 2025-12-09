import React, { useState } from 'react';
import InputSection from './components/InputSection';
import AnalysisResultPanel from './components/AnalysisResult';
import { UploadState, AnalysisResult } from './types';
import { analyzeSolution } from './services/geminiService';

function App() {
  const [uploadState, setUploadState] = useState<UploadState>({
    file: null,
    previewUrl: null,
    text: '',
  });

  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!uploadState.text && !uploadState.file) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setError(null);

    try {
      const result = await analyzeSolution(uploadState.text, uploadState.file);
      setAnalysisResult(result);
    } catch (err: any) {
      console.error("Analysis failed:", err);
      setError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 text-slate-100">
      
      {/* Left Panel: Input */}
      <div className="w-full md:w-[400px] lg:w-[450px] flex-shrink-0 h-full border-r border-slate-700/50">
        <InputSection 
          uploadState={uploadState} 
          setUploadState={setUploadState}
          onAnalyze={handleAnalyze}
          isAnalyzing={isAnalyzing}
        />
      </div>

      {/* Right Panel: Output */}
      <div className="flex-1 h-full relative overflow-hidden flex flex-col">
        {/* Abstract Background Decoration */}
        <div className="absolute top-0 right-0 p-20 pointer-events-none opacity-20 z-0">
          <div className="w-96 h-96 bg-indigo-600 rounded-full blur-[100px]"></div>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 bg-rose-500/90 text-white px-6 py-3 rounded-full shadow-lg backdrop-blur-md animate-fade-in flex items-center gap-2">
            <span className="font-bold">Error:</span>
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-2 hover:bg-white/20 rounded-full p-0.5">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
        )}

        <div className="relative z-10 h-full">
           <AnalysisResultPanel result={analysisResult} />
        </div>
      </div>

    </div>
  );
}

export default App;