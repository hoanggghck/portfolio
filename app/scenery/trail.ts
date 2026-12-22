import type { PageLayout } from './layout'
import { clamp, createRng, lerp, smoothstep } from './math'

const STEP = 8

export interface TrailPoint {
  x: number
  /** How far the trail moves sideways per pixel down */
  slope: number
}

export interface Trail {
  startY: number
  endY: number
  width: number
  /** Outer strip kept free for the waterfall on wide screens */
  waterfallX: number
  path: Path2D
  slabs: Path2D
  at(y: number): TrailPoint
}

/** Builds the winding stone path. x is a function of y, so scrolling maps straight onto it. */
export function buildTrail(layout: PageLayout): Trail {
  const { width, height, viewport, compact, slots } = layout
  // On phones the pavilion sits under the first text block, however tall that is
  const startY = compact ? Math.max(viewport * 0.78, slots[0]!.contentBottom + 164) : viewport * 0.67
  const endY = height - viewport * 0.35
  const trailWidth = compact ? 26 : 44
  const waterfallX = 190

  const lanes = slots.map((slot) => {
    if (compact) return { slot, x: width - 40, swing: 9 }
    const reserve = slot.id === 'about' ? waterfallX : 0
    const [from, to] = slot.side === 'left' ? [slot.right, width] : [reserve, slot.left]
    return { slot, x: (from + to) / 2, swing: clamp((to - from) / 2 - 90, 20, 130) }
  })

  const startX = compact ? width * 0.62 : lanes[0]!.x
  const endX = compact ? width * 0.6 : lanes.at(-1)!.x
  const wave = compact ? 420 : 760

  const xAt = (y: number) => {
    let x = lanes[0]!.x
    let swing = lanes[0]!.swing
    for (let i = 1; i < lanes.length; i++) {
      const t = smoothstep(lanes[i - 1]!.slot.contentBottom + 30, lanes[i]!.slot.contentTop - 30, y)
      x = lerp(x, lanes[i]!.x, t)
      swing = lerp(swing, lanes[i]!.swing, t)
    }
    const ends = smoothstep(startY, startY + 260, y) * (1 - smoothstep(endY - 320, endY, y))
    x += Math.sin((y - startY) / wave * Math.PI * 2) * swing * ends
    x = lerp(startX, x, smoothstep(startY, (compact ? slots[1]!.contentTop : startY + 300) - 40, y))
    return lerp(x, endX, smoothstep(endY - viewport * 0.3, endY - 20, y))
  }

  const count = Math.ceil((endY - startY) / STEP) + 1
  const xs = Float32Array.from({ length: count + 1 }, (_, i) => xAt(startY + i * STEP))

  const at = (y: number): TrailPoint => {
    const p = clamp((y - startY) / STEP, 0, count - 1)
    const i = Math.floor(p)
    const x0 = xs[i]!
    const x1 = xs[i + 1]!
    return { x: lerp(x0, x1, p - i), slope: (x1 - x0) / STEP }
  }

  const path = new Path2D()
  for (let y = startY; y <= endY; y += STEP) path.lineTo(at(y).x, y)

  // Stone slabs, spaced by distance walked so bends look even
  const slabs = new Path2D()
  const rng = createRng(77)
  const gap = trailWidth * 0.62
  let walked = 0
  for (let y = startY; y < endY; y += 2) {
    const { x, slope } = at(y)
    walked += 2 * Math.hypot(1, slope)
    if (walked < gap) continue
    walked = 0
    const length = Math.hypot(1, slope)
    const [tx, ty] = [slope / length, 1 / length]
    const half = trailWidth * (0.27 + rng() * 0.08)
    const deep = trailWidth * (0.15 + rng() * 0.04)
    const side = (rng() - 0.5) * trailWidth * 0.14
    const cx = x - ty * side
    const cy = y + tx * side
    const corner = (u: number, v: number): [number, number] => [
      cx - ty * u * half + tx * v * deep,
      cy + tx * u * half + ty * v * deep,
    ]
    const points = [corner(-1, -0.7), corner(-0.75, -1), corner(0.8, -1), corner(1, -0.5), corner(0.9, 0.8), corner(0.6, 1), corner(-0.85, 1), corner(-1, 0.4)]
    points.forEach(([px, py], i) => (i ? slabs.lineTo(px, py) : slabs.moveTo(px, py)))
    slabs.closePath()
  }

  return { startY, endY, width: trailWidth, waterfallX, path, slabs, at }
}
