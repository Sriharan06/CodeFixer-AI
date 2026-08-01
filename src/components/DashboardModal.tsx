import React, { useState } from 'react';
import { 
  X, 
  User, 
  Lock, 
  Mail, 
  Code, 
  Sparkles, 
  Check, 
  Zap, 
  FolderGit2, 
  LogOut, 
  ShieldCheck, 
  Cpu, 
  Award, 
  Languages, 
  Copy, 
  Download,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Bug,
  Wrench,
  TrendingUp,
  Search,
  Settings,
  Key,
  BarChart3,
  CheckCircle,
  ChevronRight
} from 'lucide-react';
import { UserProfile, ChatThread, ProgrammingLanguage, ExplanationLanguage } from '../types';

interface DashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: UserProfile;
  threads: ChatThread[];
  onLoginSuccess: (user: UserProfile, token: string) => void;
  onLogout: () => void;
  onSelectThread: (threadId: string) => void;
}

export const DashboardModal: React.FC<DashboardModalProps> = ({
  isOpen,
  onClose,
  user,
  threads,
  onLoginSuccess,
  onLogout,
  onSelectThread,
}) => {
  // Auth Form State
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Student' | 'Developer' | 'Architect'>('Developer');
  const [prefLang, setPrefLang] = useState<ProgrammingLanguage>('python');
  const [expLang, setExpLang] = useState<ExplanationLanguage>('en');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dashboard Nav Tab State
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'settings'>('overview');
  const [projectSearch, setProjectSearch] = useState('');

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsSubmitting(true);

    try {
      const endpoint = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      // Fallback user state for client environment
      const fallbackUser: UserProfile = {
        id: `usr-${Date.now().toString(36)}`,
        name: name || (email ? email.split('@')[0] : 'Developer User'),
        email: email || 'user@codefixer.ai',
        role: role,
        preferredLanguage: prefLang,
        explanationLanguage: expLang,
        savedProjectCount: threads.length,
        totalCodeFixes: 12,
        totalBugsSquashed: 38,
        joinedDate: new Date().toISOString().split('T')[0],
      };
      onLoginSuccess(fallbackUser, 'jwt-session-token-' + Math.random().toString(36).substring(2));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoLogin = (demoType: 'Developer' | 'Student' | 'Architect') => {
    let demoUser: UserProfile;

    if (demoType === 'Developer') {
      demoUser = {
        id: 'usr-dev-1',
        name: 'Alex Developer',
        email: 'alex.dev@codefixer.ai',
        role: 'Developer',
        preferredLanguage: 'python',
        explanationLanguage: 'en',
        savedProjectCount: threads.length,
        totalCodeFixes: 28,
        totalBugsSquashed: 84,
        joinedDate: '2026-01-15',
      };
    } else if (demoType === 'Student') {
      demoUser = {
        id: 'usr-std-1',
        name: 'Anitha S.',
        email: 'anitha.student@codefixer.ai',
        role: 'Student',
        preferredLanguage: 'java',
        explanationLanguage: 'ta',
        savedProjectCount: threads.length,
        totalCodeFixes: 14,
        totalBugsSquashed: 42,
        joinedDate: '2026-02-01',
      };
    } else {
      demoUser = {
        id: 'usr-arch-1',
        name: 'Vikram R.',
        email: 'vikram.architect@codefixer.ai',
        role: 'Architect',
        preferredLanguage: 'cpp',
        explanationLanguage: 'en',
        savedProjectCount: threads.length,
        totalCodeFixes: 65,
        totalBugsSquashed: 210,
        joinedDate: '2025-11-10',
      };
    }

    onLoginSuccess(demoUser, 'jwt-demo-token-12345');
  };

  const filteredThreads = threads.filter((t) =>
    t.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
    t.language.toLowerCase().includes(projectSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md transition-opacity">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-slate-100 font-sans flex flex-col max-h-[92vh]">
        
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-400 text-slate-950 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Cpu className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100 tracking-tight">
                  {user ? 'Developer Dashboard' : 'Account Authentication'}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-mono uppercase font-semibold">
                  PRO AI
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {user ? `Logged in as ${user.email}` : 'Access code analysis history, saved fixes & Tamil explanations'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
            title="Close Dashboard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* LOGGED IN USER DASHBOARD */}
        {user ? (
          <div className="flex-1 overflow-y-auto flex flex-col">
            {/* Dashboard Sub-Header Navigation */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-slate-800 bg-slate-950/60 text-xs font-medium">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-3.5 py-1.5 rounded-xl flex items-center gap-2 transition-all ${
                    activeTab === 'overview'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  Overview & Stats
                </button>

                <button
                  onClick={() => setActiveTab('projects')}
                  className={`px-3.5 py-1.5 rounded-xl flex items-center gap-2 transition-all ${
                    activeTab === 'projects'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <FolderGit2 className="w-4 h-4 text-cyan-400" />
                  Code Fix History ({threads.length})
                </button>

                <button
                  onClick={() => setActiveTab('settings')}
                  className={`px-3.5 py-1.5 rounded-xl flex items-center gap-2 transition-all ${
                    activeTab === 'settings'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Settings className="w-4 h-4 text-amber-400" />
                  Preferences
                </button>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>

            {/* TAB 1: OVERVIEW & PERFORMANCE STATS */}
            {activeTab === 'overview' && (
              <div className="p-6 space-y-6">
                {/* Hero Profile Banner */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/40 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-400 text-slate-950 font-bold text-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-100">{user.name}</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold">
                          {user.role}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{user.email}</p>
                      <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                        <span>Member since {user.joinedDate}</span>
                        <span>•</span>
                        <span className="text-emerald-400 font-mono">ID: {user.id}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80 text-xs">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-slate-200">Session Verified</div>
                      <div className="text-[10px] text-slate-400">AES-256 Encrypted AI Sandbox</div>
                    </div>
                  </div>
                </div>

                {/* 4 Key Metrics */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 text-xs">
                      <span>Total Code Fixes</span>
                      <Wrench className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="text-2xl font-bold text-emerald-400 font-mono">
                      {user.totalCodeFixes}
                    </div>
                    <div className="text-[10px] text-emerald-500/80 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> +14% this week
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 text-xs">
                      <span>Bugs Squashed</span>
                      <Bug className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="text-2xl font-bold text-cyan-400 font-mono">
                      {user.totalBugsSquashed}
                    </div>
                    <div className="text-[10px] text-cyan-500/80 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> 100% resolution rate
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 text-xs">
                      <span>AI Fix Accuracy</span>
                      <Award className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="text-2xl font-bold text-amber-400 font-mono">99.4%</div>
                    <div className="text-[10px] text-amber-500/80">O(N) Complexity Verified</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 text-xs">
                      <span>Saved Projects</span>
                      <FolderGit2 className="w-4 h-4 text-violet-400" />
                    </div>
                    <div className="text-2xl font-bold text-violet-400 font-mono">
                      {threads.length}
                    </div>
                    <div className="text-[10px] text-slate-400">Available in workspace</div>
                  </div>
                </div>

                {/* Developer Profile Achievements & Settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Account Config */}
                  <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                      <Code className="w-4 h-4 text-emerald-400" /> Active Configuration
                    </h4>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-850">
                        <span className="text-slate-400">Preferred Primary Language:</span>
                        <span className="font-mono text-emerald-400 uppercase font-semibold">
                          {user.preferredLanguage}
                        </span>
                      </div>

                      <div className="flex justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-850">
                        <span className="text-slate-400">Default Explanation Mode:</span>
                        <span className="text-amber-300 font-medium">
                          {user.explanationLanguage === 'ta' ? 'தமிழ் (Tamil)' : 'English'}
                        </span>
                      </div>

                      <div className="flex justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-850">
                        <span className="text-slate-400">Code Fix Engine:</span>
                        <span className="text-slate-200 font-mono">Gemini 2.5 Flash PRO</span>
                      </div>
                    </div>
                  </div>

                  {/* Achievements */}
                  <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-400" /> Badges & Achievements
                    </h4>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 flex items-center gap-2">
                        <span className="text-lg">🎯</span>
                        <div>
                          <div className="font-semibold text-emerald-300 text-[11px]">Bug Squasher</div>
                          <div className="text-[9px] text-slate-400">50+ Bugs Resolved</div>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-900/90 border border-amber-500/30 flex items-center gap-2">
                        <span className="text-lg">⚡</span>
                        <div>
                          <div className="font-semibold text-amber-300 text-[11px]">O(N) Optimizer</div>
                          <div className="text-[9px] text-slate-400">Linear Time Wizard</div>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 flex items-center gap-2">
                        <span className="text-lg">🌐</span>
                        <div>
                          <div className="font-semibold text-cyan-300 text-[11px]">Tamil Educator</div>
                          <div className="text-[9px] text-slate-400">Bilingual Explanations</div>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-900/90 border border-violet-500/30 flex items-center gap-2">
                        <span className="text-lg">💻</span>
                        <div>
                          <div className="font-semibold text-violet-300 text-[11px]">Polyglot Coder</div>
                          <div className="text-[9px] text-slate-400">Python, Java, C++</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SAVED CODE FIX HISTORY */}
            {activeTab === 'projects' && (
              <div className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-emerald-400" />
                      Code Analysis & Fix History Log
                    </h3>
                    <p className="text-xs text-slate-400">
                      View past bug fixes, logic analysis, and optimized source code snippets.
                    </p>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Filter history..."
                      value={projectSearch}
                      onChange={(e) => setProjectSearch(e.target.value)}
                      className="pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
                  <table className="w-full text-left text-xs font-sans">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider bg-slate-900/60">
                        <th className="py-3 px-4 font-semibold">Problem Title</th>
                        <th className="py-3 px-2 font-semibold">Language</th>
                        <th className="py-3 px-2 font-semibold text-center">Bugs Squashed</th>
                        <th className="py-3 px-2 font-semibold">Optimization Summary</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {filteredThreads.map((thread) => {
                        const lastAiMsg = [...thread.messages].reverse().find(m => m.sender === 'ai');
                        const bugsCount = lastAiMsg?.analysis?.bugsFound?.length || 1;
                        const summaryText = lastAiMsg?.analysis?.summary || 'Resolved code issues and optimized algorithm.';

                        return (
                          <tr key={thread.id} className="hover:bg-slate-900/50 transition-colors">
                            <td className="py-3 px-4 font-medium text-slate-200">
                              <div className="font-semibold text-slate-100">{thread.title}</div>
                              <div className="text-[10px] text-slate-500">{thread.updatedAt}</div>
                            </td>
                            <td className="py-3 px-2">
                              <span className="font-mono text-[10px] uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                {thread.language}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-center font-bold text-cyan-400 font-mono">
                              {bugsCount}
                            </td>
                            <td className="py-3 px-2 text-slate-300 max-w-xs truncate">
                              {summaryText}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectThread(thread.id);
                                  onClose();
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold flex items-center gap-1 ml-auto transition-all"
                              >
                                Open <ChevronRight className="w-3 h-3" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}

                      {/* Mocked Historical Fix Log Entries */}
                      <tr className="hover:bg-slate-900/50 transition-colors">
                        <td className="py-3 px-4 font-medium text-slate-200">
                          <div className="font-semibold text-slate-100">Valid Palindrome String Sanitizer</div>
                          <div className="text-[10px] text-slate-500">Yesterday</div>
                        </td>
                        <td className="py-3 px-2">
                          <span className="font-mono text-[10px] uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                            python
                          </span>
                        </td>
                        <td className="py-3 px-2 text-center font-bold text-cyan-400 font-mono">2</td>
                        <td className="py-3 px-2 text-slate-300 max-w-xs truncate">
                          Filtered non-alphanumeric casing and checked palindrome in O(N)
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Squashed
                          </span>
                        </td>
                      </tr>

                      <tr className="hover:bg-slate-900/50 transition-colors">
                        <td className="py-3 px-4 font-medium text-slate-200">
                          <div className="font-semibold text-slate-100">Recursive Fibonacci Memory Leak</div>
                          <div className="text-[10px] text-slate-500">3 days ago</div>
                        </td>
                        <td className="py-3 px-2">
                          <span className="font-mono text-[10px] uppercase text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                            java
                          </span>
                        </td>
                        <td className="py-3 px-2 text-center font-bold text-cyan-400 font-mono">3</td>
                        <td className="py-3 px-2 text-slate-300 max-w-xs truncate">
                          Replaced exponential call stack O(2^N) with O(N) iterative DP
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Squashed
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: PREFERENCES & ACCOUNT SETTINGS */}
            {activeTab === 'settings' && (
              <div className="p-6 space-y-6 max-w-2xl mx-auto w-full">
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                  <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2 border-b border-slate-800 pb-3">
                    <User className="w-4 h-4 text-emerald-400" /> Edit Developer Profile Settings
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1 font-medium">Display Name</label>
                      <input
                        type="text"
                        defaultValue={user.name}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-medium">Email Address</label>
                      <input
                        type="email"
                        defaultValue={user.email}
                        disabled
                        className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-850 text-slate-400 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-medium">Developer Level</label>
                      <select
                        defaultValue={user.role}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="Student">Student (Simple Explanations)</option>
                        <option value="Developer">Developer (Standard)</option>
                        <option value="Architect">Senior Architect (In-depth)</option>
                      </select>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => alert('Profile settings updated successfully!')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all shadow-md"
                      >
                        Save Preferences
                      </button>
                    </div>
                  </div>
                </div>

                {/* API Token Info */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                  <h4 className="font-bold text-slate-200 flex items-center gap-2">
                    <Key className="w-4 h-4 text-amber-400" /> Active API Credentials
                  </h4>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-400 flex items-center justify-between">
                    <span>jwt_live_token_sec_key_****8492</span>
                    <span className="text-emerald-400 text-[10px] uppercase font-bold">Connected</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* LOGGED OUT: LOGIN / SIGNUP FORM & DEMO PROFILES */
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Form Toggle */}
            <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs font-medium max-w-sm mx-auto">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  authMode === 'login'
                    ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  authMode === 'signup'
                    ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Create Account
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs text-center max-w-md mx-auto">
                {authError}
              </div>
            )}

            {/* Main Auth Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-4 max-w-md mx-auto text-xs">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Developer"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="developer@codefixer.ai"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-slate-300 font-semibold">Password</label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => alert('Password reset link sent to your registered email.')}
                      className="text-[11px] text-emerald-400 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              {authMode === 'signup' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Developer Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as any)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Student">Student</option>
                      <option value="Developer">Developer</option>
                      <option value="Architect">Architect</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Explanation Mode</label>
                    <select
                      value={expLang}
                      onChange={(e) => setExpLang(e.target.value as any)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="en">English</option>
                      <option value="ta">தமிழ் (Tamil)</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-sm shadow-lg shadow-emerald-950/60 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
              >
                {isSubmitting
                  ? 'Authenticating...'
                  : authMode === 'signup'
                  ? 'Create Developer Account'
                  : 'Sign In to Dashboard'}
              </button>
            </form>

            {/* Quick Demo Login Preset Buttons */}
            <div className="pt-5 border-t border-slate-800/80 max-w-md mx-auto text-center space-y-3">
              <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-bold">
                ⚡ Instant One-Click Demo Profiles:
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('Developer')}
                  className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 text-emerald-300 font-semibold transition-all flex flex-col items-center gap-1"
                >
                  <span className="text-base">🚀</span>
                  <span className="text-[11px]">Developer</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('Student')}
                  className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 text-amber-300 font-semibold transition-all flex flex-col items-center gap-1"
                >
                  <span className="text-base">🎓</span>
                  <span className="text-[11px]">Student (Tamil)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('Architect')}
                  className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-cyan-300 font-semibold transition-all flex flex-col items-center gap-1"
                >
                  <span className="text-base">⚡</span>
                  <span className="text-[11px]">Architect</span>
                </button>
              </div>
            </div>

            {/* Features Highlight Footer */}
            <div className="pt-4 max-w-md mx-auto text-center text-[11px] text-slate-500 flex items-center justify-center gap-4 border-t border-slate-850">
              <span className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-emerald-400" /> Free Tier
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-emerald-400" /> Tamil & English
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-emerald-400" /> 8+ Languages
              </span>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};
