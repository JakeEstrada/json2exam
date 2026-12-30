export function buildTree(values) {
  if (!values?.length || values[0] == null) return null

  const root = { val: values[0], left: null, right: null }
  const queue = [root]
  let i = 1

  while (queue.length && i < values.length) {
    const node = queue.shift()

    if (i < values.length && values[i] != null) {
      node.left = { val: values[i], left: null, right: null }
      queue.push(node.left)
    }
    i += 1

    if (i < values.length && values[i] != null) {
      node.right = { val: values[i], left: null, right: null }
      queue.push(node.right)
    }
    i += 1
  }

  return root
}

export function layoutTree(values) {
  const root = buildTree(values)
  if (!root) {
    return { nodes: [], edges: [], cols: 0, rows: 0 }
  }

  let cursor = 0
  const nodes = []

  function place(node, depth) {
    if (!node) return null
    const left = place(node.left, depth + 1)
    const current = {
      val: node.val,
      x: cursor,
      y: depth,
      left,
      right: null,
    }
    cursor += 1
    current.right = place(node.right, depth + 1)
    nodes.push(current)
    return current
  }

  const placed = place(root, 0)
  const edges = []

  function collect(node) {
    if (!node) return
    if (node.left) edges.push([node, node.left])
    if (node.right) edges.push([node, node.right])
    collect(node.left)
    collect(node.right)
  }

  collect(placed)

  return {
    nodes,
    edges,
    cols: Math.max(...nodes.map((node) => node.x)) + 1,
    rows: Math.max(...nodes.map((node) => node.y)) + 1,
  }
}

export function formatLevelOrder(values) {
  return `[${values.map((value) => (value == null ? 'null' : value)).join(', ')}]`
}
