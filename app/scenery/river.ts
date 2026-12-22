import { drawLantern } from './landmarks'
import { between, clamp, createRng } from './math'
import type { Creature } from './wildlife'
import type { World } from './world'

interface Koi {
  x: number
  y: number
  angle: number
  goalX: number
  goalY: number
  size: number
  phase: number
  patch: string
  /** Seconds it still hurries towards a tap */
  called: number
}

interface Ring {
  x: number
  y: number
  age: number
  size: number
}

interface Leap {
  x: number
  y: number
  side: 1 | -1
  t: number
  patch: string
}

const RING_LIFE = 2.2
const LEAP_EVERY = 6.5
const LEAP_WIDTH = 74
const LEAP_HEIGHT = 58
const INK = '#141b3b'

function drawSwimming(ctx: CanvasRenderingContext2D, koi: Koi, y: number, time: number) {
  const wag = Math.sin(time * (koi.called > 0 ? 11 : 5) + koi.phase)
  ctx.save()
  ctx.translate(koi.x, y)
  // Seen at a slant, so the fish is flatter than it is long
  ctx.scale(koi.size, koi.size * 0.62)
  ctx.rotate(koi.angle)
  ctx.globalAlpha = 0.9
  ctx.fillStyle = '#e9e3da'
  ctx.beginPath()
  ctx.moveTo(18, 0)
  ctx.quadraticCurveTo(6, -9, -12, wag * 2)
  ctx.lineTo(-24, -6 + wag * 8)
  ctx.quadraticCurveTo(-18, wag * 5, -24, 6 + wag * 8)
  ctx.lineTo(-12, wag * 2)
  ctx.quadraticCurveTo(6, 9, 18, 0)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(5, -8, 6, 2.4, -0.7, 0, Math.PI * 2)
  ctx.ellipse(5, 8, 6, 2.4, 0.7, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = koi.patch
  ctx.beginPath()
  ctx.ellipse(9, 0, 5, 4, 0, 0, Math.PI * 2)
  ctx.ellipse(-3, wag, 5.5, 3.4, 0.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawLeaping(ctx: CanvasRenderingContext2D, leap: Leap, y: number, size: number) {
  const { t, side } = leap
  const x = leap.x + side * (t - 0.5) * LEAP_WIDTH * size
  ctx.save()
  ctx.translate(x, y - Math.sin(t * Math.PI) * LEAP_HEIGHT * size)
  ctx.scale(side * size, size)
  ctx.rotate((t - 0.5) * 2.1)
  ctx.fillStyle = '#f6f1e6'
  ctx.beginPath()
  ctx.moveTo(17, 2)
  ctx.quadraticCurveTo(4, -11, -13, 0)
  ctx.lineTo(-24, -7)
  ctx.lineTo(-20, 1)
  ctx.lineTo(-25, 8)
  ctx.lineTo(-13, 3)
  ctx.quadraticCurveTo(4, 11, 17, 2)
  ctx.fill()
  ctx.fillStyle = leap.patch
  ctx.beginPath()
  ctx.ellipse(7, -3, 5, 3, 0.2, 0, Math.PI * 2)
  ctx.ellipse(-5, -2, 5, 3, -0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(12, 0, 1.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** Sampan with an old man, his straw hat and a lantern. */
function drawBoat(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, time: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  ctx.fillStyle = 'rgb(20 27 59 / 0.45)'
  ctx.beginPath()
  ctx.ellipse(0, 8, 62, 6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.rotate(Math.sin(time * 0.9) * 0.025)

  // Fishing rod, its line hangs into the water
  ctx.strokeStyle = '#b9a88a'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(38, -16)
  ctx.quadraticCurveTo(62, -40, 86, -42)
  ctx.stroke()
  ctx.lineWidth = 0.7
  ctx.beginPath()
  ctx.moveTo(86, -42)
  ctx.lineTo(87 + Math.sin(time) * 1.5, 10)
  ctx.stroke()

  // Old man: robe, beard, hat
  ctx.fillStyle = '#6f86b4'
  ctx.beginPath()
  ctx.moveTo(18, 0)
  ctx.quadraticCurveTo(20, -24, 29, -25)
  ctx.quadraticCurveTo(41, -20, 42, 0)
  ctx.fill()
  ctx.fillStyle = '#e8c7a0'
  ctx.beginPath()
  ctx.arc(31, -28, 5.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f0ece2'
  ctx.beginPath()
  ctx.moveTo(30, -26)
  ctx.lineTo(37, -26)
  ctx.lineTo(35, -15)
  ctx.fill()
  ctx.fillStyle = '#d3b06a'
  ctx.beginPath()
  ctx.moveTo(15, -29)
  ctx.quadraticCurveTo(28, -36, 31, -43)
  ctx.quadraticCurveTo(35, -36, 47, -29)
  ctx.quadraticCurveTo(31, -25, 15, -29)
  ctx.fill()

  // Woven roof
  ctx.fillStyle = '#8b6a45'
  ctx.beginPath()
  ctx.moveTo(-34, 0)
  ctx.quadraticCurveTo(-34, -27, -12, -27)
  ctx.quadraticCurveTo(10, -27, 10, 0)
  ctx.fill()
  ctx.strokeStyle = '#5c432c'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  for (const rib of [-22, -12, -2]) {
    ctx.moveTo(rib, 0)
    ctx.quadraticCurveTo(rib - 1, -20, rib * 0.6 - 5, -27)
  }
  ctx.stroke()

  ctx.fillStyle = '#3d2c26'
  ctx.beginPath()
  ctx.moveTo(-64, -9)
  ctx.quadraticCurveTo(-46, 2, 0, 1)
  ctx.quadraticCurveTo(44, 2, 62, -9)
  ctx.quadraticCurveTo(46, 12, 0, 12)
  ctx.quadraticCurveTo(-46, 12, -64, -9)
  ctx.fill()

  ctx.strokeStyle = '#3d2c26'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-50, 0)
  ctx.lineTo(-50, -38)
  ctx.lineTo(-58, -38)
  ctx.stroke()
  drawLantern(ctx, -58 + Math.sin(time * 1.6), -28, 6, 0.85 + Math.sin(time * 4.3) * 0.1)
  ctx.restore()
}

/** Life on the water. Koi come to a tap, and one of them leaps now and then. */
export function createRiver(world: World): Creature {
  const { width, height, compact } = world.layout
  const top = world.river.top + 30
  const bottom = height - 16
  const rng = createRng(4242)
  const size = compact ? 0.72 : 1
  const somewhere = () => ({ goalX: between(rng, 30, width - 30), goalY: between(rng, top, bottom) })
  const school = Array.from({ length: compact ? 4 : 7 }, (_, i): Koi => {
    const { goalX, goalY } = somewhere()
    return { x: goalX, y: goalY, angle: rng() * 6, ...somewhere(), size: size * between(rng, 0.75, 1.1), phase: rng() * 9, patch: i % 3 ? '#e4572e' : '#d99a2b', called: 0 }
  })
  let rings: Ring[] = []
  let leap: Leap | null = null
  let untilLeap = LEAP_EVERY * 0.4

  const isSeen = (scroll: number, viewport: number) => world.river.top - 90 < scroll + viewport

  return {
    update({ dt, scroll, viewport }) {
      if (!isSeen(scroll, viewport)) return
      for (const koi of school) {
        const dx = koi.goalX - koi.x
        const dy = koi.goalY - koi.y
        if (Math.hypot(dx, dy) < 18) Object.assign(koi, somewhere(), { called: 0 })
        koi.called = Math.max(0, koi.called - dt)
        const turn = Math.atan2(Math.sin(Math.atan2(dy, dx) - koi.angle), Math.cos(Math.atan2(dy, dx) - koi.angle))
        const hurry = koi.called > 0
        koi.angle += turn * Math.min(1, dt * (hurry ? 5 : 1.6))
        const speed = hurry ? 150 : 24
        koi.x += Math.cos(koi.angle) * speed * dt
        koi.y = clamp(koi.y + Math.sin(koi.angle) * speed * dt, top, bottom)
      }
      for (const ring of rings) ring.age += dt
      rings = rings.filter((ring) => ring.age < RING_LIFE)

      untilLeap -= dt
      if (!leap && untilLeap <= 0) {
        untilLeap = LEAP_EVERY * between(rng, 0.7, 1.3)
        leap = { x: between(rng, width * 0.12, width * 0.88), y: between(rng, top + 20, bottom), side: rng() > 0.5 ? 1 : -1, t: 0, patch: '#e4572e' }
        rings.push({ x: leap.x - (leap.side * LEAP_WIDTH * size) / 2, y: leap.y, age: 0, size })
      }
      if (leap) {
        leap.t += dt / 0.95
        if (leap.t >= 1) {
          rings.push({ x: leap.x + (leap.side * LEAP_WIDTH * size) / 2, y: leap.y, age: 0, size: size * 1.3 })
          leap = null
        }
      }
    },

    draw(ctx, { scroll, time, viewport }) {
      if (!isSeen(scroll, viewport)) return
      for (const koi of school) drawSwimming(ctx, koi, koi.y - scroll, time)
      for (const ring of rings) {
        const fade = 1 - ring.age / RING_LIFE
        for (const lag of [0, 0.35]) {
          const spread = (ring.age - lag) * 34 * ring.size
          if (spread <= 0) continue
          ctx.strokeStyle = `rgb(214 226 250 / ${0.7 * fade})`
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.ellipse(ring.x, ring.y - scroll, spread, spread * 0.36, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      const boatX = width * ((compact ? 0.66 : 0.25) + Math.sin(time * 0.045) * (compact ? 0.08 : 0.1))
      const boatY = world.river.top + (height - world.river.top) * 0.34 + Math.sin(time * 1.2) * 2
      drawBoat(ctx, boatX, boatY - scroll, compact ? 0.62 : 0.95, time)
      if (leap) drawLeaping(ctx, leap, leap.y - scroll, size)
    },

    touch(x, y) {
      if (y < top - 14) return
      rings.push({ x, y, age: 0, size: size * 1.4 })
      for (const [i, koi] of school.entries()) {
        const angle = (i / school.length) * Math.PI * 2
        koi.goalX = clamp(x + Math.cos(angle) * 34, 10, width - 10)
        koi.goalY = clamp(y + Math.sin(angle) * 14, top, bottom)
        koi.called = 6
      }
    },
  }
}
