import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Download, 
  Eye, 
  Split, 
  Play, 
  Code2, 
  Sparkles,
  FileCode,
  RotateCcw
} from 'lucide-react';
import { ProgrammingLanguage } from '../types';

interface CodeEditorWindowProps {
  code: string;
  originalCode?: string;
  language: ProgrammingLanguage;
  onChange?: (val: string) => void;
  readOnly?: boolean;
  title?: string;
  onRunTest?: () => void;
  showDiffToggle?: boolean;
  isExecuting?: boolean;
}

export const CodeEditorWindow: React.FC<CodeEditorWindowProps> = ({
  code,
  originalCode,
  language,
  onChange,
  readOnly = false,
  title = 'Code Editor',
  onRunTest,
  showDiffToggle = false,
  isExecuting = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'editor' | 'diff'>('editor');

  const getFileExtension = (lang: ProgrammingLanguage): string => {
    switch (lang) {
      case 'python': return 'py';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      case 'html': return 'html';
      case 'css': return 'css';
      case 'javascript': return 'js';
      case 'typescript': return 'ts';
      case 'go': return 'go';
      default: return 'txt';
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = getFileExtension(language);
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solution.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const lines = code.split('\n');
  const originalLines = (originalCode || '').split('\n');

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-2xl overflow-hidden font-mono text-sm flex flex-col transition-all duration-200">
      {/* Top Header Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-950/80 border-b border-slate-800 text-slate-300">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block"></span>
          </div>
          <span className="text-xs font-semibold tracking-wide text-slate-400 flex items-center gap-1.5 ml-2">
            <FileCode className="w-3.5 h-3.5 text-emerald-400" />
            {title} <span className="text-slate-600">({language})</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {(showDiffToggle || originalCode) && (
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('editor')}
                className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 ${
                  viewMode === 'editor'
                    ? 'bg-emerald-500/20 text-emerald-400 font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code2 className="w-3 h-3" /> Fixed Code
              </button>
              <button
                type="button"
                onClick={() => setViewMode('diff')}
                className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 ${
                  viewMode === 'diff'
                    ? 'bg-emerald-500/20 text-emerald-400 font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Split className="w-3 h-3" /> Diff View
              </button>
            </div>
          )}

          {onRunTest && (
            <button
              type="button"
              onClick={onRunTest}
              disabled={isExecuting}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white font-sans text-xs font-medium flex items-center gap-1.5 transition-all shadow-md shadow-emerald-950/40 disabled:opacity-50"
            >
              <Play className={`w-3.5 h-3.5 ${isExecuting ? 'animate-spin' : ''}`} />
              {isExecuting ? 'Running...' : 'Run Test Cases'}
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
            title="Copy Code"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
            title="Download File"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Code Content Area */}
      {viewMode === 'editor' ? (
        <div className="relative min-h-[200px] max-h-[500px] overflow-auto flex bg-slate-950/60 font-mono text-xs sm:text-sm">
          {/* Line Numbers */}
          <div className="py-3 px-3 text-right text-slate-600 select-none bg-slate-950/90 border-r border-slate-800/80 min-w-[3rem]">
            {lines.map((_, i) => (
              <div key={i} className="leading-6">
                {i + 1}
              </div>
            ))}
          </div>

          {/* Code Text Area or Syntax Display */}
          {readOnly ? (
            <div className="py-3 px-4 overflow-x-auto w-full text-slate-200 leading-6 whitespace-pre font-mono">
              {lines.map((line, idx) => (
                <div key={idx} className="hover:bg-slate-800/40 px-1 rounded transition-colors">
                  {line || ' '}
                </div>
              ))}
            </div>
          ) : (
            <textarea
              value={code}
              onChange={(e) => onChange?.(e.target.value)}
              className="w-full py-3 px-4 bg-transparent text-emerald-300 focus:outline-none resize-none leading-6 font-mono border-none"
              rows={Math.max(8, lines.length)}
              placeholder="// Paste or write your code here..."
              spellCheck={false}
            />
          )}
        </div>
      ) : (
        /* Diff Comparison View */
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800 bg-slate-950/90 max-h-[500px] overflow-auto text-xs sm:text-sm">
          {/* Original Code (Red/Remove) */}
          <div className="p-3">
            <div className="text-xs font-semibold text-rose-400 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span> Original User Code (-)
              </span>
              <span className="text-[10px] text-rose-400/70 font-mono">Removed / Replaced</span>
            </div>
            {originalLines.length > 0 && originalLines.some(l => l.trim().length > 0) ? (
              <div className="space-y-0.5 font-mono">
                {originalLines.map((line, i) => (
                  <div key={i} className="flex items-start gap-1 text-rose-300 bg-rose-950/30 border-l-2 border-rose-500/80 px-1.5 py-0.5 rounded-r">
                    <span className="text-slate-600 select-none w-5 text-right shrink-0">{i + 1}</span>
                    <span className="text-rose-500 font-bold select-none">-</span>
                    <span className="whitespace-pre overflow-x-auto leading-5">{line || ' '}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-slate-500 italic text-xs">
                No original code snippet was submitted to compare against.
              </div>
            )}
          </div>

          {/* Fixed AI Code (Green/Add) */}
          <div className="p-3">
            <div className="text-xs font-semibold text-emerald-400 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> AI Corrected Solution (+)
              </span>
              <span className="text-[10px] text-emerald-400/70 font-mono">Added / Fixed</span>
            </div>
            <div className="space-y-0.5 font-mono">
              {lines.map((line, i) => (
                <div key={i} className="flex items-start gap-1 text-emerald-300 bg-emerald-950/30 border-l-2 border-emerald-500/80 px-1.5 py-0.5 rounded-r">
                  <span className="text-slate-600 select-none w-5 text-right shrink-0">{i + 1}</span>
                  <span className="text-emerald-500 font-bold select-none">+</span>
                  <span className="whitespace-pre overflow-x-auto leading-5">{line || ' '}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
