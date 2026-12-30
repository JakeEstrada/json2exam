export default function ListView({ name, values }) {
  const items = Array.isArray(values) ? values : []

  return (
    <figure className="list-card">
      <figcaption>
        {name} = [{items.map((value) => (value == null ? 'null' : value)).join(', ')}]
      </figcaption>
      {items.length === 0 ? (
        <p className="empty-tree">empty list</p>
      ) : (
        <div className="list-row" role="img" aria-label={`${name} linked list`}>
          {items.map((value, index) => (
            <div key={`${name}-${index}-${value}`} className="list-node-wrap">
              <span className="list-node">{value == null ? 'null' : value}</span>
              {index < items.length - 1 ? <span className="list-arrow">→</span> : <span className="list-arrow">→ null</span>}
            </div>
          ))}
        </div>
      )}
    </figure>
  )
}
