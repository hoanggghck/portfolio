import { hitsText, slotOf } from './layout'
import { between, createRng } from './math'
import { toneAt } from './palette'
import type { Creature } from './wildlife'
import type { World } from './world'

interface Butterfly {
  homeX: number
  homeY: number
  x: number
  y: number
  vx: number
  vy: number
  size: number
  phase: number
  wing: string
  spot: string
}

const WINGS: [string, string][] = [
  ['#f2a33c', '#7a3a1c'],
  ['#5d9fd6', '#1d3f66'],
  ['#fbf3df', '#c96a4a'],
  ['#e8748a', '#7d2740'],
]
/** A pointer slower than this is a flower, a faster one is a threat */
const CALM_POINTER = 60

/** Butterflies circle a resting pointer and scatter from a moving one. */
export function createButterflies(world: World): Creature {
  const { layout } = world
  const { compact, width } = layout
  const rng = createRng(808)
  const swarm: Butterfly[] = []
  for (const id of ['about', 'skills', 'work'] as const) {
    const slot = slotOf(layout, id)
    let wanted = compact ? 2 : 4
    for (let i = 0; i < 60 && wanted; i++) {
      const x = between(rng, 20, width - 20)
      const y = between(rng, slot.top + 80, Math.min(slot.bottom, slot.top + 1500))
      if (hitsText(layout, x - 20, y - 20, x + 20, y + 20, 0)) continue
      const [wing, spot] = WINGS[Math.floor(rng() * WINGS.length)]!
      swarm.push({ homeX: x, homeY: y, x, y, vx: 0, vy: 0, size: between(rng, 0.8, 1.25) * (compact ? 0.8 : 1), phase: rng() * 10, wing, spot })
      wanted--
    }
  }

  return {
    update({ dt, time, scroll, pointer, viewport }) {
      const speed = Math.hypot(pointer.vx, pointer.vy)
      for (const b of swarm) {
        if (Math.abs(b.y - scroll - viewport / 2) > viewport) continue
        let goalX = b.homeX + Math.sin(time * 0.5 + b.phase) * 70
        let goalY = b.homeY + Math.sin(time * 0.83 + b.phase * 2) * 38
        if (pointer.active) {
          const dx = b.x - pointer.x
          const dy = b.y - (pointer.y + scroll)
          const away = Math.hypot(dx, dy) || 1
          if (speed < CALM_POINTER && away < 280) {
            goalX = pointer.x + Math.cos(time * 1.7 + b.phase) * 40
            goalY = pointer.y + scroll + Math.sin(time * 2.1 + b.phase) * 28 - 12
          } else if (speed >= CALM_POINTER && away < 130) {
            b.vx += (dx / away) * 900 * dt
            b.vy += (dy / away) * 900 * dt
          }
        }
        const flutter = Math.sin(time * 9 + b.phase) * 60
        b.vx += ((goalX - b.x) * 2 - b.vx * 2.2) * dt
        b.vy += ((goalY - b.y) * 2 - b.vy * 2.2 + flutter) * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
      }
    },

    draw(ctx, { scroll, time, viewport }) {
      for (const b of swarm) {
        const y = b.y - scroll
        if (y < -30 || y > viewport + 30 || toneAt(world.stops, b.y).night > 0.4) continue
        const open = 0.2 + 0.8 * Math.abs(Math.sin(time * 10 + b.phase))
        ctx.save()
        ctx.translate(b.x, y)
        ctx.rotate(Math.max(-0.7, Math.min(0.7, b.vx / 130)))
        ctx.scale(b.size, b.size)
        for (const side of [-1, 1]) {
          ctx.save()
          ctx.scale(side * open, 1)
          ctx.fillStyle = b.wing
          ctx.strokeStyle = b.spot
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.ellipse(6, -4, 7, 5, -0.6, 0, Math.PI * 2)
          ctx.ellipse(4.5, 4, 4.6, 3.6, 0.7, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
          ctx.restore()
        }
        ctx.fillStyle = '#12323a'
        ctx.beginPath()
        ctx.ellipse(0, 0, 1.2, 6, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    },
  }
}
