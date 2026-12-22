import { clamp, lerp } from '~/scenery/math'
import { JUMP_TIME, type DiscipleState } from './motion'

type Part =
  | 'body' | 'torso' | 'head' | 'face' | 'front' | 'back' | 'frontBody' | 'backBody' | 'chest'
  | 'legs' | 'legL' | 'legR' | 'shoeL' | 'shoeR'
  | 'armL' | 'armR' | 'handL' | 'handR'
  | 'skirt' | 'skirtShade' | 'skirtHem' | 'robe' | 'lotus'
  | 'topknot' | 'ears' | 'ribbonL' | 'ribbonR' | 'sashTail' | 'gourd'
  | 'eyesOpen' | 'eyesClosed' | 'smile' | 'laugh'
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
const show = (el: SVGElement, visible: boolean) => el.setAttribute('display', visible ? 'inline' : 'none')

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
  el.setAttribute(
    'd',
    `M${at(from, a, start)}Q${at(bend, m, mid)} ${at(to, b, end)}L${at(to, b, -end)}Q${at(bend, m, -mid)} ${at(from, a, -start)}Z`,
  )
}

const HIP_Y = 124
const GROUND = 152
const WAIST_Y = 107
const HEM_Y = 134
const KNOT_Y = 23

/** Turns the state into a pose. Everything is drawn in a 140 x 170 box, feet at (70, 158). */
export function poseDisciple(rig: Rig, s: DiscipleState, time: number) {
  const running = s.mode === 'run'
  const flying = s.mode === 'fly'
  const sitting = s.mode === 'meditate'
  const waving = s.mode === 'wave'
  const facingFront = s.facing === 1 || sitting
  const effort = running ? clamp(Math.abs(s.speed) / 420, 0.35, 1) : 0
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
  show(rig.hiltFront, !flying)
  show(rig.hiltBack, !flying)
  show(rig.aura, sitting)
  show(rig.lotus, sitting)
  show(rig.robe, !sitting)
  show(rig.legs, !sitting)

  // Whole body: bounce when running, breathe when still, float when meditating or flying
  const jumpT = s.jump > 0 ? 1 - s.jump / JUMP_TIME : 0
  const hop = Math.sin(jumpT * Math.PI) * 34
  const bounce = running ? -Math.abs(swing) * 5 * effort : 0
  const float = sitting ? -13 + Math.sin(time * 1.8) * 3 : flying ? -16 + Math.sin(time * 5) * 2 : 0
  const breath = running ? 0 : Math.sin(time * 2.2) * 0.9
  const lean = running ? s.turn * 11 * effort : flying ? s.turn * 14 : 0
  rig.body.setAttribute('transform', `translate(0 ${n(bounce + float - hop)}) rotate(${n(lean)} 70 150)`)
  rig.torso.setAttribute('transform', `translate(0 ${n(-breath * 0.5)})`)
  const lift = clamp((hop - float - 6) / 40, 0, 0.6)
  rig.shadow.setAttribute('transform', `translate(70 158) scale(${n(1 - lift * 0.5)} 1)`)
  rig.shadow.setAttribute('opacity', n(0.28 - lift * 0.2))

  const flutter = Math.sin(time * (running || flying ? 17 : 2.4)) * (running || flying ? 4 : 1.6)

  if (!sitting) {
    // Legs
    const side = Math.abs(s.turn)
    const leg = (dir: 1 | -1, up: number, forward: number, line: SVGElement, shoe: SVGElement) => {
      const hip = { x: 70 + dir * 8 * (1 - side * 0.4), y: HIP_Y }
      const raise = hop > 1 ? 9 : Math.max(0, up) * 13 * effort
      const foot = {
        x: 70 + dir * 9 * (1 - side * 0.55) + s.turn * forward * 15 * effort,
        y: GROUND - raise,
      }
      const knee = { x: (hip.x + foot.x) / 2 + s.turn * 5 * effort + (raise / 13) * dir * 2, y: (hip.y + foot.y) / 2 - raise * 0.25 }
      limb(line, hip, knee, foot, 7, 5)
      shoe.setAttribute('transform', `translate(${n(foot.x + s.turn * 2)} ${n(foot.y + 1)}) rotate(${n(raise * s.turn * 2)})`)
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
    rig.skirt.setAttribute('d', `M54 ${WAIST_Y}Q${n(50 + drag * 0.2)} 121 ${hem}Q${n(90 + drag * 0.2)} 121 86 ${WAIST_Y}Z`)
    rig.skirtHem.setAttribute('d', `M${n(hemL.x + 1.6)} ${n(hemL.y - 2.6)}Q${n(hemX)} ${n(hemY - 2.6)} ${n(hemR.x - 1.6)} ${n(hemR.y - 2.6)}`)
    rig.skirtShade.setAttribute('d', `M77 ${WAIST_Y}Q${n(79 + drag * 0.3)} 121 ${n(hemX + 9)} ${n(hemY - 3)}L${n(hemR.x)} ${n(hemR.y)}Q${n(90 + drag * 0.2)} 121 86 ${WAIST_Y}Z`)
  }

  // Arms
  const arm = (dir: 1 | -1, line: SVGElement, hand: SVGElement) => {
    const shoulder = { x: 70 + dir * 13, y: 88 }
    let to: Point = { x: 70 + dir * 25, y: 113 + breath * 0.6 }
    let bend: Point = { x: 70 + dir * 23, y: 98 }
    if (running) {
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
    } else if (hop > 1) {
      to = { x: 70 + dir * 35, y: 70 }
      bend = { x: 70 + dir * 29, y: 88 }
    } else if (waving && dir === 1) {
      to = { x: 107 + Math.sin(time * 9) * 5, y: 67 }
      bend = { x: 101, y: 90 }
    }
    limb(line, shoulder, bend, to, 6, 8.5)
    const angle = (Math.atan2(to.y - bend.y, to.x - bend.x) * 180) / Math.PI - 90
    hand.setAttribute('transform', `translate(${n(to.x)} ${n(to.y)}) rotate(${n(angle)})`)
  }
  arm(-1, rig.armL, rig.handL)
  arm(1, rig.armR, rig.handR)

  // Head turns by sliding the face over it
  const glance = s.mode === 'idle' ? clamp(Math.sin(time * 0.7) * 3 - 2, -1, 1) * 0.45 : 0
  const look = running || flying ? s.turn : glance
  const nod = running ? Math.sin(s.phase * 2) * 1.2 * effort : 0
  const headX = look * 2
  const headY = nod - breath
  rig.head.setAttribute('transform', `translate(${n(headX)} ${n(headY)}) rotate(${n(sitting ? Math.sin(time * 0.9) * 1.5 : look * 2)} 70 80)`)
  rig.face.setAttribute('transform', `translate(${n(look * 6)} 0)`)
  rig.ears.setAttribute('transform', `translate(${n(-look * 2)} 0)`)
  rig.topknot.setAttribute('transform', `translate(${n(-look * 2)} ${n(Math.abs(swing) * 1.2 * effort)})`)
  const blink = time % 3.7 < 0.13
  show(rig.eyesOpen, !sitting && !blink)
  show(rig.eyesClosed, sitting || blink)
  const laughing = waving || hop > 1
  show(rig.laugh, laughing)
  show(rig.smile, !laughing)

  // Hair ribbons drift beside the topknot at rest and stream behind him on the move
  const stream = clamp(-s.speed / 20, -28, 28)
  const rush = clamp(Math.abs(stream) / 9, 0, 1)
  const ribbon = (el: SVGElement, dir: 1 | -1, length: number) => {
    const x = 70 + headX + dir * 3
    const y = KNOT_Y + headY
    const spread = stream > 0 ? 36 : 15
    const endX = x + lerp(dir * 31, dir * spread - s.turn * 34, rush) * length + flutter
    const endY = y + lerp(7 - flutter * 1.5, stream * 1.1 + Math.abs(s.turn) * 8, rush) * length
    const bendX = x + lerp(dir * 17, dir * spread * 0.9 - s.turn * 12, rush) * length
    const bendY = y + lerp(-13 + flutter * 2, stream * 0.3 - flutter, rush)
    el.setAttribute('d', `M${n(x)} ${n(y)}Q${n(bendX)} ${n(bendY)} ${n(endX)} ${n(endY)}`)
  }
  ribbon(rig.ribbonL, -1, 1)
  ribbon(rig.ribbonR, 1, 0.8)
  rig.sashTail.setAttribute('transform', `rotate(${n(clamp(-s.turn * 24 + flutter * 2, -36, 36))} 61 110)`)
  // Resting on his knee while he sits, so it does not cover his hands
  rig.gourd.setAttribute('transform', `${sitting ? 'translate(16 8) ' : ''}rotate(${n(-s.turn * 16 + swing * 12 * effort + breath * 2)} 80 110)`)

  if (flying) {
    const down = s.speed > 0
    rig.sword.setAttribute('transform', `rotate(${n(s.turn * 10)} 70 160)`)
    rig.trail.setAttribute('transform', `translate(70 160) scale(1 ${down ? -1 : 1})`)
    rig.trail.setAttribute('opacity', n(clamp(Math.abs(s.speed) / 1200, 0.15, 0.8)))
  }

  // Two tiny swords come out of the gourd and keep watch while he meditates
  const swordlet = (el: SVGElement, dir: 1 | -1) => {
    show(el, sitting)
    const bob = Math.sin(time * 2.1 + dir) * 5
    el.setAttribute('transform', `translate(${n(70 + dir * 56)} ${n(86 + float + bob)}) rotate(${n(dir * 6 + bob * 0.8)})`)
  }
  swordlet(rig.swordletA, -1)
  swordlet(rig.swordletB, 1)
  if (sitting) rig.aura.setAttribute('transform', `translate(70 88) scale(${(1 + Math.sin(time * 1.8) * 0.05).toFixed(3)})`)
}
