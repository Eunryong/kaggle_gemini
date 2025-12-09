import React, { ChangeEvent, useState } from 'react';
import { Upload, X, FileText, BrainCircuit } from 'lucide-react';
import { UploadState } from '../types';

interface InputSectionProps {
  uploadState: UploadState;
  setUploadState: React.Dispatch<React.SetStateAction<UploadState>>;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({ 
  uploadState, 
  setUploadState, 
  onAnalyze, 
  isAnalyzing 
}) => {

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setUploadState(prev => ({ ...prev, file, previewUrl: url }));
    }
  };

  const clearFile = () => {
    if (uploadState.previewUrl) URL.revokeObjectURL(uploadState.previewUrl);
    setUploadState(prev => ({ ...prev, file: null, previewUrl: null }));
  };

  return (
    <div className="h-full flex flex-col gap-6 p-6 bg-slate-800/40 border-r border-slate-700/50 overflow-y-auto">
      
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-indigo-500/20 rounded-lg">
          <BrainCircuit className="w-6 h-6 text-indigo-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">LumiSolve Genius</h1>
          <p className="text-xs text-indigo-300/70">Powered by Gemini 3 Pro</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Text Input */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Problem Description</label>
          <textarea
            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder-slate-600"
            rows={4}
            placeholder="e.g., Integrate x * cos(x) dx..."
            value={uploadState.text}
            onChange={(e) => setUploadState(prev => ({ ...prev, text: e.target.value }))}
          />
        </div>

        {/* File Input */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Upload Solution (Image/Video)</label>
          
          {!uploadState.file ? (
            <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-700 rounded-xl cursor-pointer hover:bg-slate-800/50 hover:border-indigo-500/50 transition-all group">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-10 h-10 text-slate-500 group-hover:text-indigo-400 mb-3 transition-colors" />
                <p className="mb-2 text-sm text-slate-400">
                  <span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-slate-500">SVG, PNG, JPG or MP4</p>
              </div>
              <input type="file" className="hidden" onChange={handleFileChange} accept="image/*,video/*" />
            </label>
          ) : (
            <div className="relative w-full h-48 rounded-xl overflow-hidden border border-slate-600 bg-slate-900 flex items-center justify-center">
              {uploadState.file.type.startsWith('image') ? (
                <img src={uploadState.previewUrl!} alt="Preview" className="h-full w-full object-contain opacity-80" />
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <FileText className="w-12 h-12 mb-2" />
                  <span className="text-sm">{uploadState.file.name}</span>
                </div>
              )}
              <button 
                onClick={clearFile}
                className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-500 text-white rounded-full transition-colors backdrop-blur-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-slate-700/50">
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing || (!uploadState.text && !uploadState.file)}
          className={`w-full py-3.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20
            ${isAnalyzing 
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:scale-[1.02] active:scale-[0.98]'
            }`}
        >
          {isAnalyzing ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
              Analyzing with Gemini...
            </>
          ) : (
            <>
              <BrainCircuit className="w-4 h-4" />
              Start Deep Analysis
            </>
          )}
        </button>
        <p className="text-center text-xs text-slate-500 mt-3">
          Gemini 3 Pro Multimodal Analysis
        </p>
      </div>
    </div>
  );
};

export default InputSection;