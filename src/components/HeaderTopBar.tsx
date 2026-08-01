import React from 'react';
import { 
  Code2, 
  ChevronDown, 
  Languages, 
  UserCircle, 
  Menu,
  Sun,
  Moon
} from 'lucide-react';
import { ProgrammingLanguage, TaskMode, ExplanationLanguage, UserProfile } from '../types';

interface HeaderTopBarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  selectedLanguage: ProgrammingLanguage;
  onSelectLanguage: (lang: ProgrammingLanguage) => void;
  taskMode: TaskMode;
  onSelectTaskMode: (mode: TaskMode) => void;
  explanationLang: ExplanationLanguage;
  onSelectExplanationLang: (lang: ExplanationLanguage) => void;
  themeMode: 'dark' | 'light';
  onToggleThemeMode: () => void;
  user?: UserProfile;
  onOpenAuthDashboard: () => void;
  chatbotOpen?: boolean;
  onToggleChatbot?: () => void;
}

export const HeaderTopBar: React.FC<HeaderTopBarProps> = ({
  sidebarOpen,
  onToggleSidebar,
  selectedLanguage,
  onSelectLanguage,
  taskMode,
  onSelectTaskMode,
  explanationLang,
  onSelectExplanationLang,
  themeMode,
  onToggleThemeMode,
  user,
  onOpenAuthDashboard,
}) => {
  const languages: { id: ProgrammingLanguage; name: string; icon: string }[] = [
    { id: '', name: '-- Select Language --', icon: '💻' },
    { id: 'java', name: 'Java', icon: '☕' },
    { id: 'python', name: 'Python', icon: '🐍' },
    { id: 'cpp', name: 'C++', icon: '⚡' },
    { id: 'html', name: 'HTML5', icon: '🌐' },
    { id: 'css', name: 'CSS3', icon: '🎨' },
    { id: 'javascript', name: 'JavaScript', icon: '🟨' },
    { id: 'typescript', name: 'TypeScript', icon: '🔷' },
    { id: 'go', name: 'Go', icon: '🐹' },
  ];

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-4 flex items-center justify-between gap-3 text-slate-100">
      {/* Left: Sidebar Toggle + Logo */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-lg hover:bg-slate-800/80 text-slate-400 hover:text-slate-100 transition-colors"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Code2 className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-tight text-base bg-gradient-to-r from-slate-100 via-emerald-200 to-cyan-300 bg-clip-text text-transparent">
                CodeFixer<span className="text-emerald-400">-AI</span>
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                PRO
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Center Controls: Language Dropdown + Tamil Toggle */}
      <div className="hidden md:flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
        {/* Language Selector */}
        <div className="relative group">
          <select
            value={selectedLanguage}
            onChange={(e) => onSelectLanguage(e.target.value as ProgrammingLanguage)}
            className="appearance-none bg-slate-950 hover:bg-slate-800 text-slate-200 text-xs font-medium py-1.5 pl-3 pr-8 rounded-lg border border-slate-700/80 cursor-pointer focus:outline-none focus:border-emerald-500 transition-colors"
          >
            {languages.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.icon} {lang.name}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="h-4 w-px bg-slate-800" />

        {/* Tamil / English Toggle */}
        <button
          type="button"
          onClick={() => onSelectExplanationLang(explanationLang === 'en' ? 'ta' : 'en')}
          className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
            explanationLang === 'ta'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
          }`}
          title="Switch Explanation Language"
        >
          <Languages className="w-3.5 h-3.5 text-amber-400" />
          {explanationLang === 'ta' ? 'தமிழ் (Tamil)' : 'English'}
        </button>
      </div>

      {/* Right Controls: Dark/Light Mode Toggle + Auth Profile Dashboard */}
      <div className="flex items-center gap-2">
        {/* Mobile Language Selector */}
        <div className="md:hidden">
          <select
            value={selectedLanguage}
            onChange={(e) => onSelectLanguage(e.target.value as ProgrammingLanguage)}
            className="bg-slate-900 text-slate-200 text-xs py-1.5 px-2 rounded-lg border border-slate-800"
          >
            {languages.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>

        {/* Dark / Light Toggle Switch */}
        <button
          type="button"
          onClick={onToggleThemeMode}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-all cursor-pointer shadow-sm hover:border-amber-400/50"
          title={themeMode === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {themeMode === 'light' ? (
            <>
              <Sun className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-cyan-400 fill-cyan-400" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>

        {/* Auth / Profile Button */}
        <button
          type="button"
          onClick={onOpenAuthDashboard}
          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium flex items-center gap-2 text-slate-200 transition-all shadow-md hover:border-emerald-500/50"
        >
          {user ? (
            <>
              <div className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-[10px]">
                {user.name.charAt(0)}
              </div>
              <span className="hidden sm:inline font-semibold">{user.name}</span>
            </>
          ) : (
            <>
              <UserCircle className="w-4 h-4 text-emerald-400" />
              <span>Dashboard / Login</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
