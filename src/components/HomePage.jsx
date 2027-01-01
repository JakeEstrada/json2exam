import { ROADMAP_GROUPS } from '../data/roadmap.js'

export default function HomePage({ onOpenSection }) {
  return (
    <div className="home-page">
      <header className="home-hero">
        <img className="home-logo" src="/json2exam.png" alt="json2exam" />
        <p className="eyebrow">Study roadmap</p>
        <h1>json2exam</h1>
        <p className="summary">
          Pick a section to study examples, approaches, and solutions in Python3, C++, and JavaScript.
        </p>
      </header>

      {ROADMAP_GROUPS.map((group) => (
        <section key={group.id} className="home-group">
          <h2>{group.title}</h2>
          <div className="home-grid">
            {group.sections.map((section) => {
              const count = (section.problems || []).length
              return (
                <button
                  key={section.id}
                  type="button"
                  className="home-card"
                  onClick={() => onOpenSection(section.id)}
                >
                  <span className="home-card-title">{section.title}</span>
                  <span className="home-card-meta">
                    {section.kind ? 'Open' : `${count} problem${count === 1 ? '' : 's'}`}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
