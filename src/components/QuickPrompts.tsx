import React from 'react';
import { 
  Sparkles, 
  Bug, 
  Wand2, 
  Zap, 
  BookOpen, 
  Terminal, 
  Code2, 
  ArrowRight,
  Languages
} from 'lucide-react';
import { StarterTemplate, STARTER_TEMPLATES } from '../data/templates';

interface QuickPromptsProps {
  onSelectTemplate: (templateId: string) => void;
}

export const QuickPrompts: React.FC<QuickPromptsProps> = ({ onSelectTemplate }) => {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-8 text-center">
      {/* Title Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> Next-Gen AI Code Diagnostics Engine
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-100">
          Paste broken code or problem statement. <br />
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            CodeFixer-AI will repair & optimize it.
          </span>
        </h1>

        <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Multi-language bug solver for Java, Python, C++, HTML, CSS, JS and Go with step-by-step reasoning, bilingual Tamil & English explanations, and complexity analysis.
        </p>
      </div>

      {/* Starter Template Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-left">
        {STARTER_TEMPLATES.map((tmpl) => (
          <div
            key={tmpl.id}
            onClick={() => onSelectTemplate(tmpl.id)}
            className="group relative p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/60 cursor-pointer transition-all duration-200 hover:scale-[1.02] shadow-xl flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {tmpl.language}
                </span>
                <span className="text-[10px] text-slate-500">{tmpl.tag}</span>
              </div>

              <h3 className="text-sm font-bold text-slate-200 group-hover:text-emerald-300 transition-colors">
                {tmpl.title}
              </h3>

              <p className="text-xs text-slate-400 leading-normal line-clamp-2">
                {tmpl.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 mt-3 flex items-center justify-between text-xs font-medium text-emerald-400 group-hover:text-emerald-300">
              <span>Load Problem Preset</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
