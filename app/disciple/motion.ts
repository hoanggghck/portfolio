import { clamp } from '~/scenery/math'
import type { Point } from './land'

/** What he does while his feet stand still */
export type Activity =
  | 'idle' | 'wave' | 'startled' | 'pant'
  | 'sweep' | 'train' | 'read' | 'meditate' | 'sit'
  | 'catch' | 'feed' | 'fan' | 'light'

export type DiscipleMode = Activity | 'run' | 'fly'

export type Pace = 'stroll' | 'run' | 'fly'

export interface DiscipleState {
  mode: DiscipleMode
  /** Where his feet are, on the page */
  x: number
  y: number
  vx: number
  vy: number
  /** Leg cycle in radians. Grows with distance walked, so feet never slide. */
  phase: number
  /** 1 shows the face, -1 shows the back */
  facing: 1 | -1
  /** -1 to 1, how much he is heading left or right */
  turn: number
  /** Seconds left in a jump */
  jump: number
  /** The side he works on: 1 is the right of the screen */
  side: 1 | -1
  /** Colour of the pill he is carrying to the furnace */
  pill: string | null
  /** Where he throws the pill, in units of his own drawing */
  toss: Point
  /** Where he looks, -1 to 1 on both axes */
  gaze: Point
  /** Seconds spent in the current mode */
  since: number
}

export const JUMP_TIME = 0.55
/** From winding up until the pill is in the fire */
export const FEED_TIME = 0.95

const TOP_SPEED: Record<Pace, number> = { stroll: 125, run: 980, fly: 3000 }
const SLOWEST: Record<Pace, number> = { stroll: 70, run: 190, fly: 260 }
/** Speed per pixel left to go: high values brake late */
const EAGERNESS: Record<Pace, number> = { stroll: 2.4, run: 3, fly: 4.6 }
const MAX_STEPS_PER_SECOND = 8

export function createDisciple({ x, y }: Point): DiscipleState {
  return {
    mode: 'idle', x, y, vx: 0, vy: 0, phase: 0, facing: 1, turn: 0, jump: 0,
    side: 1, pill: null, toss: { x: 0, y: 0 }, gaze: { x: 0, y: 0 }, since: 0,
  }
}

export function setMode(s: DiscipleState, mode: DiscipleMode) {
  if (s.mode === mode) return
  s.mode = mode
  s.since = 0
}

export const speedOf = (s: DiscipleState) => Math.hypot(s.vx, s.vy)

/** Follows the path for one frame and drops the points he has passed. True once he is there. */
export function travel(s: DiscipleState, path: Point[], pace: Pace, scale: number, dt: number): boolean {
  // Cut corners when fast, like anyone in a hurry
  while (path.length > 1 && Math.hypot(path[0]!.x - s.x, path[0]!.y - s.y) < Math.max(10, speedOf(s) * 0.09)) path.shift()
  const next = path[0]
  if (!next) return true

  let left = Math.hypot(next.x - s.x, next.y - s.y)
  const gap = left
  for (let i = 1; i < path.length; i++) left += Math.hypot(path[i]!.x - path[i - 1]!.x, path[i]!.y - path[i - 1]!.y)

  const size = pace === 'stroll' ? scale / 0.8 : 1
  const speed = clamp(left * EAGERNESS[pace], SLOWEST[pace], TOP_SPEED[pace]) * size
  if (path.length === 1 && gap <= Math.max(1, speed * dt)) {
    s.x = next.x
    s.y = next.y
    path.length = 0
    return true
  }
  // Legs need a moment to change direction, except for the last few steps
  const grip = left < 50 ? 1 : Math.min(1, dt * (pace === 'fly' ? 7 : 9))
  s.vx += (((next.x - s.x) / gap) * speed - s.vx) * grip
  s.vy += (((next.y - s.y) / gap) * speed - s.vy) * grip
  s.x += s.vx * dt
  s.y += s.vy * dt

  const pacePerSecond = speedOf(s)
  if (pacePerSecond > 1) {
    const heading = s.vx / pacePerSecond
    s.turn += (heading - s.turn) * Math.min(1, dt * 11)
    // The gap between the two limits keeps him from flickering on a sideways run
    if (s.vy < -0.45 * pacePerSecond) s.facing = -1
    else if (s.vy > -0.25 * pacePerSecond) s.facing = 1
    s.phase += Math.min(((pacePerSecond * dt) / (46 * scale)) * Math.PI, MAX_STEPS_PER_SECOND * Math.PI * dt)
  }
  setMode(s, pace === 'fly' ? 'fly' : 'run')
  return false
}

/** Feet on the ground, facing the visitor. */
export function stand(s: DiscipleState, dt: number) {
  s.vx = 0
  s.vy = 0
  s.turn += (0 - s.turn) * Math.min(1, dt * 9)
  s.facing = 1
}

export function jump(s: DiscipleState) {
  if (!s.jump) s.jump = JUMP_TIME
}
