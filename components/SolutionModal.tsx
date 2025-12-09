import React from 'react';
import { X, CheckCircle2, XCircle, Milestone } from 'lucide-react';
import { ReasoningNode, PathType } from '../types';

interface SolutionModalProps {
  node: ReasoningNode;
  onClose: () => void;
}

const SolutionModal: React.FC<SolutionModalProps> = ({ node, onClose }) => {
  const getIcon = () => {
    switch (node.type) {
      case PathType.GENIUS: return <CheckCircle2 className="w-6 h-6 text-emerald-400" />;
      case PathType.STUDENT: return <XCircle className="w-6 h-6 text-rose-400" />;
      default: return <Milestone className="w-6 h-6 text-slate-400" />;
    }
  };

  const getColors = () => {
    switch (node.type) {
      case PathType.GENIUS: return 'border-emerald-500/30 bg-emerald-950/10';
      case PathType.STUDENT: return 'border-rose-500/30 bg-rose-950/10';
      default: return 'border-slate-600 bg-slate-800';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
        
        {/* Header */}
        <div className={`p-5 border-b flex items-center justify-between ${getColors()} border-b-slate-800`}>
          <div className="flex items-center gap-3">
            {getIcon()}
            <div>
               <h3 className="text-lg font-bold text-white">{node.label}</h3>
               <p className="text-xs font-mono uppercase tracking-wider text-slate-400">{node.type} STEP</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Explanation</label>
            <p className="text-slate-300 mt-1 leading-relaxed">{node.description}</p>
          </div>

          {node.formula && (
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Mathematical Context</label>
              <div className="mt-2 p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-sm text-center text-indigo-300 shadow-inner">
                {node.formula}
              </div>
            </div>
          )}

          {node.score !== undefined && (
            <div className="pt-2">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Efficiency Score</span>
                <span className="text-white font-mono">{node.score}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${node.type === PathType.GENIUS ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                  style={{ width: `${node.score}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900/50 border-t border-slate-800 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm rounded-lg transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SolutionModal;