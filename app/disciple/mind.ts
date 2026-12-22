import type { SceneId, Spot } from '~/scenery/layout'
import { clamp } from '~/scenery/math'
import type { Land, Point } from './land'
import { FEED_TIME, jump, setMode, stand, travel, type Activity, type DiscipleState, type Pace } from './motion'

/** Something to do somewhere */
export interface Errand extends Point {
  act: Activity
  seconds: number
  pace: Pace
  side: 1 | -1
  /** Id of the page element it is about */
  spot?: string
}

/** What he can see of the visitor. The pointer is in screen coordinates. */
export interface View {
  scroll: number
  viewport: number
  /** Pixels per second, positive when scrolling down */
  scrollSpeed: number
  pointer: Point | null
  /** Seconds since the visitor last did anything */
  idleFor: number
}

export type DiscipleEvent = { type: 'hurry' | 'farewell' | 'fed' } | { type: 'lit'; spot: string }

export interface Mind {
  errand: Errand | null
  path: Point[] | null
  /** He has reached the place and is busy there */
  busy: boolean
  /** Seconds left on the current activity */
  left: number
  chasing: boolean
  flying: boolean
  /** Counts up from the moment he sees that the visitor has left */
  startle: number
  /** Seconds he has been running flat out */
  ranFor: number
  outOfBreath: number
  /** The side of the screen he drifts to during a chase */
  drift: number
  /** Seconds since the page last moved */
  quiet: number
  lit: Set<string>
  waved: boolean
  last: Activity | null
  lastSpot: string | null
}

/** His feet may be between these shares of the screen before he feels left behind */
const VIEW_TOP = 0.2
const VIEW_BOTTOM = 0.985
/** Where he looks for something to do */
const WORK_TOP = 0.36
const WORK_BOTTOM = 0.93
const CHASE_AT = 0.6
const REACTION_SEEN = 0.34
const REACTION_UNSEEN = 0.1
const SETTLED_AFTER = 0.16
/** Share of the screen he has to be behind before he takes the sword */
const FLY_GAP = 1.7
const FLY_SCROLL_SPEED = 3400
const BREATHLESS_AFTER = 1.1
const BORED_AFTER = 16
/** How far down the furnace its fire is, as a share of its height */
const FURNACE_MOUTH = 0.6

const SECONDS: Record<Activity, [number, number]> = {
  idle: [1.6, 3.2], wave: [4, 5], startled: [0.3, 0.3], pant: [1.2, 1.6],
  sweep: [6, 10], train: [6, 10], read: [9, 14], meditate: [10, 16], sit: [9, 14],
  catch: [6, 6], feed: [FEED_TIME, FEED_TIME], fan: [5, 7], light: [0.85, 0.85],
}

/** What suits each part of the mountain */
const PASTIMES: Record<SceneId, Activity[]> = {
  hero: ['sweep', 'train', 'read'],
  about: ['read', 'meditate', 'sweep'],
  skills: ['train', 'sweep', 'read'],
  work: ['sweep', 'read', 'train'],
  experience: ['train', 'meditate', 'sweep'],
  contact: ['read', 'meditate', 'train'],
}

/** Work that cannot wait until he has caught his breath */
const URGENT: Activity[] = ['light', 'catch', 'feed', 'fan']

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!
const secondsFor = (act: Activity) => {
  const [min, max] = SECONDS[act]
  return min + Math.random() * (max - min)
}

export function createMind(): Mind {
  return {
    errand: null, path: null, busy: false, left: 0, chasing: false, flying: false, startle: 0, ranFor: 0,
    outOfBreath: 0, drift: 0.5, quiet: 0, lit: new Set(), waved: false, last: null, lastSpot: null,
  }
}

/** Where to stand to work on a page element, and what to do there. */
export function errandAt(land: Land, spot: Spot, pace: Pace): Errand {
  const { scale } = land
  const { compact } = land.world.layout
  const base = { pace, spot: spot.id }
  if (spot.kind === 'furnace') {
    // Text sits right of the furnace on wide screens, so he takes the outer side
    const side = compact ? -1 : 1
    const x = compact ? spot.right + 20 * scale : Math.max(land.left, spot.left - 24 * scale)
    return { ...base, x, y: spot.bottom + 2, side, act: 'fan', seconds: secondsFor('fan') }
  }
  if (spot.kind === 'lantern') {
    // On phones the only free place is right below the lantern
    const x = compact ? Math.max(land.left, (spot.left + spot.right) / 2 - 8) : spot.left - 26 * scale
    const y = compact ? spot.bottom + 128 * scale : spot.bottom + 34 * scale
    return { ...base, x, y, side: 1, act: 'light', seconds: secondsFor('light') }
  }
  return { ...base, x: spot.right - 74 * scale, y: spot.top + 3, side: -1, act: 'sit', seconds: secondsFor('sit') }
}

/** Drops everything and does this instead. */
export function summon(mind: Mind, errand: Errand) {
  mind.errand = errand
  mind.path = null
  mind.busy = false
  mind.chasing = false
  mind.startle = 0
}

/** He takes a pill, runs to the furnace and throws it in. */
export function sendToFurnace(mind: Mind, s: DiscipleState, land: Land, furnace: Spot, pill: string) {
  const errand: Errand = { ...errandAt(land, furnace, 'run'), act: 'feed', seconds: FEED_TIME }
  const mouth = { x: (furnace.left + furnace.right) / 2, y: furnace.top + (furnace.bottom - furnace.top) * FURNACE_MOUTH }
  s.pill = pill
  s.side = errand.side
  s.toss = { x: 70 + (mouth.x - errand.x) / land.scale, y: 158 + (mouth.y - errand.y) / land.scale }
  summon(mind, errand)
}

function deliver(s: DiscipleState, emit: (e: DiscipleEvent) => void) {
  s.pill = null
  emit({ type: 'fed' })
}

function chooseErrand(mind: Mind, s: DiscipleState, land: Land, view: View, hurried: boolean): Errand {
  const { layout } = land.world
  const { scroll, viewport } = view
  const inReach = (y: number, top = WORK_TOP) => y > scroll + viewport * top && y < scroll + viewport * WORK_BOTTOM
  const pace: Pace = hurried ? 'run' : 'stroll'

  const reachable = layout.spots
    .map((spot) => ({ spot, errand: errandAt(land, spot, pace) }))
    .filter(({ spot, errand }) => inReach(errand.y, spot.kind === 'perch' ? 0.27 : WORK_TOP))
    .sort((a, b) => Math.abs(a.errand.y - s.y) - Math.abs(b.errand.y - s.y))

  const dark = reachable.find(({ spot }) => spot.kind === 'lantern' && !mind.lit.has(spot.id))
  if (dark) return { ...dark.errand, pace: 'run' }

  const place = reachable.find(({ spot }) => spot.kind !== 'lantern' && spot.id !== mind.lastSpot)
  if (place && Math.random() < 0.7) return place.errand

  // Open ground. In a hurry the closest place wins, otherwise the first one worth a walk.
  let best: Point | null = null
  let bestCost = Infinity
  for (let i = 0; i < 60; i++) {
    const x = land.left + Math.random() * (land.right - land.left)
    const y = scroll + viewport * (WORK_TOP + Math.random() * (WORK_BOTTOM - WORK_TOP))
    if (!land.isOpen(x, y)) continue
    const away = Math.hypot(x - s.x, y - s.y)
    const cost = (hurried ? away : Math.abs(away - 260) * (0.4 + Math.random())) + (land.isHidden(x, y) ? 900 : 0)
    if (cost < bestCost) {
      best = { x, y }
      bestCost = cost
    }
  }
  best ??= land.openNear(s.x, scroll + viewport * 0.75)

  const isFoot = best.y > land.world.trail.endY - viewport * 0.3
  const scene = layout.slots.find((slot) => best.y < slot.bottom)?.id ?? 'contact'
  let act: Activity
  if (isFoot && !mind.waved) act = 'wave'
  else if (view.idleFor > BORED_AFTER && mind.last !== 'meditate') act = 'meditate'
  else if (!hurried && mind.last !== 'idle' && Math.random() < 0.3) act = 'idle'
  else act = pick(PASTIMES[scene].filter((a) => a !== mind.last))
  return { ...best, act, seconds: secondsFor(act), pace, side: best.x < layout.width / 2 ? 1 : -1 }
}

/** Puts him straight at a place with something to do. Used on load and with reduced motion. */
export function settle(mind: Mind, s: DiscipleState, land: Land, view: View) {
  const errand = chooseErrand(mind, s, land, view, false)
  Object.assign(s, { x: errand.x, y: errand.y, side: errand.side, pill: null })
  Object.assign(mind, { errand, path: [], busy: true, left: errand.seconds, last: errand.act, chasing: false, flying: false, startle: 0 })
  setMode(s, errand.act)
}

export function isLost(s: DiscipleState, view: View) {
  const share = (s.y - view.scroll) / view.viewport
  return share < VIEW_TOP || share > VIEW_BOTTOM
}

function chase(mind: Mind, s: DiscipleState, land: Land, view: View, dt: number) {
  const { scroll, viewport } = view
  const goal = land.openNear(land.left + mind.drift * (land.right - land.left), scroll + viewport * CHASE_AT)

  if (Math.abs(goal.y - s.y) > viewport * FLY_GAP || Math.abs(view.scrollSpeed) > FLY_SCROLL_SPEED) mind.flying = true

  // Nobody sees him out there, so he never has further to go than just past the edge
  const slack = viewport * (mind.flying ? 0.35 : 0.06)
  const highest = scroll - slack
  const lowest = scroll + viewport + slack + 158 * land.scale
  if (s.y < highest || s.y > lowest) {
    const entry = land.openNear(s.x, s.y < highest ? highest : lowest)
    s.x = entry.x
    s.y = s.y < highest ? highest : lowest
  }

  travel(s, land.route(s, goal), mind.flying ? 'fly' : 'run', land.scale, dt)
  s.x = clamp(s.x, land.left, land.right)

  if (mind.quiet > SETTLED_AFTER) {
    summon(mind, chooseErrand(mind, s, land, view, true))
  }
}

/** One frame of thinking and moving. Pure logic, no DOM. */
export function think(mind: Mind, s: DiscipleState, land: Land, view: View, dt: number, emit: (e: DiscipleEvent) => void) {
  mind.quiet = Math.abs(view.scrollSpeed) > 12 ? 0 : mind.quiet + dt
  s.jump = Math.max(0, s.jump - dt)
  s.since += dt
  watchPointer(s, land, view, dt)

  if (!mind.chasing && isLost(s, view)) {
    const comingBack = mind.errand && !mind.busy && !isLost({ ...s, y: mind.errand.y }, view)
    if (!comingBack) {
      if (!mind.startle) {
        // The visitor has moved on, so the pill goes in unseen
        if (s.pill) deliver(s, emit)
        mind.errand = null
        mind.path = null
        mind.busy = false
        jump(s)
      }
      mind.startle += dt
      stand(s, dt)
      setMode(s, 'startled')
      const share = (s.y - view.scroll) / view.viewport
      const seen = share > 0 && share < 1.1
      if (mind.startle < (seen ? REACTION_SEEN : REACTION_UNSEEN)) return
      mind.startle = 0
      mind.chasing = true
      mind.ranFor = 0
      mind.drift = Math.random()
    }
  } else if (!mind.chasing) mind.startle = 0

  const wasBreathless = mind.ranFor > BREATHLESS_AFTER
  if (s.mode === 'run' && Math.hypot(s.vx, s.vy) > 300) mind.ranFor += dt
  if (!wasBreathless && mind.ranFor > BREATHLESS_AFTER) emit({ type: 'hurry' })

  if (mind.chasing) return chase(mind, s, land, view, dt)

  if (!mind.errand) {
    stand(s, dt)
    setMode(s, 'idle')
    if (mind.quiet > SETTLED_AFTER) mind.errand = chooseErrand(mind, s, land, view, false)
    return
  }

  const { errand } = mind
  if (!mind.busy) {
    mind.path ??= land.route(s, errand)
    // Hop onto the stone
    if (errand.act === 'sit' && Math.hypot(errand.x - s.x, errand.y - s.y) < 70) jump(s)
    const arrived = travel(s, mind.path, mind.flying ? 'fly' : errand.pace, land.scale, dt)
    s.x = clamp(s.x, land.left, land.right)
    if (!arrived) return
    mind.busy = true
    // No time to rest while the visitor is waiting for him
    const isNeeded = URGENT.includes(errand.act)
    mind.outOfBreath = !mind.flying && wasBreathless && !isNeeded ? secondsFor('pant') : 0
    mind.flying = false
    mind.ranFor = 0
    mind.left = errand.seconds
    mind.last = errand.act
    mind.lastSpot = errand.spot ?? null
    s.side = errand.side
    if (errand.act === 'wave') {
      mind.waved = true
      emit({ type: 'farewell' })
    }
  }

  stand(s, dt)
  if (mind.outOfBreath > 0) {
    mind.outOfBreath -= dt
    setMode(s, 'pant')
    return
  }
  s.side = errand.side
  setMode(s, errand.act)
  mind.left -= dt
  if (mind.left > 0) return
  if (errand.act === 'feed') {
    deliver(s, emit)
    errand.act = 'fan'
    mind.left = secondsFor('fan')
    return
  }
  if (errand.act === 'light' && errand.spot) {
    emit({ type: 'lit', spot: errand.spot })
    jump(s)
  }
  mind.errand = null
  mind.path = null
  mind.busy = false
}

/** His eyes follow the pointer when it comes close. */
function watchPointer(s: DiscipleState, land: Land, view: View, dt: number) {
  let x = 0
  let y = 0
  if (view.pointer) {
    const dx = view.pointer.x - s.x
    const dy = view.pointer.y - (s.y - view.scroll - 100 * land.scale)
    const near = Math.hypot(dx, dy)
    if (near < 620) {
      const reach = Math.max(near, 90)
      x = dx / reach
      y = dy / reach
    }
  }
  s.gaze.x += (x - s.gaze.x) * Math.min(1, dt * 8)
  s.gaze.y += (y - s.gaze.y) * Math.min(1, dt * 8)
}
