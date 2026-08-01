import { ProgrammingLanguage } from '../types';

export interface StarterTemplate {
  id: string;
  title: string;
  language: ProgrammingLanguage;
  problemStatement: string;
  sampleInput: string;
  sampleOutput: string;
  codeSnippet: string;
  description: string;
  tag: string;
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'python-two-sum-bug',
    title: 'Python: Fix Off-By-One & Index Error in Two Sum',
    language: 'python',
    problemStatement: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to target. Fix the nested loop indexing bug and optimize from O(n^2) to O(n).',
    sampleInput: 'nums = [2, 7, 11, 15], target = 9',
    sampleOutput: '[0, 1]',
    description: 'Finds bugs in range loops and converts quadratic brute force to hash map.',
    tag: 'Bug Fix & Optimization',
    codeSnippet: `def two_sum(nums, target):
    # BUG: Range overflow and incorrect return logic
    for i in range(len(nums)):
        for j in range(i, len(nums)):  # BUG: j can equal i!
            if nums[i] + nums[j] == target:
                return [i, j]
    return []

# Test call
print(two_sum([2, 7, 11, 15], 9))
`
  },
  {
    id: 'java-sum-scanner',
    title: 'Java: Calculate Sum with Scanner User Input',
    language: 'java',
    problemStatement: 'Write a simple Java program to read two numbers using java.util.Scanner from user input and print their sum with clear error checks.',
    sampleInput: 'num1 = 10, num2 = 20',
    sampleOutput: 'The sum of 10 + 20 = 30',
    description: 'Uses Scanner sc = new Scanner(System.in) for clean user console input.',
    tag: 'Scanner & Input',
    codeSnippet: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // Scanner object for reading input from console
        Scanner sc = new Scanner(System.in);

        System.out.println("=== Simple Java Sum Calculator ===");
        
        System.out.print("Enter first number: ");
        int a = sc.hasNextInt() ? sc.nextInt() : 10;

        System.out.print("Enter second number: ");
        int b = sc.hasNextInt() ? sc.nextInt() : 20;

        int sum = a + b;
        System.out.println("The sum of " + a + " + " + b + " = " + sum);

        sc.close();
    }
}
`
  },
  {
    id: 'cpp-array-out-of-bounds',
    title: 'C++: Vector Out-of-Bounds & Memory Leak',
    language: 'cpp',
    problemStatement: 'Find the maximum contiguous subarray sum (Kadane\'s Algorithm). Fix the array boundary crash and uninitialized accumulator.',
    sampleInput: '[-2, 1, -3, 4, -1, 2, 1, -5, 4]',
    sampleOutput: '6 (Subarray [4, -1, 2, 1])',
    description: 'Corrects vector indexing limits and dynamic allocation leaks.',
    tag: 'Memory & Bound Error',
    codeSnippet: `#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int maxSubArray(vector<int>& nums) {
    int maxSoFar; // BUG: Uninitialized variable leading to garbage values!
    int currentMax = 0;
    
    for (size_t i = 0; i <= nums.size(); i++) { // BUG: Out of bounds (<=)
        currentMax += nums[i];
        if (currentMax > maxSoFar) {
            maxSoFar = currentMax;
        }
        if (currentMax < 0) {
            currentMax = 0;
        }
    }
    return maxSoFar;
}

int main() {
    vector<int> nums = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    cout << maxSubArray(nums) << endl;
    return 0;
}
`
  },
  {
    id: 'html-css-flex-centering',
    title: 'HTML & CSS: Fix Broken Layout & Flexbox Centering',
    language: 'html',
    problemStatement: 'Fix a card layout where items are overlapping, font sizes are inconsistent, and centering fails on mobile viewports.',
    sampleInput: 'Render centered card modal with glassmorphism accent button',
    sampleOutput: 'Fully responsive, modern card aligned perfectly in center',
    description: 'Fixes unclosed tags, broken CSS selectors, missing viewport metatags, and flex alignment.',
    tag: 'UI & Layout Fix',
    codeSnippet: `<div class="card-container">
  <div class="card">
    <h2 class="title">CodeFixer Pro</h1> <!-- BUG: Mismatched tag -->
    <p class="desc">Fix your code bugs in seconds using AI.</p>
    <button id="btn" class="primary-btn">Start Debugging</button>
  </div>
</div>

<style>
.card-container {
  /* BUG: Missing display flex & min-height for true vertical centering */
  text-align: center;
  background: #0f172a;
}

.card {
  width: 500px; /* BUG: Fixed px breaks on mobile screen! */
  padding: 20px
  background-color: #1e293b; /* BUG: Missing semicolon above */
  border-radius: 12px;
}

.title {
  color: cyan;
  font-size: 24px
}
</style>
`
  },
  {
    id: 'tamil-explanation-demo',
    title: 'Tamil Explanation Demo (தமிழ் விளக்கம்)',
    language: 'python',
    problemStatement: 'ஒரு array-ல் உள்ள மிகப்பெரிய எண்ணை (Maximum number) கண்டுபிடிக்கும் நிரலை சரிசெய்து, தமிழ் மொழியில் விளக்கம் அளிக்கவும்.',
    sampleInput: 'numbers = [10, 45, 2, 99, 34]',
    sampleOutput: '99',
    description: 'நிரல் பிழைகளைத் திருத்தி தமிழ் மொழியில் படிப் படியாக விளக்கம் அளிக்கும்.',
    tag: 'Bilingual Tamil Support',
    codeSnippet: `def find_max(arr):
    # BUG: Uninitialized value and empty array exception
    max_val = 0 # BUG: Fails if all numbers are negative!
    for i in range(1, len(arr) + 1): # BUG: Index out of range
        if arr[i] > max_val:
            max_val = arr[i]
    return max_val

print(find_max([10, 45, 2, 99, 34]))
`
  }
];
