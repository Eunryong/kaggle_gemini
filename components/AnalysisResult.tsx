import React, { useState } from 'react';
import { AnalysisResult, ReasoningNode, PathType } from '../types';
import ReasoningTree from './ReasoningTree';
import { AlertTriangle, CheckCircle2, ChevronRight, Lightbulb, Play } from 'lucide-react';
import SolutionModal from './SolutionModal';

interface AnalysisResultProps {
  result: AnalysisResult | null;
}

const AnalysisResultPanel: React.FC<AnalysisResultProps> = ({ result }) => {
  const [selectedNode, setSelectedNode] = useState<ReasoningNode | null>(null);

  if (!result) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-4">
          <Lightbulb className="w-8 h-8 opacity-20" />
        </div>
        <p className="text-lg font-medium mb-1">Ready to Analyze</p>
        <p className="text-sm opacity-60 max-w-xs text-center">Upload a math solution or describe a problem to see the multimodal reasoning tree.</p>
      </div>
    );
  }

  // Filter for storyboard (Genius path only for simplicity in storyboard)
  const geniusSteps = result.nodes.filter(n => n.type === PathType.GENIUS || n.type === PathType.ROOT);

  return (
    <div className="h-full overflow-y-auto p-8 space-y-8">
      
      {/* 1. Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-white mb-1">Analysis Summary</h2>
              <p className="text-sm text-slate-400">{result.summary.problemStatement}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${result.summary.score > 80 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
              Score: {result.summary.score}/100
            </div>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/50 p-4 rounded-xl border border-slate-700/30">
            {result.summary.feedback}
          </p>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 flex flex-col justify-center items-center text-center">
            <div className="w-12 h-12 bg-rose-500/20 rounded-full flex items-center justify-center mb-3">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
            </div>
            <h3 className="text-sm font-semibold text-white">Main Issue</h3>
            <p className="text-xs text-slate-400 mt-1">{result.summary.mainIssue}</p>
        </div>
      </div>

      {/* 2. Reasoning Tree Visualization */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
            Reasoning Tree
          </h2>
          <span className="text-xs text-slate-500">Interactive Visualization</span>
        </div>
        <ReasoningTree data={result} onNodeClick={setSelectedNode} />
      </div>

      {/* 3. Storyboard / Genius Steps */}
      <div>
         <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            Genius Path Storyboard
         </h2>
         <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {geniusSteps.map((step, idx) => (
              <div key={step.id} className="min-w-[200px] p-4 bg-slate-800/60 border border-slate-700 rounded-xl relative group hover:border-emerald-500/50 transition-all cursor-pointer" onClick={() => setSelectedNode(step)}>
                <div className="absolute top-3 right-3 text-slate-600 font-mono text-xs opacity-50">#{idx + 1}</div>
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
                <h4 className="text-sm font-medium text-slate-200 mb-1">{step.label}</h4>
                <p className="text-xs text-slate-400 line-clamp-2">{step.description}</p>
                {step.formula && (
                   <div className="mt-2 text-xs font-mono text-emerald-400 bg-slate-950 p-1.5 rounded border border-slate-800">
                     {step.formula}
                   </div>
                )}
              </div>
            ))}
            <div className="min-w-[60px] flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </div>
            </div>
         </div>
      </div>

      {/* Detail Modal */}
      {selectedNode && (
        <SolutionModal node={selectedNode} onClose={() => setSelectedNode(null)} />
      )}
    </div>
  );
};

export default AnalysisResultPanel;