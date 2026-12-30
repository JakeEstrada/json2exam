export default function ArrayView({ name, values }) {
  const items = Array.isArray(values) ? values : []

  return (
    <figure className="list-card">
      <figcaption>
        {name} = [{items.map((value) => (value == null ? 'null' : String(value))).join(', ')}]
      </figcaption>
      {items.length === 0 ? (
        <p className="empty-tree">empty array</p>
      ) : (
        <div className="array-row" role="img" aria-label={`${name} array`}>
          {items.map((value, index) => (
            <div key={`${name}-${index}`} className="array-cell">
              <span className="array-index">{index}</span>
              <span className="array-value">{value == null ? 'null' : String(value)}</span>
            </div>
          ))}
        </div>
      )}
    </figure>
  )
}
