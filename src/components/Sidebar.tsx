import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  MessageSquare, 
  Pin, 
  Trash2, 
  Bookmark, 
  Code, 
  Sparkles, 
  Clock, 
  ChevronRight,
  FolderGit2,
  User,
  LogOut,
  Settings,
  HelpCircle,
  X
} from 'lucide-react';
import { ChatThread, UserProfile } from '../types';
import { STARTER_TEMPLATES } from '../data/templates';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onNewChat: () => void;
  onDeleteThread: (id: string) => void;
  onTogglePinThread: (id: string) => void;
  onSelectTemplate: (templateId: string) => void;
  user?: UserProfile;
  onOpenDashboard: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
  onDeleteThread,
  onTogglePinThread,
  onSelectTemplate,
  user,
  onOpenDashboard,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'history' | 'templates'>('history');

  const filteredThreads = threads.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedThreads = filteredThreads.filter((t) => t.pinned);
  const unpinnedThreads = filteredThreads.filter((t) => !t.pinned);

  return (
    <>
      {/* Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-72 sm:w-80 bg-slate-950/98 border-r border-slate-800/80 flex flex-col transition-transform duration-300 ease-in-out shadow-2xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header & New Chat Button */}
        <div className="p-4 border-b border-slate-800/80 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Workspace
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
              title="Close Sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-medium flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search chat history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/80 transition-colors"
            />
          </div>

          {/* Nav Tabs (History vs Starters) */}
          <div className="flex border-b border-slate-800/80 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-2 font-medium border-b-2 text-center transition-colors ${
                activeTab === 'history'
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Recent Chats ({threads.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`flex-1 py-2 font-medium border-b-2 text-center transition-colors ${
                activeTab === 'templates'
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Starter Bugs
            </button>
          </div>
        </div>

        {/* Sidebar Content Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4 font-sans text-xs">
          {activeTab === 'history' ? (
            <>
              {/* Pinned Threads Section */}
              {pinnedThreads.length > 0 && (
                <div>
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-400/90 flex items-center gap-1.5">
                    <Pin className="w-3 h-3" /> Pinned Solutions
                  </div>
                  <div className="mt-1 space-y-1">
                    {pinnedThreads.map((thread) => (
                      <div
                        key={thread.id}
                        onClick={() => {
                          onSelectThread(thread.id);
                          onClose();
                        }}
                        className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                          activeThreadId === thread.id
                            ? 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-200'
                            : 'hover:bg-slate-900 text-slate-300 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate font-medium text-xs">{thread.title}</span>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePinThread(thread.id);
                            }}
                            className="p-1 hover:text-amber-400 text-slate-400"
                            title="Unpin"
                          >
                            <Pin className="w-3 h-3 fill-amber-400 text-amber-400" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteThread(thread.id);
                            }}
                            className="p-1 hover:text-rose-400 text-slate-400"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* All History Threads */}
              <div>
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3 h-3" /> All Conversations
                </div>
                {unpinnedThreads.length === 0 ? (
                  <div className="p-4 text-center text-slate-500 text-xs">
                    No conversations found. Start a new bug fix above!
                  </div>
                ) : (
                  <div className="mt-1 space-y-1">
                    {unpinnedThreads.map((thread) => (
                      <div
                        key={thread.id}
                        onClick={() => {
                          onSelectThread(thread.id);
                          onClose();
                        }}
                        className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                          activeThreadId === thread.id
                            ? 'bg-slate-900 border border-slate-700 text-emerald-300 font-medium'
                            : 'hover:bg-slate-900/60 text-slate-300 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <Code className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400 shrink-0" />
                          <div className="truncate">
                            <div className="truncate">{thread.title}</div>
                            <div className="text-[10px] text-slate-500 uppercase">{thread.language}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePinThread(thread.id);
                            }}
                            className="p-1 hover:text-amber-400 text-slate-500"
                            title="Pin Thread"
                          >
                            <Pin className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteThread(thread.id);
                            }}
                            className="p-1 hover:text-rose-400 text-slate-500"
                            title="Delete Thread"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Starter Bug Templates Tab */
            <div className="space-y-2">
              <div className="px-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Pre-configured Bug Templates
              </div>
              {STARTER_TEMPLATES.map((tmpl) => (
                <div
                  key={tmpl.id}
                  onClick={() => {
                    onSelectTemplate(tmpl.id);
                    onClose();
                  }}
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 cursor-pointer transition-all hover:scale-[1.01]"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-emerald-300 text-xs">{tmpl.title}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] uppercase font-mono">
                      {tmpl.language}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] line-clamp-2">{tmpl.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Profile & Auth Dashboard Button */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/90">
          <div
            onClick={onOpenDashboard}
            className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer transition-all"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-cyan-500 text-slate-950 font-bold flex items-center justify-center shrink-0">
                {user ? user.name.charAt(0) : 'G'}
              </div>
              <div className="truncate">
                <div className="text-xs font-semibold text-slate-200 truncate">
                  {user ? user.name : 'Guest Developer'}
                </div>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {user ? user.role : 'Pro AI Mode Active'}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </div>
        </div>
      </aside>
    </>
  );
};
