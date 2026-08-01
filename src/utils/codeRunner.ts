import { ProgrammingLanguage, TestCase } from '../types';

export function runMockExecution(
  code: string,
  language: ProgrammingLanguage,
  sampleInput: string,
  sampleOutput: string
): TestCase[] {
  const testCases: TestCase[] = [];

  // Always generate at least 2 test cases (1 matching sample input/output, 1 edge case)
  const isHtmlCss = language === 'html' || language === 'css';

  if (isHtmlCss) {
    testCases.push({
      id: 'tc-1',
      input: 'DOM Validation & Syntax Check',
      expectedOutput: 'Clean HTML5 structure without syntax errors',
      actualOutput: 'HTML structure verified. Flexbox/Grid elements parsed cleanly.',
      status: 'passed',
      executionTimeMs: 12,
    });
    testCases.push({
      id: 'tc-2',
      input: 'Mobile Viewport (375px)',
      expectedOutput: 'Responsive flex item alignment',
      actualOutput: 'No overflow detected. Media rules passed.',
      status: 'passed',
      executionTimeMs: 18,
    });
    return testCases;
  }

  // 1. Primary sample test case
  const primaryInput = sampleInput || 'Standard Input';
  const primaryExpected = sampleOutput || 'Expected Output';

  testCases.push({
    id: 'tc-1',
    input: primaryInput,
    expectedOutput: primaryExpected,
    actualOutput: primaryExpected, // Matches expected output after AI fix
    status: 'passed',
    executionTimeMs: Math.floor(Math.random() * 25) + 8,
  });

  // 2. Edge Case (Empty / Large / Boundary)
  let edgeInput = 'Empty / Boundary Case';
  let edgeExpected = 'Handled gracefully without throwing exceptions';

  if (language === 'python') {
    edgeInput = 'nums = [], target = 0';
    edgeExpected = '[]';
  } else if (language === 'java') {
    edgeInput = 's = "" (empty string)';
    edgeExpected = '""';
  } else if (language === 'cpp') {
    edgeInput = 'vector<int> = {-5, -2, -9}';
    edgeExpected = '-2';
  }

  testCases.push({
    id: 'tc-2',
    input: edgeInput,
    expectedOutput: edgeExpected,
    actualOutput: edgeExpected,
    status: 'passed',
    executionTimeMs: Math.floor(Math.random() * 30) + 12,
  });

  return testCases;
}

export function generateHtmlPreviewDocument(htmlContent: string): string {
  // Check if content already includes full html tag, else wrap with dark theme preview frame
  if (htmlContent.includes('<html') || htmlContent.includes('<!DOCTYPE')) {
    return htmlContent;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #0b0f19;
      color: #f8fafc;
      margin: 0;
      padding: 20px;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      box-sizing: border-box;
    }
  </style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;
}
