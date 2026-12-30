import { formatLevelOrder, layoutTree } from '../tree.js'

const GAP_X = 52
const PAD = 28
const RADIUS = 18

function highlightClass(label) {
  if (label === 'p' || label === 'q') return 'target'
  if (label === 'LCA') return 'lca'
  if (label === 'swapped') return 'swapped'
  return ''
}

export default function TreeView({ name, values, highlight = {} }) {
  const layout = layoutTree(values)
  const hasLabels = Object.keys(highlight).length > 0
  const gapY = hasLabels ? 88 : 64
  const width = Math.max(160, PAD * 2 + Math.max(layout.cols - 1, 0) * GAP_X)
  const height = PAD * 2 + Math.max(layout.rows - 1, 0) * gapY + (hasLabels ? 22 : 0)

  return (
    <figure className="tree-card">
      <figcaption>
        {name} = {formatLevelOrder(values)}
      </figcaption>
      {layout.nodes.length === 0 ? (
        <p className="empty-tree">empty tree</p>
      ) : (
        <svg
          className="tree-svg"
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label={`${name} binary tree`}
        >
          {layout.edges.map(([from, to]) => (
            <line
              key={`${from.x}-${from.y}-${to.x}-${to.y}`}
              x1={PAD + from.x * GAP_X}
              y1={PAD + from.y * gapY}
              x2={PAD + to.x * GAP_X}
              y2={PAD + to.y * gapY}
            />
          ))}
          {layout.nodes.map((node) => {
            const label = highlight[String(node.val)]
            const cx = PAD + node.x * GAP_X
            const cy = PAD + node.y * gapY
            return (
              <g key={`${node.x}-${node.y}-${node.val}`}>
                <circle
                  className={highlightClass(label)}
                  cx={cx}
                  cy={cy}
                  r={RADIUS}
                />
                <text x={cx} y={cy + 1}>
                  {node.val}
                </text>
                {label ? (
                  <text className="node-label" x={cx} y={cy + RADIUS + 14}>
                    {label}
                  </text>
                ) : null}
              </g>
            )
          })}
        </svg>
      )}
    </figure>
  )
}
