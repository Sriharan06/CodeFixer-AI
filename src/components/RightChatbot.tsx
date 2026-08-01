import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  X, 
  Trash2, 
  Copy, 
  Check, 
  Code2, 
  Languages, 
  MessageSquare,
  ChevronRight,
  Maximize2,
  Minimize2,
  RefreshCw,
  Zap,
  HelpCircle
} from 'lucide-react';
import { ProgrammingLanguage, ExplanationLanguage } from '../types';

interface RightChatbotProps {
  isOpen: boolean;
  onToggle: () => void;
  contextCode: string;
  selectedLanguage: ProgrammingLanguage;
  explanationLang: ExplanationLanguage;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  codeContext?: string;
}

export const RightChatbot: React.FC<RightChatbotProps> = ({
  isOpen,
  onToggle,
  contextCode,
  selectedLanguage,
  explanationLang,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'model',
      text: `Hello! 👋 I'm **CodeBuddy AI** powered by **Gemini 3.6 Flash**.\n\nAsk me anything about your ${selectedLanguage.toUpperCase()} code, debugging, algorithms, logic, or request explanations in English or தமிழ்!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [attachCodeContext, setAttachCodeContext] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query || isLoading) return;

    const userMsgId = `user-${Date.now()}`;
    const newMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      codeContext: attachCodeContext && contextCode.trim() ? contextCode : undefined,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Prepare history for API
      const history = messages
        .filter((m) => m.id !== 'welcome-1')
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history,
          contextCode: attachCodeContext ? contextCode : undefined,
          language: selectedLanguage,
          explanationLanguage: explanationLang,
        }),
      });

      const data = await res.json();

      const aiReply = data.success && data.reply
        ? data.reply
        : `I'm analyzing your request. Here is a quick breakdown for your ${selectedLanguage.toUpperCase()} code:\n\n- **Logic Review**: Make sure your variable scopes and array bounds are correct.\n- **Performance**: Check if loops can be optimized.\n- Feel free to ask more specific questions!`;

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'model',
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Failed to send chat message:', err);
      const errorMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        role: 'model',
        text: '⚠️ Unable to connect to AI assistant right now. Please check your network and try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'model',
        text: `Chat reset! How can I assist you with your ${selectedLanguage.toUpperCase()} code?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const QUICK_PROMPTS = [
    { label: '💡 Explain my code', prompt: 'Explain the active code step-by-step.' },
    { label: '🐛 Find edge cases', prompt: 'What edge cases or potential bugs exist in this code?' },
    { label: '🚀 How to optimize?', prompt: 'How can I optimize the time and space complexity of this code?' },
    { label: 'தமிழ் விளக்கம்', prompt: 'இந்த நிரலின் இயங்குமுறையை தமிழில் விளக்குக.' },
  ];

  return (
    <AnimatePresence mode="wait">
      {!isOpen ? (
        <motion.button
          key="chatbot-toggle-btn"
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          type="button"
          onClick={onToggle}
          className="fixed right-5 bottom-5 z-40 px-4 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-2.5 shadow-2xl shadow-emerald-500/50 hover:scale-105 transition-all cursor-pointer border border-emerald-300/40"
          title="Open CodeBuddy AI"
        >
          <div className="relative flex items-center justify-center">
            <Bot className="w-5 h-5 text-slate-950" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-300 animate-ping" />
          </div>
          <span className="font-bold tracking-wide">CodeBuddy AI</span>
        </motion.button>
      ) : (
        <motion.aside
          key="chatbot-panel"
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className={`h-full border-l border-slate-800 bg-slate-950/95 backdrop-blur-md flex flex-col transition-all duration-300 z-30 shadow-2xl relative ${
            isExpanded ? 'w-full md:w-[500px]' : 'w-full md:w-[360px]'
          }`}
        >
          {/* Header Bar */}
      <div className="p-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 p-0.5 flex items-center justify-center shadow-md shadow-emerald-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[6px] flex items-center justify-center">
                <Bot className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs text-slate-100">CodeBuddy AI</span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Gemini 3.6
              </span>
            </div>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
              Ready to answer code questions
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            title={isExpanded ? 'Contract View' : 'Expand View'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleClearChat}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggle}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
            title="Close CodeBuddy AI"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            {/* Sender Header */}
            <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] text-slate-400">
              {msg.role === 'model' ? (
                <>
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  <span className="font-semibold text-emerald-300">CodeBuddy AI</span>
                </>
              ) : (
                <>
                  <span className="font-semibold text-cyan-300">You</span>
                </>
              )}
              <span>• {msg.timestamp}</span>
            </div>

            {/* Bubble */}
            <div
              className={`relative group max-w-[90%] rounded-2xl p-3 text-xs leading-relaxed shadow-md ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-slate-950 font-medium rounded-tr-xs'
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-xs'
              }`}
            >
              {/* Attached Code Pill */}
              {msg.codeContext && (
                <div className="mb-2 p-1.5 rounded-lg bg-slate-950/80 border border-emerald-500/30 font-mono text-[10px] text-emerald-300 flex items-center justify-between">
                  <div className="flex items-center gap-1 truncate">
                    <Code2 className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                    <span className="truncate">Code Context Attached</span>
                  </div>
                  <span className="uppercase text-[9px] font-bold text-slate-400">{selectedLanguage}</span>
                </div>
              )}

              {/* Text Message Content */}
              <div className="whitespace-pre-wrap break-words">
                {msg.text}
              </div>

              {/* Copy Action Button */}
              <button
                type="button"
                onClick={() => handleCopy(msg.id, msg.text)}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded bg-slate-950/80 hover:bg-slate-800 text-slate-300 text-[10px] flex items-center gap-1 cursor-pointer"
                title="Copy message"
              >
                {copiedId === msg.id ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex flex-col items-start space-y-1">
            <div className="flex items-center gap-1.5 px-1 text-[10px] text-emerald-400">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span>Gemini AI is thinking...</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-xs p-3 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-3 pt-2 pb-1 border-t border-slate-800/80 bg-slate-950/90">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
          {QUICK_PROMPTS.map((qp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(qp.prompt)}
              disabled={isLoading}
              className="flex-shrink-0 px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-medium text-slate-300 hover:text-emerald-300 transition-colors cursor-pointer disabled:opacity-50"
            >
              {qp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/90">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex flex-col gap-2"
        >
          {/* Options: Attach active workspace code */}
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-200 transition-colors">
              <input
                type="checkbox"
                checked={attachCodeContext}
                onChange={(e) => setAttachCodeContext(e.target.checked)}
                className="w-3 h-3 rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0 cursor-pointer"
              />
              <span className="flex items-center gap-1">
                <Code2 className="w-3 h-3 text-emerald-400" />
                Attach Code Snippet ({selectedLanguage})
              </span>
            </label>

            {explanationLang === 'ta' && (
              <span className="text-[10px] text-amber-400 flex items-center gap-1">
                <Languages className="w-3 h-3" /> தமிழ் Mode
              </span>
            )}
          </div>

          {/* Textarea + Send */}
          <div className="relative flex items-center">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={`Ask Gemini about your ${selectedLanguage} code...`}
              rows={2}
              className="w-full bg-slate-950 text-slate-100 text-xs rounded-xl p-2.5 pr-10 border border-slate-800 focus:outline-none focus:border-emerald-500 transition-colors resize-none placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="absolute right-2 bottom-2.5 p-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold disabled:opacity-40 disabled:hover:bg-emerald-500 transition-all cursor-pointer shadow-md"
              title="Send Message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
