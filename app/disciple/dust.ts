import { css, toneAt } from '~/scenery/palette'
import type { World } from '~/scenery/world'

interface Puff {
  /** Page coordinates: dust stays where it was kicked up */
  x: number
  y: number
  vx: number
  size: number
  age: number
}

const LIFE = 0.55
const SPACING = 34

export interface Dust {
  /** Call every frame he runs; it decides when a step raises dust */
  kick(x: number, y: number, vx: number, vy: number, scale: number, dt: number): void
  draw(ctx: CanvasRenderingContext2D, world: World, scroll: number, dt: number): void
}

/** Small clouds behind his heels when he is in a hurry. */
export function createDust(): Dust {
  let puffs: Puff[] = []
  let walked = 0
  return {
    kick(x, y, vx, vy, scale, dt) {
      walked += Math.hypot(vx, vy) * dt
      if (walked < SPACING) return
      walked = 0
      puffs.push({ x: x + (Math.random() - 0.5) * 18 * scale, y: y - 2, vx: -vx * 0.08, size: (6 + Math.random() * 6) * scale, age: 0 })
    },
    draw(ctx, world, scroll, dt) {
      if (!puffs.length) return
      for (const p of puffs) {
        p.age += dt
        p.x += p.vx * dt
        const t = Math.min(1, p.age / LIFE)
        ctx.fillStyle = css(toneAt(world.stops, p.y).trail, 0.75 * (1 - t))
        ctx.beginPath()
        ctx.arc(p.x, p.y - scroll - t * 12, p.size * (0.6 + t * 1.1), 0, Math.PI * 2)
        ctx.fill()
      }
      puffs = puffs.filter((p) => p.age < LIFE)
    },
  }
}
