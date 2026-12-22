import { clamp } from '~/scenery/math'
import type { World } from '~/scenery/world'

export interface Point {
  x: number
  y: number
}

/** A text block, grown by the size of his body: his feet must stay outside. */
interface Wall {
  left: number
  right: number
  top: number
  bottom: number
}

/** The page seen as ground to walk on. All positions are where his feet are, in page coordinates. */
export interface Land {
  world: World
  /** Size of the drawing on screen, 1 = 140 x 170 px */
  scale: number
  top(x: number): number
  bottom: number
  left: number
  right: number
  isOpen(x: number, y: number): boolean
  /** True when a tree or a house would stand in front of him */
  isHidden(x: number, y: number): boolean
  /** The open place closest to a point */
  openNear(x: number, y: number): Point
  /** Way points from one place to another, around the text */
  route(from: Point, to: Point): Point[]
}

const BODY_WIDTH = 60
const BODY_HEIGHT = 158
const MAX_CORNERS = 6

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const isInside = (w: Wall, p: Point) => p.x > w.left && p.x < w.right && p.y > w.top && p.y < w.bottom

/** Clips the line a → b against the box */
function crosses(w: Wall, a: Point, b: Point) {
  let from = 0
  let to = 1
  for (const [start, delta, min, max] of [
    [a.x, b.x - a.x, w.left, w.right],
    [a.y, b.y - a.y, w.top, w.bottom],
  ] as const) {
    if (Math.abs(delta) < 1e-6) {
      if (start <= min || start >= max) return false
      continue
    }
    const t0 = (min - start) / delta
    const t1 = (max - start) / delta
    from = Math.max(from, Math.min(t0, t1))
    to = Math.min(to, Math.max(t0, t1))
  }
  return from < to
}

export function surveyLand(world: World, scale: number): Land {
  const { layout, waterfall, river } = world
  const half = (BODY_WIDTH / 2) * scale
  const pad = layout.compact ? 6 : 16
  const left = half + 4
  const right = layout.width - half - 4
  const bottom = river.top - 14
  const top = (x: number) => world.summitAt(x) + 14

  const walls = layout.slots.map((s): Wall => ({
    left: s.left - half - pad,
    right: s.right + half + pad,
    top: s.contentTop - pad,
    bottom: s.contentBottom + BODY_HEIGHT * scale + pad,
  }))

  const inWater = (x: number, y: number) =>
    !!waterfall &&
    Math.abs(x - waterfall.x) < waterfall.width * 1.6 &&
    y > waterfall.top - 20 &&
    y < waterfall.bottom + waterfall.width * 0.9

  const isOpen = (x: number, y: number) =>
    x >= left && x <= right && y >= top(x) && y <= bottom && !inWater(x, y) && !walls.some((w) => isInside(w, { x, y }))

  const props = world.hills.flatMap((hill) => hill.props)
  const isHidden = (x: number, y: number) =>
    props.some((p) => {
      const reach = p.sprite.width * p.scale * 0.32 + half
      return p.y > y && p.y - p.foot * p.scale < y && Math.abs(p.x - x) < reach
    })

  /** Shortest way out of a text block, sideways if there is room */
  function exit(w: Wall, p: Point): Point {
    const options: Point[] = [
      { x: w.left - 1, y: p.y },
      { x: w.right + 1, y: p.y },
      { x: p.x, y: w.top - 1 },
      { x: p.x, y: w.bottom + 1 },
    ].filter((o) => o.x >= left && o.x <= right && o.y >= top(o.x) && o.y <= bottom)
    return options.sort((a, b) => distance(a, p) - distance(b, p))[0] ?? p
  }

  function openNear(x: number, y: number): Point {
    const cx = clamp(x, left, right)
    let best: Point | null = null
    let bestCost = Infinity
    const cy = clamp(y, top(cx), bottom)
    for (let dy = 0; dy <= layout.viewport; dy += 36) {
      // Rows only get further away from here on
      if (dy * 2.5 > bestCost) break
      for (const oy of dy ? [cy + dy, cy - dy] : [cy]) {
        for (let ox = left; ox <= right; ox += 18) {
          const cost = Math.abs(ox - cx) + dy * 2.5
          if (cost < bestCost && isOpen(ox, oy)) {
            best = { x: ox, y: oy }
            bestCost = cost
          }
        }
      }
    }
    return best ?? { x: cx, y: cy }
  }

  function route(from: Point, to: Point): Point[] {
    const path: Point[] = []
    let at = from
    const startWall = walls.find((w) => isInside(w, from))
    const endWall = walls.find((w) => isInside(w, to))
    // Short hops, and straight down the lantern column, which holds no text
    if (startWall && startWall === endWall && (distance(from, to) < 90 || Math.abs(from.x - to.x) < 24)) return [to]
    if (startWall) path.push((at = exit(startWall, from)))
    const goal = endWall ? exit(endWall, to) : to

    for (let i = 0; i < MAX_CORNERS; i++) {
      const wall = walls.filter((w) => crosses(w, at, goal)).sort((a, b) => Math.abs(a.top - at.y) - Math.abs(b.top - at.y))[0]
      if (!wall) break
      const here = at
      const corners: Point[] = [
        { x: wall.left - 1, y: wall.top - 1 },
        { x: wall.right + 1, y: wall.top - 1 },
        { x: wall.left - 1, y: wall.bottom + 1 },
        { x: wall.right + 1, y: wall.bottom + 1 },
      ].filter((c) => c.x >= left && c.x <= right && distance(c, here) > 2 && !crosses(wall, here, c))
      const best = corners.sort((a, b) => distance(here, a) + distance(a, goal) - distance(here, b) - distance(b, goal))[0]
      // Boxed in: a quick dash across the text is better than being stuck
      if (!best || path.some((p) => distance(p, best) < 2)) break
      path.push((at = best))
    }
    if (endWall) path.push(goal)
    path.push(to)
    return path
  }

  return { world, scale, top, bottom, left, right, isOpen, isHidden, openNear, route }
}
