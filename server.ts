import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { getLanguageFallbackResult } from './src/utils/languageFallbacks';

dotenv.config();

const app = express();
const PORT = 3000;

// Express URL Normalization middleware for Serverless & Vercel rewrites
app.use((req, res, next) => {
  if (req.url && !req.url.startsWith('/api/') && req.url !== '/api') {
    req.url = '/api' + (req.url.startsWith('/') ? '' : '/') + req.url;
  }
  next();
});
let userAccounts: any[] = [
  {
    id: 'usr-dev-1',
    name: 'Alex Developer',
    email: 'alex.dev@codefixer.ai',
    passwordHash: 'demo123',
    role: 'Developer',
    preferredLanguage: 'python',
    explanationLanguage: 'en',
    savedProjectCount: 1,
    totalCodeFixes: 34,
    totalBugsSquashed: 118,
    joinedDate: '2026-01-15',
  }
];

let savedChatThreads: any[] = [];

// Shared Gemini Client with Validation
function getGeminiClient(): GoogleGenAI | null {
  let apiKey = (process.env.GEMINI_API_KEY || '').trim();

  // Strip surrounding quotes if user added "..." or '...' in .env file
  if ((apiKey.startsWith('"') && apiKey.endsWith('"')) || (apiKey.startsWith("'") && apiKey.endsWith("'"))) {
    apiKey = apiKey.substring(1, apiKey.length - 1).trim();
  }
  
  // Check if API key is missing or is a placeholder
  if (!apiKey || apiKey.includes('YourActualKeyHere') || apiKey.includes('demo_fallback') || apiKey.length < 10) {
    return null;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Auth API Routes
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }

  const existing = userAccounts.find((u) => u.email === email);
  if (existing) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: name || 'Developer',
    email,
    passwordHash: password,
    role: role || 'Developer',
    preferredLanguage: 'python',
    explanationLanguage: 'en',
    savedProjectCount: 0,
    totalCodeFixes: 1,
    totalBugsSquashed: 1,
    joinedDate: new Date().toISOString().split('T')[0],
  };

  userAccounts.push(newUser);
  res.json({ token: `jwt-token-${newUser.id}`, user: newUser });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = userAccounts.find((u) => u.email === email && u.passwordHash === password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: `jwt-token-${user.id}`, user });
});

// AI Code Repair Route using Gemini 3.6 Flash
app.post('/api/code/fix', async (req, res) => {
  let targetLang = (req.body.language || '').toLowerCase().trim();
  const { problemStatement, sampleInput, sampleOutput, code, mode, explanationLanguage } = req.body;

  if (!targetLang) {
    const codeLower = (code || '').toLowerCase();
    const probLower = (problemStatement || '').toLowerCase();
    if (codeLower.includes('public class') || codeLower.includes('system.out') || codeLower.includes('scanner') || probLower.includes('java')) {
      targetLang = 'java';
    } else if (codeLower.includes('#include') || codeLower.includes('std::') || codeLower.includes('cout') || probLower.includes('c++') || probLower.includes('cpp')) {
      targetLang = 'cpp';
    } else if (codeLower.includes('function') || codeLower.includes('const ') || codeLower.includes('console.log') || probLower.includes('js') || probLower.includes('javascript')) {
      targetLang = 'javascript';
    } else if (codeLower.includes('interface ') || codeLower.includes(': number') || probLower.includes('typescript') || probLower.includes('ts')) {
      targetLang = 'typescript';
    } else if (codeLower.includes('package main') || codeLower.includes('fmt.println') || probLower.includes('go') || probLower.includes('golang')) {
      targetLang = 'go';
    } else if (codeLower.includes('<html') || codeLower.includes('<div') || probLower.includes('html')) {
      targetLang = 'html';
    } else if (codeLower.includes('def ') || codeLower.includes('print(') || probLower.includes('python')) {
      targetLang = 'python';
    } else {
      targetLang = 'java'; // Default to Java if language is unspecified
    }
  }

  const ai = getGeminiClient();

  if (!ai) {
    console.log(`[Localhost Fallback] GEMINI_API_KEY is not set or invalid. Serving local ${targetLang} fallback.`);
    const fallbackResult = getLanguageFallbackResult(targetLang as any, mode || 'fix', code, problemStatement);
    return res.json({ success: true, result: fallbackResult, isFallback: true });
  }

  try {
    const systemPrompt = `You are CodeFixer-AI, an expert computer science professor and software diagnostic engine specializing in ${targetLang}.
Your goal is to analyze code, fix bugs, generate solutions, and make explanations crystal clear, educational, and easy to understand.

CRITICAL MANDATE ON PROGRAMMING LANGUAGE:
The target programming language requested by the user is STRICTLY: "${targetLang.toUpperCase()}".
You MUST generate all fixedCode, solutions, and code blocks strictly in ${targetLang}.
- If ${targetLang} is "java": generate simple, easy to read, clean Java code. Use Scanner (import java.util.Scanner;) for user input (e.g., Scanner sc = new Scanner(System.in);) so users can input values via console, while also providing hardcoded fallback/sample input for instant testing. Keep method and variable names simple and clear!
- If ${targetLang} is "cpp": generate valid C++ code with #include <iostream>, std::cin, std::cout, and main().
- If ${targetLang} is "javascript": generate valid JavaScript (ES6+) code.
- If ${targetLang} is "typescript": generate valid TypeScript with type annotations.
- If ${targetLang} is "go": generate valid Go code with package main and func main().
- If ${targetLang} is "html": generate valid HTML5 markup with inline CSS/JS.
- If ${targetLang} is "css": generate valid CSS stylesheet rules.
- If ${targetLang} is "python": generate valid Python 3 code with clear input handling.
DO NOT default to Python if the target language is Java, C++, JavaScript, TypeScript, Go, HTML, or CSS!

CRITICAL INSTRUCTION FOR EXPLANATION & LOGIC BREAKDOWN:
1. "problemLogic" ("Understand the Logic"): You MUST provide a dedicated, comprehensive breakdown explaining the core logic of the question/problem itself. Explain WHAT the question is asking, the underlying mathematical, algorithmic, or logical principles required to solve it, key constraints, and WHY a specific algorithmic technique is necessary.
2. "problemLogicTamil": Provide the exact same clear problem logic explanation translated into Tamil (தமிழ்).
3. "stepByStepExplanation": Provide crystal-clear, step-by-step points explaining how the code solution or bug fix works line-by-line.
4. "stepByStepExplanationTamil": Provide the step-by-step points in Tamil (தமிழ்).

Task Mode requested: ${mode || 'fix'}
Target Language: ${targetLang}
`;

    const userPrompt = `
Problem Description:
${problemStatement || 'Debug and optimize the given code snippet.'}

Sample Input: ${sampleInput || 'None'}
Sample Output: ${sampleOutput || 'None'}

User Code:
\`\`\`${targetLang}
${code || ''}
\`\`\`
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [
        { text: systemPrompt },
        { text: userPrompt }
      ],
      config: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fixedCode: {
              type: Type.STRING,
              description: 'The complete, fully corrected and optimized source code solution.'
            },
            executionOutput: {
              type: Type.STRING,
              description: 'The exact text output or console result printed by running the corrected code (e.g. stdout, print statement results).'
            },
            summary: {
              type: Type.STRING,
              description: 'Short 2-sentence summary of what was wrong and how it was fixed in English.'
            },
            summaryTamil: {
              type: Type.STRING,
              description: 'Short 2-sentence summary of what was wrong and how it was fixed in Tamil (தமிழ்).'
            },
            problemLogic: {
              type: Type.STRING,
              description: 'A dedicated, crystal-clear explanation of the core logic, goal, and underlying algorithm/concept of the question/problem.'
            },
            problemLogicTamil: {
              type: Type.STRING,
              description: 'A dedicated, crystal-clear explanation of the core logic of the question in Tamil (தமிழ்).'
            },
            stepByStepExplanation: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of step-by-step reasoning points explaining the bug fix in English.'
            },
            stepByStepExplanationTamil: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of step-by-step reasoning points explaining the bug fix in Tamil (தமிழ்).'
            },
            bugsFound: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  line: { type: Type.INTEGER, description: 'Line number of bug if applicable' },
                  issue: { type: Type.STRING, description: 'Description of the bug' },
                  fix: { type: Type.STRING, description: 'How it was resolved' },
                  severity: { type: Type.STRING, description: 'critical, warning, or info' }
                },
                required: ['issue', 'fix', 'severity']
              }
            },
            complexity: {
              type: Type.OBJECT,
              properties: {
                timeComplexity: { type: Type.STRING, description: 'Big-O time complexity e.g. O(N)' },
                spaceComplexity: { type: Type.STRING, description: 'Big-O space complexity e.g. O(1)' },
                optimizationNotes: { type: Type.STRING, description: 'Performance & clean code tips' }
              },
              required: ['timeComplexity', 'spaceComplexity', 'optimizationNotes']
            }
          },
          required: ['fixedCode', 'executionOutput', 'summary', 'problemLogic', 'stepByStepExplanation', 'bugsFound', 'complexity']
        }
      }
    });

    const jsonText = response.text || '{}';
    const analysisResult = JSON.parse(jsonText);

    res.json({ success: true, result: analysisResult });
  } catch (error: any) {
    console.warn('[Gemini API Call Failed] Falling back to local diagnostic engine:', error?.message);
    const fallbackResult = getLanguageFallbackResult(targetLang as any, mode || 'fix', code, problemStatement);
    res.json({ success: true, result: fallbackResult, isFallback: true });
  }
});

// Dedicated AI Assistant Chatbot Route using Gemini 3.6 Flash
app.post('/api/chat', async (req, res) => {
  const { message, history, contextCode, language, explanationLanguage } = req.body;
  const isTamil = explanationLanguage === 'ta';
  const ai = getGeminiClient();

  if (!ai) {
    const fallbackChat = isTamil
      ? `[Localhost Mode] GEMINI_API_KEY உள்ளமைக்கப்படவில்லை. உங்கள் கேள்வி: "${message || 'வணக்கம்'}". local server மூலம் ${language || 'Java'} நிரல் பகுப்பாய்வு செயல்படுகிறது. .env கோப்பில் GEMINI_API_KEY="AIzaSy..." எனச் சேர்த்தால் நேரடி Gemini 3.6 Flash உரையாடலை பயன்படுத்தலாம்!`
      : `[Localhost Fallback] Running in localhost mode without a valid GEMINI_API_KEY. I can help analyze your ${language ? language.toUpperCase() : 'code'} logic. To enable live AI models, set GEMINI_API_KEY in your .env file!`;
    return res.json({ success: true, reply: fallbackChat, isFallback: true });
  }

  try {
    const systemPrompt = `You are CodeBuddy AI, a friendly, expert AI developer, mentor, and software engineer.
Language context: ${language || 'programming'}.
User preferred explanation language: ${isTamil ? 'Tamil (தமிழ்) - explain technical concepts clearly in Tamil with English code references.' : 'English'}.
${contextCode ? `\nActive Workspace Code:\n\`\`\`${language || ''}\n${contextCode}\n\`\`\`` : ''}

Be concise, helpful, and highly structured with code examples where relevant.`;

    const contents: any[] = [
      { role: 'user', parts: [{ text: systemPrompt }] },
      { role: 'model', parts: [{ text: isTamil ? 'வணக்கம்! நான் உங்கள் CodeBuddy AI உதவியாளர். உங்களுக்கு எவ்வாறு உதவ வேண்டும்?' : 'Hello! I am CodeBuddy AI, your assistant. How can I help you today?' }] }
    ];

    if (Array.isArray(history)) {
      history.forEach((h: any) => {
        if (h.text && h.text.trim()) {
          contents.push({
            role: h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.text }]
          });
        }
      });
    }

    contents.push({
      role: 'user',
      parts: [{ text: message || 'Hello!' }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        temperature: 0.7,
      },
    });

    const replyText = response.text || (isTamil ? 'மன்னிக்கவும், பதிலை உருவாக்க முடியவில்லை.' : 'I am here to help answer your coding questions!');
    res.json({ success: true, reply: replyText });
  } catch (error: any) {
    console.warn('[Gemini Chat Failed] Falling back:', error?.message);
    const fallbackReply = isTamil
      ? `[AI Connection Warning] Gemini API இணைப்பு தோல்வியடைந்தது (${error?.message || 'Invalid Key'}). .env கோப்பில் API Key-ஐ சரிபார்க்கவும்.`
      : `[API Key Issue] Could not reach Gemini AI API (${error?.message || 'Invalid API Key'}). Please check GEMINI_API_KEY in your .env file.`;
    res.json({ success: true, reply: fallbackReply, isFallback: true });
  }
});

// Chat History Persistence Routes
app.get('/api/history', (req, res) => {
  res.json({ threads: savedChatThreads });
});

app.post('/api/history', (req, res) => {
  const { thread } = req.body;
  if (!thread || !thread.id) {
    return res.status(400).json({ message: 'Invalid thread data' });
  }

  const existingIdx = savedChatThreads.findIndex((t) => t.id === thread.id);
  if (existingIdx >= 0) {
    savedChatThreads[existingIdx] = thread;
  } else {
    savedChatThreads.unshift(thread);
  }

  res.json({ success: true, thread });
});

app.delete('/api/history/:id', (req, res) => {
  const { id } = req.params;
  savedChatThreads = savedChatThreads.filter((t) => t.id !== id);
  res.json({ success: true });
});

// Vite & Static Server Setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    console.log('Production mode detected.');
    console.log('Current working directory (cwd):', process.cwd());
    console.log('Looking for static files at:', distPath);
    if (fs.existsSync(distPath)) {
      console.log('Dist directory exists. Contents:', fs.readdirSync(distPath));
    } else {
      console.error('ERROR: Dist directory does NOT exist at:', distPath);
    }
    
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      const htmlPath = path.join(distPath, 'index.html');
      if (!fs.existsSync(htmlPath)) {
        console.error('ERROR: index.html not found at:', htmlPath);
      }
      res.sendFile(htmlPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CodeFixer-AI server running on http://localhost:${PORT}`);
  });
}

// Only start standalone server if not on Vercel
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  startServer();
}

export default app;
