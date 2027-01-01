import { useEffect, useMemo, useState } from 'react'
import problems from './data/problems.json'
import { ROADMAP_GROUPS, allSections } from './data/roadmap.js'
import { LANGUAGES } from './languages.js'
import AskGPT from './components/AskGPT.jsx'
import ArrayView from './components/ArrayView.jsx'
import CodeBlock from './components/CodeBlock.jsx'
import ListView from './components/ListView.jsx'
import TreeView from './components/TreeView.jsx'
import HomePage from './components/HomePage.jsx'
import { PracticeTestPage, SortTable, StudyHabitsPage, StudyOrderPage } from './components/InfoPages.jsx'
import './App.css'

const PROBLEMS_BY_ID = Object.fromEntries(problems.map((problem) => [problem.id, problem]))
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
  const [view, setView] = useState('home')
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('python')
  const [copied, setCopied] = useState(false)
  const [expandedSectionId, setExpandedSectionId] = useState(null)
  const [navOpen, setNavOpen] = useState(false)
  const [checked, setChecked] = useState(() => {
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

  function toggleChecked(id) {
    setChecked((current) => {
      const next = { ...current, [id]: !current[id] }
      localStorage.setItem('leetcode-done', JSON.stringify(next))
      return next
    })
  }

  function goHome() {
    setView('home')
    setExpandedSectionId(null)
    setNavOpen(false)
  }

  function openProblem(id, nextSectionId) {
    setSelectedId(String(id))
    if (nextSectionId) {
      setSectionId(nextSectionId)
      setExpandedSectionId(nextSectionId)
    }
    setView('problem')
    setNavOpen(false)
  }

  function openSection(id, closeNav = false) {
    const next = SECTIONS.find((item) => item.id === id)
    if (!next) return
    setSectionId(id)
    setExpandedSectionId(next.kind ? null : id)
    if (next.kind) {
      setView(next.kind)
      setNavOpen(false)
      return
    }
    const first = next.problems && next.problems[0] && next.problems[0][0]
    if (first) {
      setSelectedId(String(first))
      setView('problem')
    }
    if (closeNav === true) setNavOpen(false)
  }

  useEffect(() => {
    if (!navOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setNavOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [navOpen])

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

  const mobileTitle = view === 'home'
    ? 'Home'
    : view === 'practice-test'
      ? 'Practice Test'
      : view === 'study-order'
        ? 'Study Order'
        : view === 'study-habits'
          ? 'Study Habits'
          : `${selected.id}. ${selected.shortTitle || selected.title}`

  return (
    <div className={navOpen ? 'app nav-open' : 'app'}>
      <header className="mobile-bar">
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={navOpen}
          aria-controls="roadmap-nav"
          onClick={() => setNavOpen((open) => !open)}
        >
          <span className="menu-toggle-bars" aria-hidden="true" />
          <span className="sr-only">{navOpen ? 'Close roadmap' : 'Open roadmap'}</span>
        </button>
        <div className="mobile-bar-copy">
          <button type="button" className="brand-home" onClick={goHome} aria-label="json2exam home">
            <img className="mobile-logo" src="/json2exam.png" alt="json2exam" />
          </button>
          <span>{mobileTitle}</span>
        </div>
        <span className="mobile-bar-spacer" aria-hidden="true" />
      </header>

      <button
        type="button"
        className="nav-backdrop"
        aria-label="Close roadmap"
        tabIndex={navOpen ? 0 : -1}
        aria-hidden={!navOpen}
        onClick={() => setNavOpen(false)}
      />

      <nav id="roadmap-nav" aria-label="Roadmap">
        <div className="brand">
          <div className="brand-row">
            <h1>
              <button type="button" className="brand-home" onClick={goHome} aria-label="json2exam home">
                <img className="brand-logo" src="/json2exam.png" alt="json2exam" />
              </button>
            </h1>
            <button type="button" className="nav-close" onClick={() => setNavOpen(false)}>
              Close
            </button>
          </div>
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
              const open = Boolean(needle) || expandedSectionId === item.id
              const panelId = `section-panel-${item.id}`
              return (
                <div key={item.id} className={open && !item.kind ? 'group is-open' : 'group'}>
                  <button
                    type="button"
                    className={view !== 'home' && item.id === sectionId ? 'section-toggle active' : 'section-toggle'}
                    aria-expanded={item.kind ? undefined : open}
                    aria-controls={item.kind ? undefined : panelId}
                    onClick={() => {
                      if (!item.kind && expandedSectionId === item.id && !needle) {
                        setExpandedSectionId(null)
                        return
                      }
                      openSection(item.id)
                    }}
                  >
                    <span className="section-label">
                      {item.kind ? null : <span className="section-caret" aria-hidden="true" />}
                      <span>{item.title}</span>
                    </span>
                    {item.kind ? null : (
                      <span className="section-count">{(item.problems || []).length}</span>
                    )}
                  </button>
                  {open && !item.kind ? (
                    <div id={panelId} className="section-panel">
                      {item.rows.map((problem) => (
                        <div
                          key={`${item.id}-${problem.id}`}
                          className={[
                            'problem-row',
                            view === 'problem' && problem.id === selected.id && item.id === sectionId ? 'active' : '',
                            checked[problem.id] ? 'checked' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          <input
                            type="checkbox"
                            className="problem-check"
                            checked={Boolean(checked[problem.id])}
                            onChange={() => toggleChecked(problem.id)}
                            aria-label={`Mark ${problem.shortTitle ?? problem.title} done`}
                          />
                          <button
                            type="button"
                            className="problem-open"
                            onClick={() => openProblem(problem.id, item.id)}
                          >
                            <span className="problem-id">{problem.id}</span>
                            <span className="problem-title">{problem.shortTitle ?? problem.title}</span>
                            <span className={`diff ${problem.difficulty.toLowerCase()}`}>
                              {difficultyMark(problem.difficulty)}
                            </span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </section>
        ))}
      </nav>

      <main>
        {view === 'home' ? (
          <HomePage onOpenSection={(id) => openSection(id, true)} />
        ) : null}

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
          />
        ) : null}

        {view === 'study-order' ? <StudyOrderPage onOpenSection={(id) => openSection(id)} /> : null}
        {view === 'study-habits' ? <StudyHabitsPage /> : null}

        {view === 'problem' ? (
          <>
            <header className="problem-header">
              <p className="eyebrow">
                {section.groupTitle} · {section.title} · {selected.difficulty} · {sectionConcept || selected.concept}
              </p>
              <div className="problem-title-row">
                <input
                  type="checkbox"
                  className="problem-check"
                  checked={Boolean(checked[selected.id])}
                  onChange={() => toggleChecked(selected.id)}
                  aria-label={`Mark ${selected.title} done`}
                />
                <h1>
                  {selected.id}. {selected.title}
                </h1>
              </div>
              <p className="summary">{selected.summary}</p>
              {section.note ? <p className="example-notes">{section.note}</p> : null}
              <div className="header-actions">
                <a href={selected.url} target="_blank" rel="noreferrer">
                  View on LeetCode ↗
                </a>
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
