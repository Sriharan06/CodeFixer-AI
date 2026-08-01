export type ProgrammingLanguage = 
  | ''
  | 'java'
  | 'python'
  | 'cpp'
  | 'html'
  | 'css'
  | 'javascript'
  | 'typescript'
  | 'go';

export type TaskMode = 'fix' | 'generate' | 'explain' | 'optimize';

export type ExplanationLanguage = 'en' | 'ta';

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  actualOutput?: string;
  status?: 'passed' | 'failed' | 'running';
  executionTimeMs?: number;
}

export interface CodeAnalysisResult {
  fixedCode: string;
  originalCode?: string;
  summary: string;
  summaryTamil?: string;
  problemLogic?: string;
  problemLogicTamil?: string;
  stepByStepExplanation: string[];
  stepByStepExplanationTamil?: string[];
  executionOutput?: string;
  bugsFound: {
    line?: number;
    issue: string;
    fix: string;
    severity: 'critical' | 'warning' | 'info';
  }[];
  complexity: {
    timeComplexity: string;
    spaceComplexity: string;
    optimizationNotes: string;
  };
  testCasesResult?: TestCase[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  timestamp: string;
  problemStatement?: string;
  sampleInput?: string;
  sampleOutput?: string;
  codeSnippet?: string;
  language: ProgrammingLanguage;
  taskMode: TaskMode;
  analysis?: CodeAnalysisResult;
  rawText?: string;
  isError?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
  language: ProgrammingLanguage;
  createdAt: string;
  updatedAt: string;
  pinned?: boolean;
  messages: ChatMessage[];
  category?: 'Today' | 'Yesterday' | 'Previous 7 Days' | 'Older' | 'Saved Projects';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: 'Student' | 'Developer' | 'Architect';
  preferredLanguage: ProgrammingLanguage;
  explanationLanguage: ExplanationLanguage;
  savedProjectCount: number;
  totalCodeFixes: number;
  totalBugsSquashed: number;
  joinedDate: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  token?: string;
  user?: UserProfile;
}
