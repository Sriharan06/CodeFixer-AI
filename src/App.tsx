import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Sparkles, 
  Code2, 
  Bug, 
  Terminal, 
  RotateCcw, 
  Languages, 
  Zap, 
  Plus, 
  Paperclip,
  Wand2,
  BookOpen
} from 'lucide-react';
import { 
  ProgrammingLanguage, 
  TaskMode, 
  ExplanationLanguage, 
  ChatMessage, 
  ChatThread, 
  UserProfile, 
  CodeAnalysisResult 
} from './types';
import { Background3D } from './components/Background3D';
import { Sidebar } from './components/Sidebar';
import { HeaderTopBar } from './components/HeaderTopBar';
import { CodeWorkspace } from './components/CodeWorkspace';
import { DashboardModal } from './components/DashboardModal';
import { CustomCursor } from './components/CustomCursor';
import { RightChatbot } from './components/RightChatbot';
import { LoginPage } from './components/LoginPage';
import { STARTER_TEMPLATES } from './data/templates';
import { getLanguageFallbackResult } from './utils/languageFallbacks';

export default function App() {
  // App Settings & State - selectedLanguage defaults to '' (unselected)
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<ProgrammingLanguage>('');
  const [taskMode, setTaskMode] = useState<TaskMode>('fix');
  const [explanationLang, setExplanationLang] = useState<ExplanationLanguage>('en');
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);

  // User Auth State - starts as undefined so user sees Login Page first!
  const [user, setUser] = useState<UserProfile | undefined>(undefined);

  // Chat Threads State
  const [threads, setThreads] = useState<ChatThread[]>([
    {
      id: 'thread-1',
      title: 'New Session',
      language: '',
      createdAt: 'Just now',
      updatedAt: 'Just now',
      pinned: false,
      messages: [],
    }
  ]);

  // Language-aware Task Mode Presets Generator
  const getPresetForTaskMode = (mode: TaskMode, lang: ProgrammingLanguage) => {
    if (lang === 'java') {
      if (mode === 'fix') {
        return {
          problem: 'Fix off-by-one array index boundary error in Java Two Sum array search.',
          code: `public class Main {\n    public static void main(String[] args) {\n        int[] nums = {2, 7, 11, 15};\n        int target = 9;\n        // BUG: Array index out of bounds loop\n        for (int i = 0; i <= nums.length; i++) {\n            if (nums[i] == target) {\n                System.out.println("Found at index " + i);\n            }\n        }\n    }\n}`,
          sampleInput: 'nums = [2, 7, 11, 15], target = 9',
          sampleOutput: 'Found at index 0'
        };
      }
      if (mode === 'generate') {
        return {
          problem: 'Write a simple Java program to read two numbers using Scanner from user input and print their sum.',
          code: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        System.out.print("Enter num1: ");\n        int a = sc.hasNextInt() ? sc.nextInt() : 10;\n        System.out.print("Enter num2: ");\n        int b = sc.hasNextInt() ? sc.nextInt() : 20;\n        System.out.println("Sum = " + (a + b));\n        sc.close();\n    }\n}`,
          sampleInput: 'num1 = 10, num2 = 20',
          sampleOutput: 'Sum = 30'
        };
      }
      if (mode === 'explain') {
        return {
          problem: 'Explain step-by-step how java.util.Scanner reads console inputs and processes values.',
          code: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        System.out.print("Enter name: ");\n        String name = sc.next();\n        System.out.println("Hello, " + name);\n    }\n}`,
          sampleInput: 'Sriharan',
          sampleOutput: 'Hello, Sriharan'
        };
      }
      return {
        problem: 'Optimize Java nested loop matrix lookup from O(N^2) to O(N) using HashMap.',
        code: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        int[] nums = {2, 7, 11, 15};\n        int target = 9;\n        // Unoptimized search\n    }\n}`,
        sampleInput: 'nums = [2, 7, 11, 15], target = 9',
        sampleOutput: '[0, 1]'
      };
    }

    if (lang === 'cpp') {
      if (mode === 'fix') {
        return {
          problem: 'Fix C++ vector out-of-bounds error and std::cin input handling.',
          code: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {2, 7, 11, 15};\n    // BUG: Index boundary error\n    for(int i = 0; i <= nums.size(); i++) {\n        cout << nums[i] << endl;\n    }\n    return 0;\n}`,
          sampleInput: 'nums = [2, 7, 11, 15]',
          sampleOutput: '2 7 11 15'
        };
      }
      return {
        problem: 'Generate a simple C++ program with std::cin user input.',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    if (cin >> a >> b) cout << "Sum: " << (a + b) << endl;\n    return 0;\n}`,
        sampleInput: '10 20',
        sampleOutput: 'Sum: 30'
      };
    }

    if (lang === 'python') {
      if (mode === 'fix') {
        return {
          problem: 'Fix the off-by-one index error and duplicate counting bug in Two Sum array search.',
          code: `def two_sum(nums, target):\n    # BUG: Range overflow and j can equal i\n    for i in range(len(nums)):\n        for j in range(i, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return []\n\nprint(two_sum([2, 7, 11, 15], 9))`,
          sampleInput: 'nums = [2, 7, 11, 15], target = 9',
          sampleOutput: '[0, 1]'
        };
      }
      return {
        problem: 'Generate a Python function to calculate sum or validate user input.',
        code: `a = int(input("Enter num1: ") or 10)\nb = int(input("Enter num2: ") or 20)\nprint(f"Sum = {a + b}")`,
        sampleInput: '10, 20',
        sampleOutput: 'Sum = 30'
      };
    }

    return {
      problem: mode === 'fix' ? 'Fix bugs or logic issues in your code snippet.' : mode === 'generate' ? 'Generate clean, working code for your problem description.' : 'Analyze and explain your code step-by-step.',
      code: '',
      sampleInput: '',
      sampleOutput: ''
    };
  };

  const [activeThreadId, setActiveThreadId] = useState<string>('thread-1');

  // Input Box States (initialized empty)
  const [problemInput, setProblemInput] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [sampleInput, setSampleInput] = useState('');
  const [sampleOutput, setSampleOutput] = useState('');
  const [showCodeInputBox, setShowCodeInputBox] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages, isAnalyzing]);

  // Create new chat
  const handleNewChat = () => {
    const newThread: ChatThread = {
      id: `thread-${Date.now()}`,
      title: 'New Chat',
      language: selectedLanguage,
      createdAt: 'Just now',
      updatedAt: 'Just now',
      messages: [],
    };
    setThreads([newThread, ...threads]);
    setActiveThreadId(newThread.id);
    setProblemInput('');
    setCodeInput('');
    setSampleInput('');
    setSampleOutput('');
  };

  // Delete chat
  const handleDeleteThread = (id: string) => {
    const updated = threads.filter((t) => t.id !== id);
    setThreads(updated);
    if (activeThreadId === id && updated.length > 0) {
      setActiveThreadId(updated[0].id);
    }
  };

  // Toggle Pin
  const handleTogglePinThread = (id: string) => {
    setThreads(
      threads.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t))
    );
  };

  // Select Preset Template
  const handleSelectTemplate = (templateId: string) => {
    const template = STARTER_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;

    setSelectedLanguage(template.language);
    setProblemInput(template.problemStatement);
    setCodeInput(template.codeSnippet);
    setSampleInput(template.sampleInput);
    setSampleOutput(template.sampleOutput);

    if (templateId === 'tamil-explanation-demo') {
      setExplanationLang('ta');
    }

    executeAnalysis(
      template.problemStatement,
      template.codeSnippet,
      template.sampleInput,
      template.sampleOutput,
      template.language,
      taskMode,
      explanationLang
    );
  };

  // Execute Analysis Function
  const executeAnalysis = async (
    prob: string,
    code: string,
    sInput: string,
    sOutput: string,
    lang: ProgrammingLanguage,
    mode: TaskMode,
    expLang: ExplanationLanguage
  ) => {
    if (!prob.trim() && !code.trim()) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      problemStatement: prob,
      sampleInput: sInput,
      sampleOutput: sOutput,
      codeSnippet: code,
      language: lang,
      taskMode: mode,
    };

    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/code/fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemStatement: prob,
          sampleInput: sInput,
          sampleOutput: sOutput,
          code,
          language: lang,
          mode,
          explanationLanguage: expLang,
        }),
      });

      const data = await response.json();

      let aiResult: CodeAnalysisResult;

      if (data.success && data.result) {
        aiResult = data.result;
      } else {
        // Multi-language fallback
        aiResult = getLanguageFallbackResult(lang, mode, code, prob);
      }

      const aiMessage: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language: lang,
        taskMode: mode,
        analysis: aiResult,
      };

      setUser((prevUser) => {
        if (!prevUser) return prevUser;
        const squashedBugsCount = aiResult?.bugsFound?.length || 1;
        return {
          ...prevUser,
          totalCodeFixes: prevUser.totalCodeFixes + 1,
          totalBugsSquashed: prevUser.totalBugsSquashed + squashedBugsCount,
          savedProjectCount: threads.length,
        };
      });

      setThreads((prevThreads) =>
        prevThreads.map((t) =>
          t.id === activeThreadId
            ? { ...t, messages: [...t.messages, userMessage, aiMessage] }
            : t
        )
      );
    } catch (err) {
      console.error('Error submitting code analysis:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Select Task Mode
  const handleSelectTaskMode = (mode: TaskMode) => {
    setTaskMode(mode);
    const preset = getPresetForTaskMode(mode, selectedLanguage);
    if (preset.problem) setProblemInput(preset.problem);
    if (preset.code) setCodeInput(preset.code);
    if (preset.sampleInput) setSampleInput(preset.sampleInput);
    if (preset.sampleOutput) setSampleOutput(preset.sampleOutput);
  };

  // Manual Submit Handler
  const handleSubmitPrompt = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await executeAnalysis(
      problemInput,
      codeInput,
      sampleInput,
      sampleOutput,
      selectedLanguage,
      taskMode,
      explanationLang
    );
  };

  // Handle Login Success from LoginPage or DashboardModal
  const handleLoginSuccess = (usr: UserProfile) => {
    setUser(usr);
    if (usr.explanationLanguage) setExplanationLang(usr.explanationLanguage);
    if (usr.preferredLanguage) setSelectedLanguage(usr.preferredLanguage);
    setProblemInput('');
    setCodeInput('');
    setSampleInput('');
    setSampleOutput('');

    const newThread: ChatThread = {
      id: `thread-${Date.now()}`,
      title: 'New Workspace',
      language: usr.preferredLanguage || selectedLanguage,
      createdAt: 'Just now',
      updatedAt: 'Just now',
      messages: [],
    };
    setThreads([newThread]);
    setActiveThreadId(newThread.id);
  };

  return (
    <div className={`relative min-h-screen flex flex-col font-sans overflow-hidden transition-colors duration-300 ${
      themeMode === 'light' ? 'bg-slate-100 text-slate-950 light-mode' : 'bg-slate-950 text-slate-100 dark-mode'
    }`}>
      {/* 3D WebGL Background */}
      <Background3D 
        themeColor={themeMode === 'light' ? 'cyan' : 'emerald'} 
        speed={1.0} 
        density={themeMode === 'light' ? 600 : 900} 
        isLightMode={themeMode === 'light'} 
      />

      {!user ? (
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          threadsCount={threads.length}
        />
      ) : (
        /* Main Layout Container */
        <div className="relative z-10 flex-1 flex flex-col h-screen overflow-hidden">
          {/* Top Header Bar */}
          <HeaderTopBar
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            selectedLanguage={selectedLanguage}
            onSelectLanguage={setSelectedLanguage}
            taskMode={taskMode}
            onSelectTaskMode={handleSelectTaskMode}
            explanationLang={explanationLang}
            onSelectExplanationLang={setExplanationLang}
            themeMode={themeMode}
            onToggleThemeMode={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
            user={user}
            onOpenAuthDashboard={() => setIsDashboardOpen(true)}
            chatbotOpen={chatbotOpen}
            onToggleChatbot={() => setChatbotOpen(!chatbotOpen)}
          />

          {/* Content Body: Sidebar + Main Workspace + AI Chatbot */}
          <div className="flex-1 flex overflow-hidden">
            {/* ChatGPT Style Left Sidebar */}
            <Sidebar
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              threads={threads}
              activeThreadId={activeThreadId}
              onSelectThread={setActiveThreadId}
              onNewChat={handleNewChat}
              onDeleteThread={handleDeleteThread}
              onTogglePinThread={handleTogglePinThread}
              onSelectTemplate={handleSelectTemplate}
              user={user}
              onOpenDashboard={() => setIsDashboardOpen(true)}
            />

            {/* Central Side-by-Side Code Workspace View */}
            <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 backdrop-blur-xs">
              <CodeWorkspace
                selectedLanguage={selectedLanguage}
                onSelectLanguage={setSelectedLanguage}
                taskMode={taskMode}
                onSelectTaskMode={handleSelectTaskMode}
                explanationLang={explanationLang}
                onSelectExplanationLang={setExplanationLang}
                problemInput={problemInput}
                setProblemInput={setProblemInput}
                codeInput={codeInput}
                setCodeInput={setCodeInput}
                sampleInput={sampleInput}
                setSampleInput={setSampleInput}
                sampleOutput={sampleOutput}
                setSampleOutput={setSampleOutput}
                isAnalyzing={isAnalyzing}
                onSubmit={handleSubmitPrompt}
                activeThreadMessages={activeThread?.messages || []}
                onSelectTemplate={handleSelectTemplate}
              />
            </main>

            {/* AI Chatbot on Right Side */}
            <RightChatbot
              isOpen={chatbotOpen}
              onToggle={() => setChatbotOpen(!chatbotOpen)}
              contextCode={codeInput}
              selectedLanguage={selectedLanguage}
              explanationLang={explanationLang}
            />
          </div>
        </div>
      )}

      {/* Custom Glowing Cursor & Fire Button Click Explosions */}
      <CustomCursor />

      {/* User Dashboard & Login/Signup Modal */}
      <DashboardModal
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
        user={user}
        threads={threads}
        onLoginSuccess={(usr) => {
          handleLoginSuccess(usr);
          setIsDashboardOpen(false);
        }}
        onLogout={() => {
          setUser(undefined);
          setProblemInput('');
          setCodeInput('');
          setSampleInput('');
          setSampleOutput('');
          const emptyThread: ChatThread = {
            id: `thread-${Date.now()}`,
            title: 'New Chat',
            language: selectedLanguage,
            createdAt: 'Just now',
            updatedAt: 'Just now',
            messages: [],
          };
          setThreads([emptyThread]);
          setActiveThreadId(emptyThread.id);
        }}
        onSelectThread={(tid) => {
          setActiveThreadId(tid);
          setIsDashboardOpen(false);
        }}
      />
    </div>
  );
}
