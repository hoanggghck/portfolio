import { between, createRng } from './math'
import { css, mix, type Rgb, type Tone } from './palette'
import { bake, lobes, type Sprite } from './shapes'

export type PlantKind = 'pine' | 'fir' | 'blossom' | 'bamboo'
export const PLANT_VARIANTS = 3

type Painter = (ctx: CanvasRenderingContext2D, tone: Tone, seed: number) => void

const WIDTH = 200
const HEIGHT = 220
const FOOT = 212

const WHITE: Rgb = [255, 255, 255]
const PINK: Rgb = [246, 168, 182]

function trunk(ctx: CanvasRenderingContext2D, points: [number, number][], from: number, to: number, color: string) {
  ctx.strokeStyle = color
  ctx.lineCap = 'round'
  for (let i = 1; i < points.length; i++) {
    ctx.lineWidth = from + ((to - from) * i) / points.length
    ctx.beginPath()
    ctx.moveTo(...points[i - 1]!)
    ctx.lineTo(...points[i]!)
    ctx.stroke()
  }
}

/** Mountain pine: bent trunk, flat pads of needles. */
const pine: Painter = (ctx, tone, seed) => {
  const rng = createRng(seed)
  const lean = between(rng, -34, 34)
  const spine: [number, number][] = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8
    return [100 + Math.sin(t * 2.6) * lean + t * lean * 0.4, FOOT - t * 158]
  })
  trunk(ctx, spine, 11, 3, css(tone.trunk))
  const pads = 5
  for (let i = 0; i < pads; i++) {
    const t = 0.36 + (i / (pads - 1)) * 0.64
    const [sx, sy] = spine[Math.round(t * 8)]!
    const side = i % 2 ? 1 : -1
    const width = (1.15 - t * 0.62) * between(rng, 92, 112)
    const cx = sx + (i === pads - 1 ? 0 : side * width * 0.3)
    ctx.strokeStyle = css(tone.trunk)
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(sx, sy + 8)
    ctx.quadraticCurveTo((sx + cx) / 2, sy + 6, cx, sy)
    ctx.stroke()
    const height = width * 0.27
    const fill = ctx.createLinearGradient(0, sy - height, 0, sy + 6)
    fill.addColorStop(0, css(tone.treeMid))
    fill.addColorStop(1, css(tone.treeDark))
    ctx.fillStyle = fill
    ctx.fill(lobes(cx, sy + 4, width, height, 6, rng))
    ctx.strokeStyle = css(mix(tone.treeMid, WHITE, 0.35), 0.55)
    ctx.lineWidth = 1.2
    for (let n = 0; n < 7; n++) {
      const x = cx + (n / 6 - 0.5) * width * 0.66
      ctx.beginPath()
      ctx.moveTo(x, sy - height * 0.3)
      ctx.lineTo(x + (n - 3) * 1.4, sy - height * 0.72)
      ctx.stroke()
    }
  }
}

/** Tall fir with drooping tiers. */
const fir: Painter = (ctx, tone, seed) => {
  const rng = createRng(seed)
  trunk(ctx, [[100, FOOT], [100, 150]], 8, 6, css(tone.trunk))
  const tiers = 6
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1)
    const y = 192 - t * 138
    const half = (1 - t * 0.74) * between(rng, 44, 50)
    const top = y - 46 + t * 12
    const fill = ctx.createLinearGradient(0, top, 0, y)
    fill.addColorStop(0, css(mix(tone.treeDark, tone.treeMid, 0.35)))
    fill.addColorStop(1, css(mix(tone.treeDark, tone.treeMid, 0.75 + t * 0.25)))
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.moveTo(100, top)
    ctx.quadraticCurveTo(100 + half * 0.35, y - 14, 100 + half, y)
    ctx.quadraticCurveTo(100 + half * 0.5, y + 1, 100 + half * 0.36, y - 5)
    ctx.quadraticCurveTo(100, y + 7, 100 - half * 0.36, y - 5)
    ctx.quadraticCurveTo(100 - half * 0.5, y + 1, 100 - half, y)
    ctx.quadraticCurveTo(100 - half * 0.35, y - 14, 100, top)
    ctx.fill()
  }
}

/** Blossom tree in the morning; the same tree turns to maple in the golden hour. */
const blossom: Painter = (ctx, tone, seed) => {
  const rng = createRng(seed)
  const color = css(tone.trunk)
  trunk(ctx, [[100, FOOT], [96, 178], [104, 148], [98, 118]], 12, 6, color)
  const tips: [number, number][] = [[56, 104], [78, 74], [108, 62], [138, 82], [152, 112], [100, 100]]
  for (const [x, y] of tips) trunk(ctx, [[101, 148], [(x + 101) / 2, (y + 142) / 2 - 6], [x, y]], 6, 2, color)
  const isGreen = tone.treeMid[1] > tone.treeMid[0]
  const isNight = tone.night > 0.7
  const base = isNight ? mix(PINK, tone.treeMid, 0.66) : isGreen ? PINK : tone.treeMid
  const shade = isNight ? mix(PINK, tone.treeDark, 0.8) : isGreen ? mix(PINK, tone.petal, 0.7) : mix(tone.treeDark, tone.treeMid, 0.35)
  for (const [x, y] of tips) {
    const width = between(rng, 62, 84)
    const fill = ctx.createLinearGradient(0, y - 34, 0, y + 16)
    fill.addColorStop(0, css(mix(base, WHITE, tone.night > 0.5 ? 0 : 0.35)))
    fill.addColorStop(1, css(shade))
    ctx.fillStyle = fill
    ctx.fill(lobes(x, y + 14, width, 42, 7, rng))
  }
  ctx.fillStyle = css(mix(base, WHITE, tone.night > 0.5 ? 0.1 : 0.7), 0.85)
  for (let i = 0; i < 46; i++) {
    const [x, y] = tips[i % tips.length]!
    ctx.beginPath()
    ctx.arc(x + between(rng, -30, 30), y + between(rng, -22, 10), between(rng, 1.4, 3), 0, Math.PI * 2)
    ctx.fill()
  }
}

const bamboo: Painter = (ctx, tone, seed) => {
  const rng = createRng(seed)
  for (let s = 0; s < 6; s++) {
    const x = 58 + s * 17 + between(rng, -5, 5)
    const height = between(rng, 130, 196)
    const bend = between(rng, -16, 16)
    const stalk = mix(tone.treeDark, tone.treeMid, s % 2 ? 0.95 : 0.5)
    const px = (t: number) => x + bend * t * t
    ctx.strokeStyle = css(stalk)
    ctx.lineWidth = 5
    ctx.lineCap = 'butt'
    const joints = Math.round(height / 26)
    for (let j = 0; j < joints; j++) {
      ctx.beginPath()
      ctx.moveTo(px(j / joints), FOOT - (height * j) / joints)
      ctx.lineTo(px((j + 1) / joints), FOOT - (height * (j + 1)) / joints + 2)
      ctx.stroke()
    }
    ctx.fillStyle = css(mix(stalk, tone.treeMid, 0.6))
    for (let l = 0; l < 13; l++) {
      const t = between(rng, 0.45, 1)
      const dir = rng() > 0.5 ? 1 : -1
      const lx = px(t)
      const ly = FOOT - height * t
      const length = between(rng, 18, 30)
      ctx.beginPath()
      ctx.moveTo(lx, ly)
      ctx.quadraticCurveTo(lx + dir * length * 0.6, ly - 3, lx + dir * length, ly + length * 0.55)
      ctx.quadraticCurveTo(lx + dir * length * 0.35, ly + 9, lx, ly)
      ctx.fill()
    }
  }
}

const PAINTERS: Record<PlantKind, Painter> = { pine, fir, blossom, bamboo }

export interface PlantLibrary {
  get(kind: PlantKind, variant: number, tone: Tone, toneId: number): Sprite
}

/** Bakes each plant the first time it is needed. */
export function createPlantLibrary(): PlantLibrary {
  const cache = new Map<string, Sprite>()
  return {
    get(kind, variant, tone, toneId) {
      const key = `${kind}-${variant}-${toneId}`
      let sprite = cache.get(key)
      if (!sprite) {
        sprite = bake(WIDTH, HEIGHT, (ctx) => {
          // Grass around the foot, so the tree stands on the hill
          ctx.fillStyle = css(tone.treeDark, 0.28)
          ctx.beginPath()
          ctx.ellipse(100, FOOT, kind === 'bamboo' ? 62 : 30, 6, 0, 0, Math.PI * 2)
          ctx.fill()
          PAINTERS[kind](ctx, tone, 100 + variant * 17)
        })
        cache.set(key, sprite)
      }
      return sprite
    },
  }
}

export const PLANT_FOOT = FOOT
