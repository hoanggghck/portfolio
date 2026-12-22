import type { Land, Point } from '~/disciple/land'
import { slotOf } from './layout'
import { between, clamp, createRng, lerp } from './math'
import type { Creature } from './wildlife'
import type { World } from './world'

interface Deer extends Point {
  scale: number
  side: 1 | -1
  /** 0 grazing, 1 head up */
  alert: number
  phase: number
  hasAntlers: boolean
  run: { from: Point; to: Point; t: number; seconds: number } | null
}

const INK = '#12323a'
const COAT = '#c08550'
const BELLY = '#f3e2c4'
const NOTICE = 210
const SCARE = 74
const SPEED = 330
const LEAP = 74

/** Places on open grass, away from the path and not behind a tree */
function findMeadows(world: World, land: Land) {
  const { layout, trail } = world
  const rng = createRng(515)
  const room = 52 * land.scale
  return (['about', 'skills', 'work', 'experience'] as const).map((id) => {
    const slot = slotOf(layout, id)
    const places: Point[] = []
    for (let i = 0; i < 160 && places.length < 14; i++) {
      const x = between(rng, room, layout.width - room)
      const y = between(rng, slot.top, slot.bottom)
      const offPath = Math.abs(trail.at(y).x - x) > trail.width / 2 + room * 0.7
      const isClear = [x - room, x, x + room].every((px) => land.isOpen(px, y) && !land.isHidden(px, y))
      if (offPath && isClear && places.every((p) => Math.hypot(p.x - x, p.y - y) > 80)) places.push({ x, y })
    }
    return places
  })
}

function drawDeer(ctx: CanvasRenderingContext2D, deer: Deer, time: number) {
  const { run, alert } = deer
  const stride = run ? (run.t * run.seconds * SPEED) / LEAP : 0
  const swing = run ? Math.sin(stride * Math.PI * 2) : 0
  const lift = run ? Math.abs(Math.sin(stride * Math.PI)) * 17 : 0

  ctx.fillStyle = 'rgb(18 50 58 / 0.16)'
  ctx.beginPath()
  ctx.ellipse(0, 1, 27, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.translate(0, -lift)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const leg = (x: number, reach: number, color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = 3.4
    ctx.beginPath()
    ctx.moveTo(x, -24)
    ctx.quadraticCurveTo(x + reach * 0.3 - 1.5, -12, x + reach, -Math.abs(reach) * 0.25)
    ctx.stroke()
  }
  leg(-12, swing * 13, '#8c5c36')
  leg(13, -swing * 13, '#8c5c36')

  // Tail, flicking now and then
  ctx.fillStyle = BELLY
  ctx.beginPath()
  ctx.ellipse(-22, -34, 5, 2.8, -0.9 + Math.sin(time * 9) * 0.25 * (Math.sin(time * 0.9 + deer.phase) > 0.6 ? 1 : 0), 0, Math.PI * 2)
  ctx.fill()

  // Neck and head turn around the shoulder: nose in the grass, or up and watching
  const angle = lerp(0.82, -1.08, alert)
  const headX = 16 + Math.cos(angle) * 29
  const headY = -33 + Math.sin(angle) * 29
  ctx.strokeStyle = COAT
  ctx.lineWidth = 9
  ctx.beginPath()
  ctx.moveTo(13, -32)
  ctx.quadraticCurveTo(24, lerp(-32, -40, alert), headX - 2, headY)
  ctx.stroke()

  ctx.fillStyle = COAT
  ctx.beginPath()
  ctx.ellipse(-1, -31, 21, 10.5, -0.05, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = BELLY
  ctx.beginPath()
  ctx.ellipse(-1, -24.5, 14, 3.4, -0.05, 0, Math.PI * 2)
  ctx.fill()
  for (const [x, y] of [[-13, -36], [-6, -38], [1, -36], [-9, -32], [-1, -32], [7, -35]] as const) {
    ctx.beginPath()
    ctx.arc(x, y, 1.5, 0, Math.PI * 2)
    ctx.fill()
  }
  leg(-15, -swing * 15, COAT)
  leg(10, swing * 15, COAT)

  ctx.translate(headX, headY)
  ctx.rotate(lerp(0.95, 0.12, alert))
  if (deer.hasAntlers) {
    ctx.strokeStyle = '#6b4a2e'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    for (const back of [0, 4]) {
      ctx.moveTo(-3 - back, -4)
      ctx.quadraticCurveTo(-10 - back, -12, -5 - back, -22)
      ctx.moveTo(-7.5 - back, -13)
      ctx.lineTo(-1 - back, -17)
    }
    ctx.stroke()
  }
  const twitch = Math.sin(time * 1.3 + deer.phase) > 0.93 ? Math.sin(time * 26) * 0.3 : 0
  ctx.fillStyle = '#a56c3d'
  ctx.beginPath()
  ctx.ellipse(-7, -5, 6, 2.5, 0.5 + twitch, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = COAT
  ctx.beginPath()
  ctx.ellipse(2, 0, 8.5, 4.8, 0.12, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(1.5, -1.4, 1.2, 0, Math.PI * 2)
  ctx.arc(10, 1, 1.5, 0, Math.PI * 2)
  ctx.fill()
}

/** Deer graze beside the path, look up when somebody comes close and leap away when startled. */
export function createDeer(world: World, land: Land): Creature {
  const { compact } = world.layout
  const rng = createRng(99)
  const meadows = findMeadows(world, land)
  const herd = meadows.flatMap((places, i): Deer[] =>
    places.slice(0, compact || i % 2 ? 1 : 2).map((place, n) => ({
      ...place,
      scale: land.scale * (n ? 0.8 : 1.12),
      side: rng() > 0.5 ? 1 : -1,
      alert: 0,
      phase: rng() * 10,
      hasAntlers: n === 0 && i % 2 === 0,
      run: null,
    })),
  )
  const places = meadows.flat()

  function flee(deer: Deer, from: Point) {
    const isFree = (p: Point) => herd.every((d) => d === deer || Math.hypot((d.run?.to.x ?? d.x) - p.x, (d.run?.to.y ?? d.y) - p.y) > 70)
    const isReachable = (p: Point) => [0.2, 0.4, 0.6, 0.8].every((t) => land.isOpen(lerp(deer.x, p.x, t), lerp(deer.y, p.y, t)))
    const options = places.filter((p) => {
      const leap = Math.hypot(p.x - deer.x, p.y - deer.y)
      return leap > 90 && leap < 620 && Math.hypot(p.x - from.x, p.y - from.y) > 130 && isFree(p) && isReachable(p)
    })
    const to = options.sort((a, b) => Math.hypot(a.x - deer.x, a.y - deer.y) - Math.hypot(b.x - deer.x, b.y - deer.y))[0]
    if (!to) return
    const start = { x: deer.x, y: deer.y }
    deer.run = { from: start, to, t: 0, seconds: Math.hypot(to.x - start.x, to.y - start.y) / SPEED }
    deer.side = to.x >= start.x ? 1 : -1
  }

  return {
    update({ dt, time, scroll, pointer, walker }) {
      const visitor = pointer.active ? { x: pointer.x, y: pointer.y + scroll } : null
      for (const deer of herd) {
        const { run } = deer
        if (run) {
          run.t = Math.min(1, run.t + dt / run.seconds)
          deer.x = lerp(run.from.x, run.to.x, run.t)
          deer.y = lerp(run.from.y, run.to.y, run.t)
          if (run.t === 1) deer.run = null
        }
        const distanceTo = (p: Point) => Math.hypot(p.x - deer.x, p.y - (deer.y - 26 * deer.scale))
        const watched = [visitor, walker].filter((p) => p !== null).sort((a, b) => distanceTo(a) - distanceTo(b))[0]!
        const isNear = distanceTo(watched) < NOTICE
        const isRestless = Math.sin(time * 0.37 + deer.phase) > 0.7
        deer.alert = clamp(deer.alert + (run || isNear || isRestless ? 1 : -0.55) * dt * 3.2, 0, 1)
        if (run) continue
        if (isNear && Math.abs(watched.x - deer.x) > 24) deer.side = watched.x > deer.x ? 1 : -1
        if (visitor && distanceTo(visitor) < SCARE * deer.scale) flee(deer, visitor)
      }
    },

    draw(ctx, { scroll, time, viewport }) {
      for (const deer of herd) {
        const y = deer.y - scroll
        if (y < -10 || y > viewport + 90) continue
        ctx.save()
        ctx.translate(deer.x, y)
        ctx.scale(deer.side * deer.scale, deer.scale)
        drawDeer(ctx, deer, time)
        ctx.restore()
      }
    },

    touch(x, y) {
      for (const deer of herd) if (!deer.run && Math.hypot(deer.x - x, deer.y - y) < NOTICE) flee(deer, { x, y })
    },
  }
}
