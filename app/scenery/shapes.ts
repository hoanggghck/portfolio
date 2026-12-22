import { between, type Rng } from './math'

export interface Sprite {
  image: HTMLCanvasElement
  width: number
  height: number
}

/** Draws something once and keeps it, so each frame only has to copy it. */
export function bake(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): Sprite {
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  const image = document.createElement('canvas')
  image.width = Math.ceil(width * scale)
  image.height = Math.ceil(height * scale)
  const ctx = image.getContext('2d')!
  ctx.scale(scale, scale)
  draw(ctx)
  return { image, width, height }
}

/** Flat-bottomed puff with rounded lobes. Used for clouds, pine pads and tree crowns. */
export function lobes(cx: number, baseY: number, width: number, height: number, count: number, rng: Rng) {
  const path = new Path2D()
  const points: [number, number][] = [[cx - width / 2, baseY]]
  for (let i = 1; i < count; i++) {
    const angle = Math.PI * (1 - i / count) + between(rng, -0.08, 0.08)
    const reach = between(rng, 0.88, 1.06)
    points.push([cx + (Math.cos(angle) * width * reach) / 2, baseY - Math.sin(angle) * height * reach])
  }
  points.push([cx + width / 2, baseY])
  path.moveTo(...points[0]!)
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!
    const [x1, y1] = points[i]!
    const bulge = 0.62
    const mx = (x0 + x1) / 2 + (y1 - y0) * bulge
    const my = (y0 + y1) / 2 - (x1 - x0) * bulge
    path.quadraticCurveTo(mx, my, x1, y1)
  }
  path.quadraticCurveTo(cx, baseY + height * 0.12, cx - width / 2, baseY)
  path.closePath()
  return path
}

/** Upswept temple roof. `y` is the height of the eaves. */
export function roof(cx: number, y: number, half: number, height: number) {
  const path = new Path2D()
  path.moveTo(cx - half, y - height * 0.22)
  path.quadraticCurveTo(cx - half * 0.5, y - height * 0.12, cx - half * 0.36, y - height)
  path.lineTo(cx + half * 0.36, y - height)
  path.quadraticCurveTo(cx + half * 0.5, y - height * 0.12, cx + half, y - height * 0.22)
  path.quadraticCurveTo(cx + half * 0.8, y + height * 0.12, cx + half * 0.6, y + height * 0.12)
  path.lineTo(cx - half * 0.6, y + height * 0.12)
  path.quadraticCurveTo(cx - half * 0.8, y + height * 0.12, cx - half, y - height * 0.22)
  path.closePath()
  return path
}
