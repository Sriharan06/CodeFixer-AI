import React, { useState } from 'react';
import { 
  Bug, 
  Wrench,
  Code2, 
  BookOpen, 
  Zap, 
  Wand2, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  Terminal, 
  Layers, 
  FileCheck,
  Split,
  ChevronDown,
  Lightbulb
} from 'lucide-react';
import { 
  ProgrammingLanguage, 
  TaskMode, 
  ExplanationLanguage, 
  ChatMessage, 
  CodeAnalysisResult 
} from '../types';
import { STARTER_TEMPLATES } from '../data/templates';
import { CodeEditorWindow } from './CodeEditorWindow';
import { runMockExecution, generateHtmlPreviewDocument } from '../utils/codeRunner';

interface CodeWorkspaceProps {
  selectedLanguage: ProgrammingLanguage;
  onSelectLanguage: (lang: ProgrammingLanguage) => void;
  taskMode: TaskMode;
  onSelectTaskMode: (mode: TaskMode) => void;
  explanationLang: ExplanationLanguage;
  onSelectExplanationLang: (lang: ExplanationLanguage) => void;
  problemInput: string;
  setProblemInput: (val: string) => void;
  codeInput: string;
  setCodeInput: (val: string) => void;
  sampleInput: string;
  setSampleInput: (val: string) => void;
  sampleOutput: string;
  setSampleOutput: (val: string) => void;
  isAnalyzing: boolean;
  onSubmit: (e?: React.FormEvent) => void;
  activeThreadMessages: ChatMessage[];
  onSelectTemplate: (templateId: string) => void;
}

export const CodeWorkspace: React.FC<CodeWorkspaceProps> = ({
  selectedLanguage,
  onSelectLanguage,
  taskMode,
  onSelectTaskMode,
  explanationLang,
  onSelectExplanationLang,
  problemInput,
  setProblemInput,
  codeInput,
  setCodeInput,
  sampleInput,
  setSampleInput,
  sampleOutput,
  setSampleOutput,
  isAnalyzing,
  onSubmit,
  activeThreadMessages,
  onSelectTemplate,
}) => {
  const [outputTab, setOutputTab] = useState<'console' | 'bugs' | 'explanation' | 'complexity'>('console');
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isRunningTests, setIsRunningTests] = useState(false);

  // Find latest AI message with analysis
  const latestAiMessage = [...activeThreadMessages].reverse().find(m => m.sender === 'ai' && m.analysis);
  const analysis: CodeAnalysisResult | undefined = latestAiMessage?.analysis;

  // Language options list
  const LANGUAGES: { id: ProgrammingLanguage; name: string }[] = [
    { id: '', name: '-- Select Language --' },
    { id: 'java', name: 'Java' },
    { id: 'python', name: 'Python' },
    { id: 'cpp', name: 'C++' },
    { id: 'javascript', name: 'JavaScript' },
    { id: 'typescript', name: 'TypeScript' },
    { id: 'go', name: 'Go' },
    { id: 'html', name: 'HTML5' },
    { id: 'css', name: 'CSS3' },
  ];

  const handleRunTests = () => {
    if (!analysis?.fixedCode) return;
    setIsRunningTests(true);
    setTimeout(() => {
      const results = runMockExecution(
        analysis.fixedCode,
        selectedLanguage,
        sampleInput || 'nums = [2, 7, 11, 15], target = 9',
        sampleOutput || '[0, 1]'
      );
      setTestResults(results);
      setIsRunningTests(false);
      setOutputTab('console');
    }, 500);
  };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-3 sm:p-5 h-full overflow-y-auto lg:overflow-hidden max-w-7xl mx-auto w-full">
      
      {/* ================= LEFT SIDE: INPUT & CONTROL PANEL ================= */}
      <div className="lg:col-span-5 flex flex-col space-y-3.5 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-2xl backdrop-blur-md overflow-y-auto max-h-full">
        
        {/* Task Mode Selector Bar */}
        <div className="flex items-center justify-between px-3 py-2 bg-slate-950/80 rounded-xl border border-slate-800/80">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5 text-emerald-400" />
            Task Mode: <span className="text-emerald-300 font-bold">Fix & Repair</span>
          </span>
          <span className="text-emerald-400 font-mono text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">CodeFixer Engine</span>
        </div>

        {/* Question / Problem Statement Input */}
        <div className="space-y-1.5 flex-1 flex flex-col min-h-[110px]">
          <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Question / Prompt Description:
            </span>
            <span className="text-[10px] text-slate-500 font-normal">Required</span>
          </label>
          <textarea
            rows={3}
            value={problemInput}
            onChange={(e) => setProblemInput(e.target.value)}
            placeholder="Paste your question, problem statement, or request (e.g. 'Fix off-by-one error in quicksort', 'Generate Python REST API function')..."
            className="w-full flex-1 p-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500/80 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none leading-relaxed font-sans"
          />
        </div>

        {/* Wrong or Buggy Code Input */}
        <div className="space-y-1.5 flex-1 flex flex-col min-h-[120px]">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span className="flex items-center gap-1.5 text-emerald-400 font-mono">
              <Code2 className="w-3.5 h-3.5" /> Wrong / Buggy Code {selectedLanguage ? `(${selectedLanguage.toUpperCase()})` : ''}:
            </span>
            <span className="text-[10px] text-slate-500 font-normal">Optional for new generation</span>
          </div>
          <textarea
            rows={4}
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder={selectedLanguage ? `// Paste wrong or buggy ${selectedLanguage} code snippet here...` : '// Paste code snippet here (or select a language)...'}
            className="w-full flex-1 p-3 rounded-xl bg-slate-950 border border-slate-800/90 focus:border-emerald-500/80 text-xs font-mono text-emerald-300 placeholder-slate-600 focus:outline-none resize-none leading-relaxed"
            spellCheck={false}
          />
        </div>

        {/* Action Submit Button */}
        <button
          type="button"
          onClick={(e) => onSubmit(e)}
          disabled={isAnalyzing || (!problemInput.trim() && !codeInput.trim())}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-950/60 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:scale-100 mt-2"
        >
          <Wand2 className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
          <span>{isAnalyzing ? 'Analyzing Code...' : 'Fix Code'}</span>
        </button>
      </div>

      {/* ================= RIGHT SIDE: CODE & OUTPUT WORKSPACE ================= */}
      <div className="lg:col-span-7 flex flex-col space-y-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-2xl backdrop-blur-md overflow-y-auto max-h-full">
        
        {/* RIGHT TOP BAR: Language Type Display & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-950/90 border border-slate-800 rounded-xl">
          <div className="flex items-center gap-3">
            {/* Language Selector Dropdown */}
            <div className="relative flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-400">Language:</span>
              <select
                value={selectedLanguage}
                onChange={(e) => onSelectLanguage(e.target.value as ProgrammingLanguage)}
                className="bg-slate-900 text-emerald-400 font-mono font-semibold text-xs px-3 py-1.5 rounded-lg border border-slate-800 focus:outline-none focus:border-emerald-500 uppercase cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Task Mode Badge */}
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium uppercase font-mono hidden sm:inline-block">
              {taskMode} Mode
            </span>
          </div>

          {/* Explanation Language Toggle (En / தமிழ்) */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Explain:</span>
            <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
              <button
                type="button"
                onClick={() => onSelectExplanationLang('en')}
                className={`px-2 py-0.5 rounded transition-colors ${
                  explanationLang === 'en'
                    ? 'bg-emerald-500/20 text-emerald-400 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onSelectExplanationLang('ta')}
                className={`px-2 py-0.5 rounded transition-colors ${
                  explanationLang === 'ta'
                    ? 'bg-emerald-500/20 text-emerald-400 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                தமிழ்
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT MIDDLE: Solution / Generated Code Box */}
        <div className="flex-1 flex flex-col min-h-[220px]">
          <div className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-emerald-400 font-mono">
              <Code2 className="w-4 h-4" /> Solution & Generated Code:
            </span>
            {analysis?.fixedCode && (
              <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> AI Diagnostic Complete
              </span>
            )}
          </div>

          {analysis?.fixedCode ? (
            <CodeEditorWindow
              code={analysis.fixedCode}
              originalCode={latestAiMessage?.codeSnippet || codeInput}
              language={selectedLanguage}
              readOnly={true}
              title="Generated / Fixed Source Code"
              showDiffToggle={true}
              onRunTest={handleRunTests}
              isExecuting={isRunningTests}
            />
          ) : (
            <div className="flex-1 rounded-xl border border-slate-800 bg-slate-950/70 p-6 flex flex-col items-center justify-center text-center space-y-2">
              <Terminal className="w-8 h-8 text-slate-600 animate-pulse" />
              <p className="text-xs text-slate-400 font-mono">
                Your generated code or bug fix will be displayed here.
              </p>
              <span className="text-[11px] text-slate-500">
                Enter your question or code snippet on the left and click "Diagnose & Generate Code".
              </span>
            </div>
          )}
        </div>

        {/* RIGHT BOTTOM: Output Box Section */}
        <div className="border border-slate-800 bg-slate-950/90 rounded-xl p-3 shadow-inner space-y-3">
          {/* Output Box Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Output & Execution Results Box
              </span>
            </div>

            {/* Output Navigation Tabs */}
            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setOutputTab('console')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  outputTab === 'console'
                    ? 'bg-emerald-400 text-slate-950 border-2 border-emerald-300 shadow-md shadow-emerald-400/30'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                Output
              </button>

              <button
                type="button"
                onClick={() => setOutputTab('bugs')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  outputTab === 'bugs'
                    ? 'bg-emerald-400 text-slate-950 border-2 border-emerald-300 shadow-md shadow-emerald-400/30'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                Bugs & Summary
              </button>

              <button
                type="button"
                onClick={() => setOutputTab('explanation')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  outputTab === 'explanation'
                    ? 'bg-emerald-400 text-slate-950 border-2 border-emerald-300 shadow-md shadow-emerald-400/30'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                Explanation
              </button>

              <button
                type="button"
                onClick={() => setOutputTab('complexity')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  outputTab === 'complexity'
                    ? 'bg-emerald-400 text-slate-950 border-2 border-emerald-300 shadow-md shadow-emerald-400/30'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                Complexity
              </button>
            </div>
          </div>

          {/* Output Content Display */}
          <div className="min-h-[110px] text-xs font-mono">
            {outputTab === 'console' && (
              <div className="space-y-2">
                {selectedLanguage === 'html' || selectedLanguage === 'css' ? (
                  /* HTML Preview Frame */
                  <div className="w-full h-44 rounded-lg border border-slate-800 bg-white overflow-hidden">
                    <iframe
                      srcDoc={generateHtmlPreviewDocument(analysis?.fixedCode || '<h2>Live HTML Preview Ready</h2>')}
                      title="HTML Output"
                      className="w-full h-full border-none"
                      sandbox="allow-scripts"
                    />
                  </div>
                ) : (
                  /* Standard Execution Output Box */
                  <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800/90 space-y-2">
                    <div className="flex items-center justify-between text-slate-400 text-[11px]">
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <Terminal className="w-3.5 h-3.5" /> Output Result:
                      </span>
                      <span className="text-slate-500">
                        {analysis ? 'Status: Success' : 'Awaiting Output'}
                      </span>
                    </div>

                    {analysis ? (
                      <div className="p-2.5 rounded bg-slate-950 border border-slate-800/80 text-emerald-300 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                        {analysis.executionOutput || '[0, 1]'}
                      </div>
                    ) : (
                      <div className="text-slate-500 text-[11px] italic py-2">
                        Output will be displayed here after running analysis...
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {outputTab === 'bugs' && (
              <div className="space-y-2">
                {analysis?.summary && (
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs font-sans">
                    <strong className="text-emerald-400 block mb-1">
                      {explanationLang === 'ta' ? 'சுருக்கம்:' : 'Fix Overview:'}
                    </strong>
                    <p>
                      {explanationLang === 'ta' && analysis.summaryTamil
                        ? analysis.summaryTamil
                        : analysis.summary}
                    </p>
                  </div>
                )}

                {analysis?.bugsFound && analysis.bugsFound.length > 0 ? (
                  <div className="space-y-1.5">
                    {analysis.bugsFound.map((bug, i) => (
                      <div key={i} className="p-2 rounded bg-rose-950/20 border border-rose-800/40 text-[11px]">
                        <div className="text-rose-300 font-semibold flex items-center justify-between">
                          <span>{bug.line ? `Line ${bug.line}: ` : ''}{bug.issue}</span>
                          <span className="text-[9px] uppercase px-1 rounded bg-rose-500/20">{bug.severity}</span>
                        </div>
                        <p className="text-slate-300 text-[10px] mt-0.5">
                          <strong className="text-emerald-400">Resolution: </strong>{bug.fix}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-slate-500 text-[11px] italic py-2">
                    No critical syntax bugs recorded in output.
                  </div>
                )}
              </div>
            )}

            {outputTab === 'explanation' && (
              <div className="space-y-3 font-sans text-xs">
                {analysis?.problemLogic && (
                  <div className="p-3 rounded-lg bg-slate-900 border border-emerald-500/40 space-y-1.5 bg-gradient-to-r from-emerald-950/30 via-slate-900 to-cyan-950/20">
                    <div className="font-bold text-emerald-300 text-xs flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      {explanationLang === 'ta'
                        ? 'கேள்வியின் தர்க்கத்தைப் புரிந்துகொள்ளுதல் (Understand the Logic):'
                        : 'Understand the Logic of the Question:'}
                    </div>
                    <p className="text-slate-200 text-[11px] leading-relaxed font-sans pl-1.5 border-l-2 border-emerald-500/60">
                      {explanationLang === 'ta' && analysis.problemLogicTamil
                        ? analysis.problemLogicTamil
                        : analysis.problemLogic}
                    </p>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1 pt-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    {explanationLang === 'ta' ? 'படிப் படியான விளக்கம்:' : 'Step-by-Step Code Fix Logic:'}
                  </div>
                  {(explanationLang === 'ta' && analysis?.stepByStepExplanationTamil
                    ? analysis.stepByStepExplanationTamil
                    : analysis?.stepByStepExplanation || []
                  ).map((step, idx) => (
                    <div key={idx} className="p-2 rounded bg-slate-900 border border-slate-800 flex items-start gap-2">
                      <span className="w-5 h-5 rounded bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0">
                        {idx + 1}
                      </span>
                      <p className="text-slate-200 text-[11px] leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>

                {!analysis && (
                  <div className="text-slate-500 text-[11px] italic font-mono py-2">
                    Step-by-step reasoning will appear here...
                  </div>
                )}
              </div>
            )}

            {outputTab === 'complexity' && (
              <div className="grid grid-cols-2 gap-2 text-xs font-sans">
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Time Complexity</span>
                  <span className="text-emerald-400 font-mono font-bold text-sm">
                    {analysis?.complexity?.timeComplexity || 'O(N)'}
                  </span>
                </div>
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Space Complexity</span>
                  <span className="text-cyan-400 font-mono font-bold text-sm">
                    {analysis?.complexity?.spaceComplexity || 'O(1)'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
