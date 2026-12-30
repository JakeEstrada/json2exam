import { useMemo, useState } from 'react'
import problems from './data/problems.json'
import { LANGUAGES } from './languages.js'
import AskGPT from './components/AskGPT.jsx'
import CodeBlock from './components/CodeBlock.jsx'
import TreeView from './components/TreeView.jsx'
import './App.css'

const GROUPS = ['Easy', 'Medium', 'Hard']

function outputTone(output) {
  if (output === 'true' || output.startsWith('true')) return 'ok'
  if (output === 'false' || output.startsWith('false')) return 'bad'
  return ''
}

export default function App() {
  const [selectedId, setSelectedId] = useState(problems[0].id)
  const [language, setLanguage] = useState('python')
  const [copied, setCopied] = useState(false)
  const [done, setDone] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('binary-tree-done') || '{}')
    } catch {
      return {}
    }
  })

  const selected = useMemo(
    () => problems.find((problem) => problem.id === selectedId) ?? problems[0],
    [selectedId],
  )

  const completedCount = problems.filter((problem) => done[problem.id]).length
  const currentLang = LANGUAGES.find((item) => item.id === language) ?? LANGUAGES[0]
  const solutionCode = `${selected.treeNodes[language]}\n${selected.solutions[language]}`

  function toggleDone(id) {
    setDone((current) => {
      const next = { ...current, [id]: !current[id] }
      localStorage.setItem('binary-tree-done', JSON.stringify(next))
      return next
    })
  }

  async function copySolution() {
    try {
      await navigator.clipboard.writeText(solutionCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="app">
      <nav aria-label="Problems">
        <div className="brand">
          <h1>LeetCode</h1>
          <p className="progress">Binary Trees</p>
          <p className="progress">
            {completedCount} of {problems.length} complete
          </p>
        </div>

        {GROUPS.map((difficulty) => (
          <section key={difficulty} className="group">
            <h2>{difficulty}</h2>
            {problems
              .filter((problem) => problem.difficulty === difficulty)
              .map((problem) => (
                <button
                  key={problem.id}
                  type="button"
                  className={[
                    'problem-row',
                    problem.id === selected.id ? 'active' : '',
                    done[problem.id] ? 'done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setSelectedId(problem.id)}
                >
                  <span className="problem-id">{problem.id}</span>
                  <span className="problem-title">
                    {problem.shortTitle ?? problem.title}
                  </span>
                </button>
              ))}
          </section>
        ))}
      </nav>

      <main>
        <header className="problem-header">
          <p className="eyebrow">
            {selected.difficulty} · {selected.concept}
          </p>
          <h1>
            {selected.id}. {selected.title}
          </h1>
          <p className="summary">{selected.summary}</p>
          <div className="header-actions">
            <a href={selected.url} target="_blank" rel="noreferrer">
              View on LeetCode ↗
            </a>
            <button
              type="button"
              className={done[selected.id] ? 'complete-toggle done' : 'complete-toggle'}
              onClick={() => toggleDone(selected.id)}
            >
              {done[selected.id] ? 'Completed' : 'Mark complete'}
            </button>
          </div>
        </header>

        <div className="workspace">
          <section className="study">
            <div className="block">
              <h2>Approach</h2>
              <p className="approach">{selected.approach}</p>
            </div>

            {selected.examples.map((example) => (
              <div key={example.label} className="block">
                <div className="example-head">
                  <h2>{example.label}</h2>
                  <span className="example-output">
                    Output <b className={outputTone(example.output)}>{example.output}</b>
                  </span>
                </div>
                {example.notes ? <p className="example-notes">{example.notes}</p> : null}
                <div className="tree-board">
                  {example.trees.map((tree) => (
                    <TreeView
                      key={`${example.label}-${tree.name}`}
                      name={tree.name}
                      values={tree.values}
                      highlight={tree.highlight}
                    />
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="solution-panel">
            <div className="solution-head">
              <h2>Solution · {currentLang.label}</h2>
              <button type="button" className="copy" onClick={copySolution}>
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="lang-tabs" role="tablist" aria-label="Solution language">
              {LANGUAGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={language === item.id}
                  className={language === item.id ? 'active' : ''}
                  onClick={() => setLanguage(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <CodeBlock code={solutionCode} lang={currentLang.shiki} />
            {selected.complexity ? (
              <p className="complexity">{selected.complexity}</p>
            ) : null}
          </section>
        </div>
      </main>

      <AskGPT
        problem={{
          id: selected.id,
          title: selected.title,
          difficulty: selected.difficulty,
          concept: selected.concept,
          summary: selected.summary,
          approach: selected.approach,
          complexity: selected.complexity,
          url: selected.url,
          examples: selected.examples,
        }}
        language={currentLang.label}
        solution={solutionCode}
      />
    </div>
  )
}
