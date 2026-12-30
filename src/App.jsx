import { useMemo, useState } from 'react'
import problems from './data/problems.json'
import { ROADMAP_GROUPS, allSections, uniqueProblemIds } from './data/roadmap.js'
import { LANGUAGES } from './languages.js'
import AskGPT from './components/AskGPT.jsx'
import ArrayView from './components/ArrayView.jsx'
import CodeBlock from './components/CodeBlock.jsx'
import ListView from './components/ListView.jsx'
import TreeView from './components/TreeView.jsx'
import { PracticeTestPage, SortTable, StudyHabitsPage, StudyOrderPage } from './components/InfoPages.jsx'
import './App.css'

const PROBLEMS_BY_ID = Object.fromEntries(problems.map((problem) => [problem.id, problem]))
const UNIQUE_IDS = uniqueProblemIds()
const SECTIONS = allSections()

function outputTone(output) {
  const text = String(output || '')
  if (text === 'true' || text.startsWith('true')) return 'ok'
  if (text === 'false' || text.startsWith('false')) return 'bad'
  return ''
}

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback
  } catch {
    return fallback
  }
}

function difficultyMark(difficulty) {
  if (difficulty === 'Easy') return 'E'
  if (difficulty === 'Medium') return 'M'
  if (difficulty === 'Hard') return 'H'
  return ''
}

export default function App() {
  const [selectedId, setSelectedId] = useState('206')
  const [sectionId, setSectionId] = useState('singly-linked-lists')
  const [view, setView] = useState('problem')
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('python')
  const [copied, setCopied] = useState(false)
  const [openSections, setOpenSections] = useState(() => ({ 'singly-linked-lists': true }))
  const [done, setDone] = useState(() => {
    const current = loadJson('leetcode-done', null)
    if (current) return current
    return loadJson('binary-tree-done', {})
  })
  const [scores, setScores] = useState(() => loadJson('leetcode-practice-scores', {}))

  const selectedBase = PROBLEMS_BY_ID[selectedId] ?? PROBLEMS_BY_ID['206'] ?? problems[0]
  const section = SECTIONS.find((item) => item.id === sectionId) ?? SECTIONS[0]
  const variant = selectedBase.variants && selectedBase.variants[sectionId]
  const selected = variant
    ? { ...selectedBase, ...variant, solutions: variant.solutions || selectedBase.solutions }
    : selectedBase
  const sectionConcept = (section.problems || []).find(([id]) => String(id) === selected.id)?.[1]
  const completedCount = UNIQUE_IDS.filter((id) => done[id]).length
  const currentLang = LANGUAGES.find((item) => item.id === language) ?? LANGUAGES[0]
  const defs = (selected.defs && selected.defs[language]) || (selected.treeNodes && selected.treeNodes[language]) || ''
  const solutionCode = `${defs}${defs ? '\n' : ''}${selected.solutions[language]}`
  const needle = query.trim().toLowerCase()

  const visibleGroups = useMemo(() => {
    return ROADMAP_GROUPS.map((group) => ({
      ...group,
      sections: group.sections
        .map((item) => {
          const rows = (item.problems || [])
            .map(([id, concept]) => {
              const problem = PROBLEMS_BY_ID[id]
              return problem ? { ...problem, sectionConcept: concept } : null
            })
            .filter(Boolean)
            .filter((problem) => {
              if (!needle) return true
              return (
                problem.id.includes(needle) ||
                problem.title.toLowerCase().includes(needle) ||
                (problem.shortTitle || '').toLowerCase().includes(needle) ||
                item.title.toLowerCase().includes(needle)
              )
            })
          return { ...item, rows }
        })
        .filter((item) => item.kind || item.rows.length || !needle),
    })).filter((group) => group.sections.length)
  }, [needle])

  function persistDone(next) {
    localStorage.setItem('leetcode-done', JSON.stringify(next))
  }

  function toggleDone(id) {
    setDone((current) => {
      const next = { ...current, [id]: !current[id] }
      persistDone(next)
      return next
    })
  }

  function openProblem(id, nextSectionId) {
    setSelectedId(String(id))
    if (nextSectionId) {
      setSectionId(nextSectionId)
      setOpenSections((current) => ({ ...current, [nextSectionId]: true }))
    }
    setView('problem')
  }

  function openSection(id) {
    const next = SECTIONS.find((item) => item.id === id)
    if (!next) return
    setSectionId(id)
    setOpenSections((current) => ({ ...current, [id]: true }))
    if (next.kind) {
      setView(next.kind)
      return
    }
    const first = next.problems && next.problems[0] && next.problems[0][0]
    if (first) openProblem(first, id)
  }

  function toggleSection(id) {
    setOpenSections((current) => ({ ...current, [id]: !current[id] }))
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

  function setScore(index, value) {
    setScores((current) => {
      const next = { ...current, [index]: value === '' ? '' : Number(value) }
      localStorage.setItem('leetcode-practice-scores', JSON.stringify(next))
      return next
    })
  }

  return (
    <div className="app">
      <nav aria-label="Roadmap">
        <div className="brand">
          <h1>LeetCode</h1>
          <p className="progress">Study roadmap</p>
          <p className="progress">
            {completedCount} of {UNIQUE_IDS.length} complete
          </p>
        </div>

        <label className="search">
          <span className="sr-only">Search problems</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search problems"
          />
        </label>

        {visibleGroups.map((group) => (
          <section key={group.id} className="roadmap-group">
            <h2>{group.title}</h2>
            {group.sections.map((item) => {
              const open = needle || openSections[item.id] || item.id === sectionId
              const sectionDone = (item.problems || []).filter(([id]) => done[id]).length
              return (
                <div key={item.id} className="group">
                  <button
                    type="button"
                    className={item.id === sectionId ? 'section-toggle active' : 'section-toggle'}
                    onClick={() => {
                      if (item.id === sectionId && openSections[item.id] && !item.kind) {
                        toggleSection(item.id)
                        return
                      }
                      openSection(item.id)
                    }}
                  >
                    <span>{item.title}</span>
                    <span className="section-count">
                      {item.kind ? '' : `${sectionDone}/${(item.problems || []).length}`}
                    </span>
                  </button>
                  {open && !item.kind
                    ? item.rows.map((problem) => (
                        <button
                          key={`${item.id}-${problem.id}`}
                          type="button"
                          className={[
                            'problem-row',
                            view === 'problem' && problem.id === selected.id && item.id === sectionId ? 'active' : '',
                            done[problem.id] ? 'done' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          onClick={() => openProblem(problem.id, item.id)}
                        >
                          <span className="problem-id">{problem.id}</span>
                          <span className="problem-title">{problem.shortTitle ?? problem.title}</span>
                          <span className={`diff ${problem.difficulty.toLowerCase()}`}>
                            {difficultyMark(problem.difficulty)}
                          </span>
                        </button>
                      ))
                    : null}
                </div>
              )
            })}
          </section>
        ))}
      </nav>

      <main>
        {view === 'practice-test' ? (
          <PracticeTestPage
            problemsById={PROBLEMS_BY_ID}
            scores={scores}
            onScore={setScore}
            onOpenProblem={(id, sortVariant) => {
              if (sortVariant === 'merge') openProblem(id, 'merge-sort')
              else if (sortVariant === 'quick') openProblem(id, 'quick-sort')
              else openProblem(id)
            }}
            done={done}
          />
        ) : null}

        {view === 'study-order' ? <StudyOrderPage onOpenSection={openSection} /> : null}
        {view === 'study-habits' ? <StudyHabitsPage /> : null}

        {view === 'problem' ? (
          <>
            <header className="problem-header">
              <p className="eyebrow">
                {section.groupTitle} · {section.title} · {selected.difficulty} · {sectionConcept || selected.concept}
              </p>
              <h1>
                {selected.id}. {selected.title}
              </h1>
              <p className="summary">{selected.summary}</p>
              {section.note ? <p className="example-notes">{section.note}</p> : null}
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

            {section.showSortTable ? (
              <section className="block">
                <h2>Sorting complexities</h2>
                <SortTable />
              </section>
            ) : null}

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
                    {example.input ? <p className="example-notes">Input {example.input}</p> : null}
                    {example.notes ? <p className="example-notes">{example.notes}</p> : null}
                    {example.trees && example.trees.length ? (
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
                    ) : null}
                    {example.lists && example.lists.length ? (
                      <div className="tree-board">
                        {example.lists.map((list) => (
                          <ListView
                            key={`${example.label}-${list.name}`}
                            name={list.name}
                            values={list.values}
                          />
                        ))}
                      </div>
                    ) : null}
                    {example.arrays && example.arrays.length ? (
                      <div className="tree-board">
                        {example.arrays.map((array) => (
                          <ArrayView
                            key={`${example.label}-${array.name}`}
                            name={array.name}
                            values={array.values}
                          />
                        ))}
                      </div>
                    ) : null}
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
                {selected.complexity ? <p className="complexity">{selected.complexity}</p> : null}
              </section>
            </div>
          </>
        ) : null}
      </main>

      {view === 'problem' ? (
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
      ) : null}
    </div>
  )
}
