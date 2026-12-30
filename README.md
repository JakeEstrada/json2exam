# LeetCode Practice

Live site: [Json2Exam.com](https://Json2Exam.com)

A LeetCode-style study roadmap covering linked lists, stacks, queues, trees, hash tables, graphs, heaps, recursion, sorting, and dynamic programming. Each topic is its own section. Select a problem to see examples, the approach, and the same solution in Python3, C++, and JavaScript. AskGPT can answer questions about the current problem when `OPENAI_API_KEY` is set.

The previous Json2Exam classroom lives in [`archive/json2exam/`](archive/json2exam/). The git branch `archive/json2exam-classroom` also keeps that snapshot.

## Running it

```bash
npm install
cp .env.example .env   # add OPENAI_API_KEY
npm run dev            # http://localhost:5173
npm run build
npm test
```

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Server-side AskGPT (`/api/ask`). Never sent to the browser. |
| `OPENAI_MODEL` | Optional model override. Defaults to `gpt-4o-mini`. |

## What you study

The sidebar follows the study roadmap:

- Data Structures: singly linked lists, doubly linked lists, stacks, queues, trees, hash tables, graphs, heaps
- Algorithms: recursion, tree traversal, basic sorting, merge sort, quick sort, 1D DP, 2D DP
- Practice: 40-question test, study order, study habits
- Additional topics: arrays, two pointers, sliding window, binary search, prefix sums, bits, greedy, intervals, union-find, tries, matrices, math

Mark a problem complete to track progress in this browser. Each problem links out to LeetCode.

AskGPT uses the current problem, examples, approach, selected language, and on-screen solution as context.
