import {
  PRACTICE_TEST,
  SCORE_BANDS,
  SCORE_RUBRIC,
  SORT_TABLE,
  STUDY_HABITS,
  STUDY_ORDER,
} from '../data/roadmap.js'

export function SortTable() {
  return (
    <div className="info-table-wrap">
      <table className="info-table">
        <thead>
          <tr>
            <th>Sorting Algorithm</th>
            <th>Average Time</th>
            <th>Worst Time</th>
            <th>Auxiliary Space</th>
          </tr>
        </thead>
        <tbody>
          {SORT_TABLE.map((row) => (
            <tr key={row[0]}>
              {row.map((cell) => (
                <td key={cell}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="example-notes">
        These space complexities assume typical array-based implementations. Counting sort&apos;s k is the range of possible values.
      </p>
    </div>
  )
}

export function PracticeTestPage({ problemsById, scores, onScore, onOpenProblem, done }) {
  const total = PRACTICE_TEST.reduce((sum, row, index) => sum + (Number(scores[index]) || 0), 0)

  return (
    <div className="info-page">
      <header className="problem-header">
        <p className="eyebrow">Practice · 40 questions</p>
        <h1>Practice Test</h1>
        <p className="summary">
          A cumulative coding assessment. There are no solutions on this page, so you can check whether you recognize the technique yourself.
        </p>
        <p className="progress">Score {total} / 200</p>
      </header>

      <div className="practice-cards">
        {PRACTICE_TEST.map(([id, title, variant], index) => {
          const problem = problemsById[id]
          return (
            <article key={`${id}-${variant || index}`} className="practice-card">
              <div className="practice-card-top">
                <span>Q{index + 1}</span>
                <span>{id}</span>
                <span>{problem ? problem.difficulty[0] : ''}</span>
                <span>{done[id] ? 'Done' : 'Open'}</span>
              </div>
              <button type="button" className="text-link" onClick={() => onOpenProblem(id, variant)}>
                {title}
              </button>
              <label className="practice-card-score">
                Score
                <select
                  value={scores[index] ?? ''}
                  onChange={(event) => onScore(index, event.target.value)}
                  aria-label={`Score for question ${index + 1}`}
                >
                  <option value="">–</option>
                  {[0, 1, 2, 3, 4, 5].map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
            </article>
          )
        })}
      </div>

      <div className="info-table-wrap practice-table">
        <table className="info-table">
          <thead>
            <tr>
              <th>#</th>
              <th>LeetCode</th>
              <th>Problem</th>
              <th>Difficulty</th>
              <th>Done</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {PRACTICE_TEST.map(([id, title, variant], index) => {
              const problem = problemsById[id]
              return (
                <tr key={`${id}-${variant || index}`}>
                  <td>{index + 1}</td>
                  <td>{id}</td>
                  <td>
                    <button type="button" className="text-link" onClick={() => onOpenProblem(id, variant)}>
                      {title}
                    </button>
                  </td>
                  <td>{problem ? problem.difficulty[0] : ''}</td>
                  <td>{done[id] ? '☑' : '☐'}</td>
                  <td>
                    <select
                      value={scores[index] ?? ''}
                      onChange={(event) => onScore(index, event.target.value)}
                      aria-label={`Score for question ${index + 1}`}
                    >
                      <option value="">–</option>
                      {[0, 1, 2, 3, 4, 5].map((value) => (
                        <option key={value} value={value}>{value}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <section className="block">
        <h2>Practice Test Scoring</h2>
        <p className="approach">Give yourself a maximum of five points for each problem.</p>
        <div className="info-table-wrap">
          <table className="info-table">
            <thead>
              <tr>
                <th>Points</th>
                <th>Criteria</th>
              </tr>
            </thead>
            <tbody>
              {SCORE_RUBRIC.map(([points, criteria]) => (
                <tr key={points}>
                  <td>{points}</td>
                  <td>{criteria}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="block">
        <h2>Score bands</h2>
        <div className="info-table-wrap">
          <table className="info-table">
            <thead>
              <tr>
                <th>Total Score</th>
                <th>Understanding</th>
              </tr>
            </thead>
            <tbody>
              {SCORE_BANDS.map(([range, label]) => (
                <tr key={range}>
                  <td>{range}</td>
                  <td>{label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="example-notes">This is a proposed self-assessment rubric, not an official measure of interview readiness.</p>
      </section>
    </div>
  )
}

export function StudyOrderPage({ onOpenSection }) {
  return (
    <div className="info-page">
      <header className="problem-header">
        <p className="eyebrow">Practice</p>
        <h1>Recommended Study Order</h1>
        <p className="summary">Work through the roadmap in this order, starting with linked lists and stacks.</p>
      </header>
      <div className="info-table-wrap">
        <table className="info-table">
          <thead>
            <tr>
              <th>Phase</th>
              <th>Topic</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {STUDY_ORDER.map(([phase, topic, priority, sectionId]) => (
              <tr key={phase}>
                <td>{phase}</td>
                <td>
                  <button type="button" className="text-link" onClick={() => onOpenSection(sectionId)}>
                    {topic}
                  </button>
                </td>
                <td>{priority}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function StudyHabitsPage() {
  return (
    <div className="info-page">
      <header className="problem-header">
        <p className="eyebrow">Practice</p>
        <h1>Study Habits</h1>
        <p className="summary">
          Distinguish recognizing a solution from independently producing one. Drawing pointers and tracing each iteration is the habit to carry into trees, graphs, and sorting.
        </p>
      </header>
      <section className="block">
        <h2>Before marking a problem complete</h2>
        <ol className="habit-list">
          {STUDY_HABITS.map((habit) => (
            <li key={habit}>{habit}</li>
          ))}
        </ol>
      </section>
      <p className="approach">
        Being able to independently solve, modify, and explain 100 well-selected problems is more valuable than memorizing 500 solutions.
      </p>
    </div>
  )
}
