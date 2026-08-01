import React, { useState } from 'react';
import { 
  User, 
  Bot, 
  Terminal, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Check, 
  Zap, 
  BookOpen, 
  Play, 
  Code2, 
  Sparkles, 
  Languages,
  Clock,
  Layers,
  FileCheck,
  Lightbulb
} from 'lucide-react';
import { ChatMessage as ChatMessageType, ExplanationLanguage } from '../types';
import { CodeEditorWindow } from './CodeEditorWindow';
import { runMockExecution, generateHtmlPreviewDocument } from '../utils/codeRunner';

interface ChatMessageProps {
  message: ChatMessageType;
  explanationLang: ExplanationLanguage;
}

export const ChatMessageCard: React.FC<ChatMessageProps> = ({ message, explanationLang }) => {
  const [activeTab, setActiveTab] = useState<'code' | 'explanation' | 'optimization' | 'preview'>('code');
  const [testResults, setTestResults] = useState(message.analysis?.testCasesResult || []);
  const [isRunningTests, setIsRunningTests] = useState(false);

  const isUser = message.sender === 'user';
  const analysis = message.analysis;

  const handleRunTests = () => {
    if (!analysis?.fixedCode) return;
    setIsRunningTests(true);
    setTimeout(() => {
      const results = runMockExecution(
        analysis.fixedCode,
        message.language,
        message.sampleInput || '',
        message.sampleOutput || ''
      );
      setTestResults(results);
      setIsRunningTests(false);
      setActiveTab('preview');
    }, 600);
  };

  if (isUser) {
    return (
      <div className="flex gap-3 justify-end my-4 max-w-4xl ml-auto">
        <div className="flex-1 max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-4 text-slate-200 shadow-xl space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
            <span className="font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" /> Problem Query ({message.language})
            </span>
            <span>{message.timestamp}</span>
          </div>

          {message.problemStatement && (
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Problem Statement:
              </div>
              <p className="text-sm text-slate-200 font-sans leading-relaxed">
                {message.problemStatement}
              </p>
            </div>
          )}

          {(message.sampleInput || message.sampleOutput) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              {message.sampleInput && (
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block text-[10px] uppercase">Sample Input:</span>
                  <span className="text-emerald-300">{message.sampleInput}</span>
                </div>
              )}
              {message.sampleOutput && (
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block text-[10px] uppercase">Sample Output:</span>
                  <span className="text-cyan-300">{message.sampleOutput}</span>
                </div>
              )}
            </div>
          )}

          {message.codeSnippet && (
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Submitted Code:
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs font-mono overflow-x-auto text-rose-300/90 max-h-48">
                <pre>{message.codeSnippet}</pre>
              </div>
            </div>
          )}
        </div>

        <div className="w-9 h-9 rounded-xl bg-slate-800 text-slate-200 font-bold flex items-center justify-center shrink-0 border border-slate-700 shadow-md">
          <User className="w-5 h-5 text-emerald-400" />
        </div>
      </div>
    );
  }

  // AI Assistant Response Card
  return (
    <div className="flex gap-3 justify-start my-6 max-w-5xl mr-auto">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 text-slate-950 font-bold flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
        <Bot className="w-5 h-5 text-slate-950" />
      </div>

      <div className="flex-1 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 text-slate-200 shadow-2xl space-y-4">
        {/* Top AI Status Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Diagnosis & Fix Ready
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Language: <span className="text-slate-200 uppercase">{message.language}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>{message.timestamp}</span>
          </div>
        </div>

        {/* AI Summary Banner */}
        {analysis?.summary && (
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 leading-relaxed flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-emerald-400 block mb-0.5">
                {explanationLang === 'ta' ? 'சுருக்கம் (Summary):' : 'Fix Overview:'}
              </span>
              <p>
                {explanationLang === 'ta' && analysis.summaryTamil
                  ? analysis.summaryTamil
                  : analysis.summary}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Tabs (Fixed Code, Explanation, Complexity, Test Runner) */}
        <div className="flex flex-wrap gap-1 border-b border-slate-800 pb-2 text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'code'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" /> Fixed Solution & Diff
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('explanation')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'explanation'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            {explanationLang === 'ta' ? 'விளக்கம் (Explanation)' : 'Step-by-Step Reason'}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('optimization')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'optimization'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Complexity & Tips
          </button>

          <button
            type="button"
            onClick={() => {
              if (testResults.length === 0) handleRunTests();
              setActiveTab('preview');
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'preview'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            {message.language === 'html' || message.language === 'css'
              ? 'Live Web Preview'
              : 'Test Cases & Sandbox'}
          </button>
        </div>

        {/* Tab 1: Code Editor & Diff */}
        {activeTab === 'code' && analysis?.fixedCode && (
          <CodeEditorWindow
            code={analysis.fixedCode}
            originalCode={message.codeSnippet}
            language={message.language}
            readOnly={true}
            title="Optimized & Debugged Solution"
            showDiffToggle={!!message.codeSnippet}
            onRunTest={handleRunTests}
            isExecuting={isRunningTests}
          />
        )}

        {/* Tab 2: Step-by-Step Explanation */}
        {activeTab === 'explanation' && (
          <div className="space-y-4 text-xs sm:text-sm">
            {/* Dedicated "Understand the Logic" Section */}
            {analysis?.problemLogic && (
              <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-2 bg-gradient-to-r from-emerald-950/40 via-slate-950 to-cyan-950/30 shadow-lg">
                <div className="font-bold text-emerald-300 text-sm flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
                  {explanationLang === 'ta'
                    ? 'கேள்வியின் தர்க்கத்தைப் புரிந்துகொள்ளுதல் (Understand the Logic):'
                    : 'Understand the Logic of the Question:'}
                </div>
                <p className="text-slate-200 text-xs sm:text-sm leading-relaxed font-sans pl-2 border-l-2 border-emerald-500/60">
                  {explanationLang === 'ta' && analysis.problemLogicTamil
                    ? analysis.problemLogicTamil
                    : analysis.problemLogic}
                </p>
              </div>
            )}

            {/* Bugs found list */}
            {analysis?.bugsFound && analysis.bugsFound.length > 0 && (
              <div className="space-y-2">
                <div className="font-semibold text-rose-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Detected Bugs & Fixes:
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {analysis.bugsFound.map((bug, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-rose-950/20 border border-rose-800/40 space-y-1"
                    >
                      <div className="flex items-center justify-between text-rose-300 font-semibold">
                        <span>
                          {bug.line ? `Line ${bug.line}: ` : ''}
                          {bug.issue}
                        </span>
                        <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/30">
                          {bug.severity}
                        </span>
                      </div>
                      <p className="text-slate-300 text-xs">
                        <strong className="text-emerald-400">Resolution: </strong>
                        {bug.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Explanation Steps */}
            <div className="space-y-2">
              <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                {explanationLang === 'ta'
                  ? 'படிப் படியான விளக்கம் (Step-by-Step Explanation):'
                  : 'Logic Breakdown:'}
              </div>

              <div className="space-y-2">
                {(explanationLang === 'ta' && analysis?.stepByStepExplanationTamil
                  ? analysis.stepByStepExplanationTamil
                  : analysis?.stepByStepExplanation || []
                ).map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3"
                  >
                    <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-xs border border-emerald-500/30">
                      {idx + 1}
                    </span>
                    <p className="text-slate-200 text-xs leading-relaxed font-sans">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Optimization & Complexity */}
        {activeTab === 'optimization' && analysis?.complexity && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" /> Time Complexity
              </div>
              <div className="text-xl font-bold font-mono text-emerald-400">
                {analysis.complexity.timeComplexity}
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                Meets optimal execution runtime targets.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-cyan-400" /> Space Complexity
              </div>
              <div className="text-xl font-bold font-mono text-cyan-400">
                {analysis.complexity.spaceComplexity}
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                Efficient memory allocation footprint.
              </p>
            </div>

            <div className="md:col-span-2 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-emerald-400 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Optimization Recommendations
              </div>
              <p className="text-slate-300 leading-relaxed font-sans text-xs">
                {analysis.complexity.optimizationNotes}
              </p>
            </div>
          </div>
        )}

        {/* Tab 4: Interactive Test Runner / Web Preview */}
        {activeTab === 'preview' && (
          <div className="space-y-3">
            {message.language === 'html' || message.language === 'css' ? (
              /* Live HTML/CSS Render Frame */
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold text-emerald-400">Live Web Page Render</span>
                  <span className="text-[10px] text-slate-500">HTML5 + Inline Styles</span>
                </div>
                <div className="w-full h-80 rounded-xl border border-slate-800 bg-white overflow-hidden shadow-inner">
                  <iframe
                    srcDoc={generateHtmlPreviewDocument(analysis?.fixedCode || '')}
                    title="Live HTML Preview"
                    className="w-full h-full border-none"
                    sandbox="allow-scripts"
                  />
                </div>
              </div>
            ) : (
              /* Execution Sandbox Test Results */
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-slate-300 flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-emerald-400" /> Automated Test Suite Execution
                  </span>
                  <button
                    type="button"
                    onClick={handleRunTests}
                    disabled={isRunningTests}
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-all"
                  >
                    {isRunningTests ? 'Executing...' : 'Re-run Tests'}
                  </button>
                </div>

                <div className="space-y-2 font-mono text-xs">
                  {testResults.map((tc) => (
                    <div
                      key={tc.id}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-300">
                          Test Case #{tc.id}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] uppercase font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> {tc.status} ({tc.executionTimeMs}ms)
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                        <div className="bg-slate-900 p-2 rounded border border-slate-800">
                          <span className="text-slate-500 block text-[10px]">Input:</span>
                          <span className="text-slate-200">{tc.input}</span>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-800">
                          <span className="text-slate-500 block text-[10px]">Actual Output:</span>
                          <span className="text-emerald-300">{tc.actualOutput}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
