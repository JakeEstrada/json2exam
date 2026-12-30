# LeetCode Practice

Live site: [Json2Exam.com](https://Json2Exam.com)

A LeetCode-style study page for the 21 binary tree practice problems. Select a problem to see the example trees, approach, and the same solution in Python3, C++, and JavaScript. AskGPT can answer questions about the current problem when `OPENAI_API_KEY` is set.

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

Problems are grouped Easy, Medium, and Hard. Mark a problem complete to track progress in this browser. Each problem links out to LeetCode.

AskGPT uses the current problem, examples, approach, selected language, and on-screen solution as context.
