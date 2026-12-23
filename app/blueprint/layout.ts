import type { Blueprint, BlueprintNode } from '~/types/content'

export const WIDTH = 340
/** What fits on a page. Diagrams with few rows end up lower. */
const MAX_HEIGHT = 392

const COLUMN = WIDTH / 12
const NODE_HEIGHT = 46
/** Space on each side of a box */
const MARGIN = 5
/** Room above the first row and below the last for a frame */
const EDGE = 16
const MAX_GAP = 84

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export interface PlacedNode extends Box {
  node: BlueprintNode
  /** Outline with slightly uneven sides, as if drawn by hand */
  outline: string
}

export interface PlacedEdge {
  id: string
  from: string
  to: string
  line: string
  head: string
  /** Where a downward line starts and ends. Not set for lines within a row. */
  startX?: number
  endX?: number
}

export interface PlacedGroup extends Box {
  label: string
  labelX: number
  labelY: number
}

export interface Drawing {
  height: number
  nodes: PlacedNode[]
  edges: PlacedEdge[]
  groups: PlacedGroup[]
}

const round = (value: number) => Math.round(value * 10) / 10

/** A small, steady offset: the same box always gets the same hand */
function wobble(seed: string, index: number) {
  let hash = index * 131 + 7
  for (const letter of seed) hash = (hash * 31 + letter.charCodeAt(0)) % 9973
  return (hash / 9973 - 0.5) * 2.6
}

function outlineOf(id: string, { x, y, width: w, height: h }: Box) {
  const n = (value: number, index: number) => round(value + wobble(id, index))
  return [
    `M${n(x, 1)} ${n(y, 2)}`,
    `Q${n(x + w / 2, 3)} ${n(y, 4)} ${n(x + w, 5)} ${n(y, 6)}`,
    `Q${n(x + w, 7)} ${n(y + h / 2, 8)} ${n(x + w, 9)} ${n(y + h, 10)}`,
    `Q${n(x + w / 2, 11)} ${n(y + h, 12)} ${n(x, 13)} ${n(y + h, 14)}`,
    `Q${n(x, 15)} ${n(y + h / 2, 16)} ${n(x, 1)} ${n(y, 2)}Z`,
  ].join('')
}

const centre = (box: Box) => box.x + box.width / 2

/** Where a line meets a box when other lines leave from the same side: spread out, never crossing at the start */
function spread(box: Box, other: Box, others: Box[]) {
  const sorted = [...others].sort((a, b) => centre(a) - centre(b))
  return box.x + (box.width * (sorted.indexOf(other) + 1)) / (sorted.length + 1)
}

/** The point on a box that is closest to `x`, away from the corners */
const nearest = (box: Box, x: number) => Math.min(box.x + box.width - 12, Math.max(box.x + 12, x))

/** First place along a frame where the label fits between the lines that cross it */
function freeSpot(x: number, width: number, crossings: (number | undefined)[], label: string) {
  const needed = label.length * 6.4 + 12
  const stops = crossings.filter((stop) => stop !== undefined && stop > x && stop < x + width) as number[]
  let start = x + 3
  for (const stop of [...stops.sort((a, b) => a - b), x + width]) {
    if (stop - start >= needed) return start + 6
    start = stop
  }
  return null
}

export function layOut({ nodes, edges, groups = [] }: Blueprint): Drawing {
  const rows = Math.max(...nodes.map((node) => node.row)) + 1
  const gap = Math.min(MAX_GAP, (MAX_HEIGHT - 2 * EDGE - rows * NODE_HEIGHT) / (rows - 1))
  const rowTop = (row: number) => EDGE + row * (NODE_HEIGHT + gap)

  const boxes = new Map<string, PlacedNode>()
  for (const node of nodes) {
    const box = { x: node.col * COLUMN + MARGIN, y: rowTop(node.row), width: node.span * COLUMN - 2 * MARGIN, height: NODE_HEIGHT }
    boxes.set(node.id, { ...box, node, outline: outlineOf(node.id, box) })
  }
  const boxOf = (id: string) => {
    const box = boxes.get(id)
    if (!box) throw new Error(`The diagram has no box "${id}"`)
    return box
  }

  const isDown = ([from, to]: [string, string]) => boxOf(to).node.row > boxOf(from).node.row
  const down = edges.filter(isDown)

  const placedEdges = edges.map((edge): PlacedEdge => {
    const [from, to] = edge
    const a = boxOf(from)
    const b = boxOf(to)
    const id = `${from}-${to}`

    if (!isDown(edge)) {
      const y = round(a.y + a.height / 2)
      const start = round(a.x + a.width + 2)
      const end = round(b.x - 3)
      return { id, from, to, line: `M${start} ${y}H${end - 5}`, head: `M${end} ${y}l-7 -4v8Z` }
    }

    const targets = down.filter((e) => e[0] === from).map((e) => boxOf(e[1]))
    const sources = down.filter((e) => e[1] === to).map((e) => boxOf(e[0]))
    let x1 = spread(a, b, targets)
    let x2 = spread(b, a, sources)
    // A line that has a side to itself can move along it, which keeps it straight
    if (targets.length === 1 && sources.length === 1) x1 = nearest(a, nearest(b, centre(a)))
    else if (targets.length === 1) x1 = nearest(a, x2)
    if (sources.length === 1) x2 = nearest(b, x1)

    const y1 = round(a.y + a.height + 2)
    const y2 = round(b.y - 3)
    const bend = round((y2 - y1) * 0.5)
    const [sx, ex] = [round(x1), round(x2)]
    return {
      id,
      from,
      to,
      startX: sx,
      endX: ex,
      line: `M${sx} ${y1}C${sx} ${y1 + bend} ${ex} ${y2 - 5 - bend} ${ex} ${y2 - 5}`,
      head: `M${ex} ${y2}l-4 -7h8Z`,
    }
  })

  const placedGroups = groups.map(({ label, rows: [first, last], col, span }): PlacedGroup => {
    const x = col * COLUMN + 0.8
    const y = rowTop(first) - 11
    const width = span * COLUMN - 1.6
    const height = rowTop(last) + NODE_HEIGHT + 9 - y
    const above = placedEdges.filter((e) => boxOf(e.to).node.row === first).map((e) => e.endX)
    const below = placedEdges.filter((e) => boxOf(e.from).node.row === last).map((e) => e.startX)
    const onTop = freeSpot(x, width, above, label)
    const labelX = onTop ?? freeSpot(x, width, below, label) ?? x + 9
    return { label, x, y, width, height, labelX, labelY: onTop === null ? y + height + 3.5 : y + 3.5 }
  })

  const height = rowTop(rows - 1) + NODE_HEIGHT + EDGE
  return { height, nodes: [...boxes.values()], edges: placedEdges, groups: placedGroups }
}
