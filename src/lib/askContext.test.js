import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAskPrompt, historyText } from './askContext.js';

test('buildAskPrompt includes the current problem and solution', () => {
  const prompt = buildAskPrompt({
    message: 'Why do we recurse left first?',
    language: 'Python3',
    solution: 'def inorderTraversal(self, root):\n    pass',
    problem: {
      id: '94',
      title: 'Binary Tree Inorder Traversal',
      difficulty: 'Easy',
      concept: 'DFS, Recursion',
      summary: 'Return inorder values.',
      approach: 'Recurse left, record, recurse right.',
      complexity: 'Time O(n)',
      url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/',
      examples: [
        {
          label: 'Example 1',
          trees: [{ name: 'root', values: [1, 2, 5, 3, 4] }],
          output: '[3, 2, 4, 1, 5]',
        },
      ],
    },
  });

  assert.match(prompt, /Why do we recurse left first/);
  assert.match(prompt, /94\. Binary Tree Inorder Traversal/);
  assert.match(prompt, /root = \[1, 2, 5, 3, 4\]/);
  assert.match(prompt, /Selected language: Python3/);
  assert.match(prompt, /def inorderTraversal/);
});

test('historyText keeps recent tutor turns', () => {
  const text = historyText([
    { role: 'assistant', text: 'Ask about this problem.' },
    { role: 'user', text: 'Give me a hint.' },
  ]);
  assert.match(text, /Tutor: Ask about this problem/);
  assert.match(text, /Student: Give me a hint/);
});
