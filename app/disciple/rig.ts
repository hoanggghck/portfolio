import { clamp, lerp, smoothstep } from '~/scenery/math'
import { FEED_TIME, JUMP_TIME, speedOf, type DiscipleState } from './motion'

type Part =
  | 'body' | 'torso' | 'head' | 'face' | 'front' | 'back' | 'frontBody' | 'backBody' | 'chest'
  | 'legs' | 'legL' | 'legR' | 'shoeL' | 'shoeR'
  | 'armL' | 'armR' | 'handL' | 'handR'
  | 'skirt' | 'skirtShade' | 'skirtHem' | 'robe' | 'lotus'
  | 'topknot' | 'ears' | 'ribbonL' | 'ribbonR' | 'sashTail' | 'gourd'
  | 'eyesOpen' | 'eyesClosed' | 'smile' | 'laugh'
  | 'broom' | 'blade' | 'slash' | 'fan' | 'taper' | 'flame' | 'pill' | 'book' | 'page' | 'alert' | 'sweat'
  | 'hiltFront' | 'hiltBack' | 'sword' | 'trail' | 'aura' | 'swordletA' | 'swordletB' | 'shadow'

export type Rig = Record<Part, SVGElement>

export function collectRig(svg: SVGSVGElement): Rig {
  const parts = {} as Rig
  svg.querySelectorAll<SVGElement>('[data-part]').forEach((el) => {
    parts[el.dataset.part as Part] = el
  })
  return parts
}

const n = (v: number) => v.toFixed(1)

const written = new WeakMap<SVGElement, Record<string, string>>()

/** Sets an attribute only when it changed. Most of the pose stays the same from frame to frame. */
function put(el: SVGElement, name: string, value: string) {
  let attributes = written.get(el)
  if (!attributes) written.set(el, (attributes = {}))
  if (attributes[name] === value) return
  attributes[name] = value
  el.setAttribute(name, value)
}

const show = (el: SVGElement, visible: boolean) => put(el, 'display', visible ? 'inline' : 'none')

interface Point {
  x: number
  y: number
}

/** Unit vector pointing to the side of the line a → b */
function sideOf(a: Point, b: Point): Point {
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1
  return { x: -(b.y - a.y) / length, y: (b.x - a.x) / length }
}

/** A bent limb whose half-width goes from `start` to `end`, so sleeves can flare and trousers can taper. */
function limb(el: SVGElement, from: Point, bend: Point, to: Point, start: number, end: number) {
  const a = sideOf(from, bend)
  const b = sideOf(bend, to)
  const m = sideOf(from, to)
  const mid = (start + end) / 2
  const at = (p: Point, side: Point, width: number) => `${n(p.x + side.x * width)} ${n(p.y + side.y * width)}`
  put(
    el,
    'd',
    `M${at(from, a, start)}Q${at(bend, m, mid)} ${at(to, b, end)}L${at(to, b, -end)}Q${at(bend, m, -mid)} ${at(from, a, -start)}Z`,
  )
}

/** One sword cut per cycle: a slow wind-up, then a fast slash. Returns degrees, 0 is level. */
function cutAngle(t: number) {
  return t < 0.62 ? lerp(38, -118, smoothstep(0.1, 0.55, t)) : lerp(-118, 38, smoothstep(0.62, 0.74, t))
}

const CUT_TIME = 1.5
/** Share of the throw after which the pill leaves his hand */
const RELEASE = 0.5
const HIP_Y = 124
const GROUND = 152
const WAIST_Y = 107
const HEM_Y = 134
const KNOT_Y = 23

/** Turns the state into a pose. Everything is drawn in a 140 x 170 box, feet at (70, 158). */
export function poseDisciple(rig: Rig, s: DiscipleState, time: number) {
  const running = s.mode === 'run'
  const flying = s.mode === 'fly'
  const floating = s.mode === 'meditate'
  const sitting = floating || s.mode === 'read'
  const perched = s.mode === 'sit'
  const panting = s.mode === 'pant'
  const training = s.mode === 'train'
  const facingFront = s.facing === 1 || !(running || flying)
  const speed = speedOf(s)
  const effort = running ? clamp(speed / 420, 0.35, 1) : 0
  /** Which side he works on */
  const d = s.side
  const swing = Math.sin(s.phase)
  const swingB = Math.cos(s.phase)

  show(rig.front, facingFront)
  show(rig.back, !facingFront)
  show(rig.frontBody, facingFront)
  show(rig.backBody, !facingFront)
  show(rig.chest, facingFront)
  show(rig.sword, flying)
  show(rig.trail, flying)
  // The sword leaves his back when he rides it
  show(rig.hiltFront, !flying && !training)
  show(rig.hiltBack, !flying && !training)
  show(rig.aura, floating)
  show(rig.lotus, sitting)
  show(rig.robe, !sitting)
  show(rig.legs, !sitting)
  show(rig.shadow, !perched)
  show(rig.broom, s.mode === 'sweep')
  show(rig.blade, training)
  show(rig.fan, s.mode === 'fan')
  show(rig.taper, s.mode === 'light')
  show(rig.pill, !!s.pill)
  show(rig.book, s.mode === 'read')
  show(rig.alert, s.mode === 'startled')
  show(rig.sweat, panting)

  // Whole body: bounce when running, breathe when still, float when meditating or flying
  const jumpT = s.jump > 0 ? 1 - s.jump / JUMP_TIME : 0
  const hop = Math.sin(jumpT * Math.PI) * 34
  const bounce = running ? -Math.abs(swing) * 5 * effort : 0
  const float = floating ? -13 + Math.sin(time * 1.8) * 3 : flying ? -16 + Math.sin(time * 5) * 2 : 0
  // Sitting puts his hips, not his feet, on the ground
  const seat = perched ? 30 : s.mode === 'read' ? 5 : 0
  const breath = running ? 0 : Math.sin(time * (panting ? 11 : 2.2)) * (panting ? 2 : 0.9)
  const cut = cutAngle((time / CUT_TIME) % 1)
  const lunge = training ? smoothstep(-60, 38, cut) * 7 * d : 0
  const workLean: Partial<Record<DiscipleState['mode'], number>> = {
    sweep: Math.sin(time * 3.4) * 3 + d * 3,
    fan: d * 5,
    catch: d * 4 + Math.sin(time * 6) * 1.5,
    light: d * 3,
    train: lunge * 0.9,
  }
  const lean = running ? s.turn * 11 * effort : flying ? s.turn * 14 : (workLean[s.mode] ?? 0)
  put(rig.body, 'transform', `translate(${n(lunge)} ${n(bounce + float + seat - hop)}) rotate(${n(lean)} 70 150)`)
  put(rig.torso, 'transform', `translate(0 ${n(-breath * 0.5)})`)
  const lift = clamp((hop - float - 6) / 40, 0, 0.6)
  put(rig.shadow, 'transform', `translate(70 158) scale(${n(1 - lift * 0.5)} 1)`)
  put(rig.shadow, 'opacity', n(0.28 - lift * 0.2))

  const flutter = Math.sin(time * (running || flying ? 17 : 2.4)) * (running || flying ? 4 : 1.6)

  if (!sitting) {
    // Legs
    const side = Math.abs(s.turn)
    const leg = (dir: 1 | -1, up: number, forward: number, line: SVGElement, shoe: SVGElement) => {
      if (perched) {
        // Feet dangle over the edge, one after the other
        const kick = Math.sin(time * 2.6 + dir * 1.3) * 4
        const toe = { x: 70 + dir * 10 + kick * 0.4, y: GROUND - 2 - Math.max(0, kick) }
        limb(line, { x: 70 + dir * 9, y: HIP_Y }, { x: 70 + dir * 14, y: HIP_Y + 9 }, toe, 7, 5)
        put(shoe, 'transform', `translate(${n(toe.x)} ${n(toe.y + 1)}) rotate(${n(kick * 3)})`)
        return
      }
      const hip = { x: 70 + dir * 8 * (1 - side * 0.4), y: HIP_Y }
      const raise = hop > 1 ? 9 : Math.max(0, up) * 13 * effort
      const foot = {
        x: 70 + dir * (9 + (training ? 6 : 0)) * (1 - side * 0.55) + s.turn * forward * 15 * effort,
        y: GROUND - raise,
      }
      const knee = { x: (hip.x + foot.x) / 2 + s.turn * 5 * effort + (raise / 13) * dir * 2, y: (hip.y + foot.y) / 2 - raise * 0.25 }
      limb(line, hip, knee, foot, 7, 5)
      put(shoe, 'transform', `translate(${n(foot.x + s.turn * 2)} ${n(foot.y + 1)}) rotate(${n(raise * s.turn * 2)})`)
    }
    leg(-1, swing, swingB, rig.legL, rig.shoeL)
    leg(1, -swing, -swingB, rig.legR, rig.shoeR)

    // Skirt of the robe: the hem lags behind the hips and opens in the air
    const drag = -s.turn * (flying ? 11 : 8 * effort) + flutter * (running || flying ? 0.5 : 0.35)
    const flare = 23 + (hop > 1 ? 5 : 0) + (flying ? 3 : 0) + Math.abs(swing) * 2 * effort
    const hemL = { x: 70 - flare + drag, y: HEM_Y - swing * 2 * effort }
    const hemR = { x: 70 + flare + drag, y: HEM_Y + swing * 2 * effort }
    const hemX = 70 + drag
    const hemY = HEM_Y + 5
    const hem = `${n(hemL.x)} ${n(hemL.y)}Q${n(hemX)} ${hemY} ${n(hemR.x)} ${n(hemR.y)}`
    put(rig.skirt, 'd', `M54 ${WAIST_Y}Q${n(50 + drag * 0.2)} 121 ${hem}Q${n(90 + drag * 0.2)} 121 86 ${WAIST_Y}Z`)
    put(rig.skirtHem, 'd', `M${n(hemL.x + 1.6)} ${n(hemL.y - 2.6)}Q${n(hemX)} ${n(hemY - 2.6)} ${n(hemR.x - 1.6)} ${n(hemR.y - 2.6)}`)
    put(rig.skirtShade, 'd', `M77 ${WAIST_Y}Q${n(79 + drag * 0.3)} 121 ${n(hemX + 9)} ${n(hemY - 3)}L${n(hemR.x)} ${n(hemR.y)}Q${n(90 + drag * 0.2)} 121 86 ${WAIST_Y}Z`)
  }

  // Broom handle, held with both hands: a line from his chest to the ground
  const sway = Math.sin(time * 3.4)
  const poleTop = { x: 70 + d * 6, y: 84 }
  const poleEnd = { x: 70 + d * (43 + sway * 18), y: 152 - Math.abs(sway) * 3 }
  const poleAngle = (Math.atan2(poleTop.x - poleEnd.x, poleEnd.y - poleTop.y) * 180) / Math.PI
  put(rig.broom, 'transform', `translate(${n(poleTop.x)} ${n(poleTop.y)}) rotate(${n(poleAngle)}) scale(1 .88)`)

  const thrown = s.mode === 'feed' ? clamp(s.since / FEED_TIME, 0, 1) : 0
  /** The hand that holds the pill: up beside his head, back over the shoulder, then forward */
  const pillHand = {
    x: 70 + d * (36 - smoothstep(0, 0.3, thrown) * 20 + smoothstep(0.36, 0.56, thrown) * 28),
    y: 68 - smoothstep(0, 0.3, thrown) * 12 + smoothstep(0.36, 0.56, thrown) * 26,
  }
  if (s.pill) {
    put(rig.pill, 'fill', s.pill)
    const flight = clamp((thrown - RELEASE) / (1 - RELEASE), 0, 1)
    const x = lerp(pillHand.x, s.toss.x, flight)
    const y = lerp(pillHand.y - 11, s.toss.y, flight) - Math.sin(flight * Math.PI) * 34
    put(rig.pill, 'transform', `translate(${n(x)} ${n(y)}) scale(${(1 - flight * 0.45).toFixed(2)})`)
  }

  // Arms
  const arm = (dir: 1 | -1, line: SVGElement, hand: SVGElement) => {
    const shoulder = { x: 70 + dir * 13, y: 88 }
    let to: Point = { x: 70 + dir * 25, y: 113 + breath * 0.6 }
    let bend: Point = { x: 70 + dir * 23, y: 98 }
    if (s.pill && dir === d) {
      to = pillHand
      bend = { x: 70 + dir * 30, y: 90 }
    } else if (running) {
      const beat = swing * dir * effort
      const fold = Math.max(0, beat)
      to = { x: 70 + dir * (27 - fold * 9) - s.turn * swingB * dir * 6 * effort, y: 109 - beat * 9 }
      bend = { x: 70 + dir * (25 + fold * 6), y: 99 + fold * 3 }
    } else if (flying) {
      to = { x: 70 + dir * 38, y: 95 + Math.sin(time * 6 + dir) * 2 }
      bend = { x: 70 + dir * 27, y: 88 }
    } else if (sitting) {
      to = { x: 70 + dir * 9, y: 117 }
      bend = { x: 70 + dir * 29, y: 111 }
    } else if (s.mode === 'sweep') {
      const grip = dir === d ? 0.52 : 0.2
      to = { x: lerp(poleTop.x, poleEnd.x, grip), y: lerp(poleTop.y, poleEnd.y, grip) }
      bend = { x: 70 + dir * 25, y: to.y - 2 }
    } else if (s.mode === 'catch') {
      to = { x: 70 + dir * 39 + d * 3, y: 64 + Math.sin(time * 6 + dir) * 2 }
      bend = { x: 70 + dir * 33, y: 88 }
    } else if (hop > 1 || s.mode === 'startled') {
      to = { x: 70 + dir * 35, y: 70 }
      bend = { x: 70 + dir * 29, y: 88 }
    } else if (panting) {
      to = { x: 70 + dir * 13, y: 122 }
      bend = { x: 70 + dir * 31, y: 106 }
    } else if (perched) {
      to = { x: 70 + dir * 25, y: 117 }
      bend = { x: 70 + dir * 25, y: 100 }
    } else if (dir === d) {
      reach()
    } else if (training) {
      to = { x: 70 + dir * 27, y: 96 - lunge * d * 0.8 }
      bend = { x: 70 + dir * 24, y: 100 }
    }

    /** The arm that does the work */
    function reach() {
      const place = (el: SVGElement, angle: number) =>
        put(el, 'transform', `translate(${n(to.x)} ${n(to.y)}) scale(${dir} 1) rotate(${n(angle)})`)
      if (s.mode === 'wave') {
        to = { x: 70 + dir * (37 + Math.sin(time * 9) * 5), y: 67 }
        bend = { x: 70 + dir * 31, y: 90 }
      } else if (s.mode === 'fan') {
        const flap = Math.sin(time * 12)
        to = { x: 70 + dir * (31 + flap * 2), y: 100 - flap * 3 }
        bend = { x: 70 + dir * 24, y: 101 }
        place(rig.fan, 52 + flap * 27)
      } else if (s.mode === 'light') {
        to = { x: 70 + dir * 39, y: 68 }
        bend = { x: 70 + dir * 32, y: 90 }
        place(rig.taper, 14)
        put(rig.flame, 'transform', `translate(0 -22) scale(1 ${(1 + Math.sin(time * 21) * 0.16).toFixed(2)}) translate(0 22)`)
      } else if (training) {
        const angle = (cut * Math.PI) / 180
        to = { x: shoulder.x + dir * Math.cos(angle) * 27, y: shoulder.y + Math.sin(angle) * 25 }
        bend = { x: shoulder.x + dir * 14, y: shoulder.y + Math.sin(angle) * 8 + 5 }
        place(rig.blade, cut * 0.95 - 8)
        const phase = (time / CUT_TIME) % 1
        put(rig.slash, 'opacity', n(phase > 0.66 ? clamp(1 - (phase - 0.7) * 6, 0, 0.9) : 0))
      }
    }
    limb(line, shoulder, bend, to, 6, 8.5)
    const angle = (Math.atan2(to.y - bend.y, to.x - bend.x) * 180) / Math.PI - 90
    put(hand, 'transform', `translate(${n(to.x)} ${n(to.y)}) rotate(${n(angle)})`)
  }
  arm(-1, rig.armL, rig.handL)
  arm(1, rig.armR, rig.handR)

  if (s.mode === 'read') {
    // He turns a page every few seconds
    const flip = smoothstep(0, 0.5, time % 4.2)
    put(rig.book, 'transform', `translate(70 ${n(112 + breath)})`)
    put(rig.page, 'transform', `scale(${Math.cos(flip * Math.PI).toFixed(2)} 1)`)
  }
  if (panting) put(rig.sweat, 'transform', `translate(0 ${n((time * 22) % 12)})`)

  // Head turns by sliding the face over it
  const curious = Math.hypot(s.gaze.x, s.gaze.y) > 0.15
  const busyLook: Partial<Record<DiscipleState['mode'], number>> = {
    sweep: d * 0.5, train: d * 0.7, fan: d * 0.7, light: d * 0.6, catch: d * 0.5, feed: d * 0.8, read: 0,
  }
  const glance = clamp(Math.sin(time * 0.7) * 3 - 2, -1, 1) * 0.45
  const look = running || flying ? s.turn : (busyLook[s.mode] ?? (curious ? s.gaze.x * 0.8 : glance))
  const down = s.mode === 'read' || s.mode === 'sweep' ? 1 : s.mode === 'light' || s.mode === 'catch' ? -1 : running || flying ? 0 : s.gaze.y
  const nod = running ? Math.sin(s.phase * 2) * 1.2 * effort : panting ? 5 : down * 1.8
  const headX = look * 2
  const headY = nod - breath
  put(rig.head, 'transform', `translate(${n(headX)} ${n(headY)}) rotate(${n(floating ? Math.sin(time * 0.9) * 1.5 : look * 2)} 70 80)`)
  put(rig.face, 'transform', `translate(${n(look * 6)} ${n(running ? 0 : down * 1.5)})`)
  put(rig.eyesOpen, 'transform', `translate(${n(look * 1.2)} ${n(down * 1.6)})`)
  put(rig.ears, 'transform', `translate(${n(-look * 2)} 0)`)
  put(rig.topknot, 'transform', `translate(${n(-look * 2)} ${n(Math.abs(swing) * 1.2 * effort)})`)
  const blink = time % 3.7 < 0.13
  show(rig.eyesOpen, !floating && !blink)
  show(rig.eyesClosed, floating || blink)
  const laughing = s.mode === 'wave' || s.mode === 'catch' || s.mode === 'feed' || s.mode === 'startled' || panting || hop > 1
  show(rig.laugh, laughing)
  show(rig.smile, !laughing)

  // Hair ribbons drift beside the topknot at rest and stream behind him on the move
  const stream = clamp(-s.vy / 20, -28, 28)
  const rush = clamp(speed / 180, 0, 1)
  const ribbon = (el: SVGElement, dir: 1 | -1, length: number) => {
    const x = 70 + headX + dir * 3
    const y = KNOT_Y + headY
    const spread = stream > 0 ? 36 : 15
    const endX = x + lerp(dir * 31, dir * spread - s.turn * 34, rush) * length + flutter
    const endY = y + lerp(7 - flutter * 1.5, stream * 1.1 + Math.abs(s.turn) * 8, rush) * length
    const bendX = x + lerp(dir * 17, dir * spread * 0.9 - s.turn * 12, rush) * length
    const bendY = y + lerp(-13 + flutter * 2, stream * 0.3 - flutter, rush)
    put(el, 'd', `M${n(x)} ${n(y)}Q${n(bendX)} ${n(bendY)} ${n(endX)} ${n(endY)}`)
  }
  ribbon(rig.ribbonL, -1, 1)
  ribbon(rig.ribbonR, 1, 0.8)
  put(rig.sashTail, 'transform', `rotate(${n(clamp(-s.turn * 24 + flutter * 2, -36, 36))} 61 110)`)
  // Resting on his knee while he sits, so it does not cover his hands
  put(rig.gourd, 'transform', `${sitting ? 'translate(16 8) ' : ''}rotate(${n(-s.turn * 16 + swing * 12 * effort + breath * 2)} 80 110)`)

  if (flying) {
    // The light streams away from where he is heading
    const wake = (Math.atan2(s.vx, -s.vy) * 180) / Math.PI
    put(rig.sword, 'transform', `rotate(${n(s.turn * 10)} 70 160)`)
    put(rig.trail, 'transform', `translate(70 160) rotate(${n(wake)})`)
    put(rig.trail, 'opacity', n(clamp(speed / 1200, 0.15, 0.8)))
  }

  // Two tiny swords come out of the gourd and keep watch while he meditates
  const swordlet = (el: SVGElement, dir: 1 | -1) => {
    show(el, floating)
    const bob = Math.sin(time * 2.1 + dir) * 5
    put(el, 'transform', `translate(${n(70 + dir * 56)} ${n(86 + float + bob)}) rotate(${n(dir * 6 + bob * 0.8)})`)
  }
  swordlet(rig.swordletA, -1)
  swordlet(rig.swordletB, 1)
  if (floating) put(rig.aura, 'transform', `translate(70 88) scale(${(1 + Math.sin(time * 1.8) * 0.05).toFixed(3)})`)
}
