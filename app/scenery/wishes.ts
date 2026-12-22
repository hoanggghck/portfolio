import { slotOf } from './layout'
import { between, clamp, createRng } from './math'
import { toneAt } from './palette'
import type { Creature } from './wildlife'
import { gustAt } from './wind'
import type { World } from './world'

interface Wish {
  x: number
  y: number
  size: number
  phase: number
  age: number
}

const LIFE = 17
const EVERY = 3.4
const LIMIT = 14

/** Paper lanterns that rise from the village at night, and from wherever the visitor taps. */
export function createWishes(world: World): Creature {
  const { width, viewport, compact } = world.layout
  const text = slotOf(world.layout, 'contact')
  const rng = createRng(1507)
  let wishes: Wish[] = []
  let untilNext = 0

  const release = (x: number, y: number) => {
    if (wishes.length >= LIMIT) wishes.shift()
    wishes.push({ x, y, size: between(rng, 0.75, 1.15) * (compact ? 0.75 : 1), phase: rng() * 9, age: 0 })
  }

  /** Lanterns go out before they reach the text, so it stays readable */
  const clearOfText = (w: Wish) =>
    w.x > text.left - 40 && w.x < text.right + 40 && w.y > text.contentTop - 60 ? clamp((w.y - text.contentBottom - 40) / 110, 0, 1) : 1

  return {
    update({ dt, time, scroll }) {
      untilNext -= dt
      const isNear = scroll + viewport > world.gate.y - viewport * 0.4
      if (isNear && untilNext <= 0) {
        untilNext = EVERY
        const x = compact ? between(rng, width * 0.1, width * 0.9) : between(rng, text.right + 60, width - 50)
        release(x, world.gate.y - between(rng, 10, 70))
      }
      for (const w of wishes) {
        w.age += dt
        w.y -= 34 * dt * (0.8 + w.size * 0.3)
        w.x += (Math.sin(time * 0.7 + w.phase) * 9 + gustAt(time, w.x) * 60) * dt
      }
      wishes = wishes.filter((w) => w.age < LIFE)
    },

    draw(ctx, { scroll, time }) {
      for (const w of wishes) {
        const y = w.y - scroll
        const alpha = Math.min(1, w.age * 1.6, (LIFE - w.age) / 4) * clearOfText(w)
        if (alpha <= 0.01 || y < -60 || y > viewport + 60) continue
        ctx.save()
        ctx.globalAlpha = alpha
        ctx.translate(w.x, y)
        ctx.rotate(Math.sin(time * 0.9 + w.phase) * 0.08)
        ctx.scale(w.size, w.size)
        const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 46)
        halo.addColorStop(0, 'rgb(255 190 96 / 0.5)')
        halo.addColorStop(1, 'rgb(255 190 96 / 0)')
        ctx.fillStyle = halo
        ctx.fillRect(-46, -46, 92, 92)
        const paper = ctx.createLinearGradient(0, -16, 0, 14)
        paper.addColorStop(0, '#e8743a')
        paper.addColorStop(1, '#ffe0a0')
        ctx.fillStyle = paper
        ctx.beginPath()
        ctx.moveTo(-8, 13)
        ctx.quadraticCurveTo(-15, -6, -10, -14)
        ctx.quadraticCurveTo(0, -20, 10, -14)
        ctx.quadraticCurveTo(15, -6, 8, 13)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#fff3cf'
        ctx.beginPath()
        ctx.ellipse(0, 11, 4, 3 + Math.sin(time * 9 + w.phase), 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    },

    touch(x, y) {
      if (y < world.river.top && toneAt(world.stops, y).night > 0.75) release(x, y)
    },
  }
}
