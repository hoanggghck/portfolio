import { clamp } from '~/scenery/math'
import type { Trail } from '~/scenery/trail'

export type DiscipleMode = 'idle' | 'run' | 'fly' | 'meditate' | 'wave'

export interface DiscipleState {
  mode: DiscipleMode
  /** Position on the page */
  x: number
  y: number
  /** Speed along the trail, positive when going down */
  speed: number
  /** Leg cycle in radians. Grows with distance walked, so feet never slide. */
  phase: number
  /** 1 shows the face, -1 shows the back */
  facing: 1 | -1
  /** -1 to 1, how much he is heading left or right */
  turn: number
  /** Seconds left in a jump */
  jump: number
  stillFor: number
}

export const JUMP_TIME = 0.55

const STOP_DISTANCE = 1.5
const CATCH_UP = 5.5
const MAX_RUN = 1500
/** Share of the screen he may fall behind before he takes the sword */
const FLY_AT = 0.5
const LAND_AT = 0.05
const FLY_CATCH_UP = 4.2
const MAX_STEPS_PER_SECOND = 9
const TURN_TO_VIEWER_AFTER = 0.45
const MEDITATE_AFTER = 9

export interface MotionInput {
  scroll: number
  viewport: number
  pageHeight: number
  trail: Trail
  /** Size of the drawing on screen, 1 = 140 x 170 px */
  scale: number
  reducedMotion: boolean
}

export function targetY({ scroll, viewport, pageHeight, trail }: MotionInput) {
  const progress = clamp(scroll / Math.max(1, pageHeight - viewport), 0, 1)
  return clamp(scroll + viewport * (0.58 + progress * 0.1), trail.startY + 6, trail.endY)
}

export function createDisciple(input: MotionInput): DiscipleState {
  const y = targetY(input)
  return { mode: 'idle', x: input.trail.at(y).x, y, speed: 0, phase: 0, facing: 1, turn: 0, jump: 0, stillFor: 0 }
}

/** Moves the disciple one frame forward. Pure logic, no DOM. */
export function stepDisciple(s: DiscipleState, input: MotionInput, dt: number) {
  const { trail, viewport, scroll, scale } = input
  const target = targetY(input)
  const gap = target - s.y

  if (input.reducedMotion) {
    s.y = target
    s.x = trail.at(target).x
    s.mode = target >= trail.endY - 2 ? 'wave' : 'idle'
    return
  }

  s.jump = Math.max(0, s.jump - dt)
  const flying = Math.abs(gap) > viewport * (s.mode === 'fly' ? LAND_AT : FLY_AT)

  let step: number
  if (flying) {
    step = gap * Math.min(1, FLY_CATCH_UP * dt)
  } else if (Math.abs(gap) < STOP_DISTANCE) {
    step = 0
  } else {
    // The trail is longer than the page is tall, so side stretches cost speed
    const { slope } = trail.at(s.y)
    const speed = clamp(gap * CATCH_UP, -MAX_RUN, MAX_RUN)
    step = (speed * dt) / Math.sqrt(Math.hypot(1, slope))
    if (Math.abs(step) > Math.abs(gap)) step = gap
  }

  // Never let him leave the screen
  const highest = Math.max(trail.startY, scroll + viewport * 0.12)
  const lowest = Math.max(highest, Math.min(trail.endY, scroll + viewport * 0.93))
  const y = clamp(s.y + step, highest, lowest)
  step = y - s.y
  s.y = y

  const { x, slope } = trail.at(s.y)
  const oldX = s.x
  s.x = flying ? s.x + (x - s.x) * Math.min(1, dt * 7) : s.x + (x - s.x) * Math.min(1, dt * 22)
  const walked = Math.hypot(step, s.x - oldX)
  s.speed = dt > 0 ? (Math.sign(step) * walked) / dt : 0

  const moving = Math.abs(step) > 0.05
  if (moving) {
    s.stillFor = 0
    s.facing = step > 0 ? 1 : -1
    const heading = (Math.sign(step) * slope) / Math.hypot(1, slope)
    s.turn += (heading - s.turn) * Math.min(1, dt * 10)
    const stride = 46 * scale
    s.phase += Math.min((walked / stride) * Math.PI, MAX_STEPS_PER_SECOND * Math.PI * dt)
  } else {
    s.stillFor += dt
    s.turn += (0 - s.turn) * Math.min(1, dt * 6)
    if (s.stillFor > TURN_TO_VIEWER_AFTER) s.facing = 1
  }

  if (flying) s.mode = 'fly'
  else if (moving) s.mode = 'run'
  else if (s.stillFor < 0.12 && s.mode === 'run') s.mode = 'run'
  else if (s.y >= trail.endY - 3) s.mode = 'wave'
  else if (s.stillFor > MEDITATE_AFTER) s.mode = 'meditate'
  else s.mode = 'idle'
}

export function jump(s: DiscipleState) {
  s.stillFor = 0
  if (!s.jump) s.jump = JUMP_TIME
}
