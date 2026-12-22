import { clamp } from '~/scenery/math'
import { JUMP_TIME, type DiscipleState } from './motion'

type Part =
  | 'body' | 'torso' | 'head' | 'face' | 'front' | 'back' | 'frontBody' | 'backBody' | 'collar'
  | 'legL' | 'legLOutline' | 'legR' | 'legROutline' | 'shoeL' | 'shoeR'
  | 'armL' | 'armLOutline' | 'armR' | 'armROutline' | 'handL' | 'handR'
  | 'ribbonL' | 'ribbonR' | 'sashTail' | 'gourd' | 'buns' | 'eyesOpen' | 'eyesClosed'
  | 'shadow' | 'sword' | 'trail' | 'aura' | 'lotus' | 'legs' | 'arms'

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

function limb(line: SVGElement, outline: SVGElement, from: Point, bend: Point, to: Point) {
  const d = `M${n(from.x)} ${n(from.y)}Q${n(bend.x)} ${n(bend.y)} ${n(to.x)} ${n(to.y)}`
  line.setAttribute('d', d)
  outline.setAttribute('d', d)
}

const HIP_Y = 126
const GROUND = 154

/** Turns the state into a pose. Everything is drawn in a 140 x 170 box, feet at (70, 158). */
export function poseDisciple(rig: Rig, s: DiscipleState, time: number) {
  const running = s.mode === 'run'
  const flying = s.mode === 'fly'
  const sitting = s.mode === 'meditate'
  const facingFront = s.facing === 1 || sitting
  const effort = running ? clamp(Math.abs(s.speed) / 420, 0.35, 1) : 0
  const swing = Math.sin(s.phase)
  const swingB = Math.cos(s.phase)

  show(rig.front, facingFront)
  show(rig.back, !facingFront)
  show(rig.frontBody, facingFront)
  show(rig.backBody, !facingFront)
  show(rig.collar, facingFront)
  show(rig.sword, flying)
  show(rig.trail, flying)
  show(rig.aura, sitting)
  show(rig.lotus, sitting)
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

  // Legs
  if (!sitting) {
    const side = Math.abs(s.turn)
    const leg = (dir: 1 | -1, up: number, forward: number, line: SVGElement, outline: SVGElement, shoe: SVGElement) => {
      const hip = { x: 70 + dir * 9 * (1 - side * 0.4), y: HIP_Y }
      const raise = hop > 1 ? 9 : Math.max(0, up) * 13 * effort
      const foot = {
        x: 70 + dir * 10 * (1 - side * 0.55) + s.turn * forward * 15 * effort,
        y: GROUND - raise,
      }
      const knee = { x: (hip.x + foot.x) / 2 + s.turn * 5 * effort + (raise / 13) * dir * 2, y: (hip.y + foot.y) / 2 - raise * 0.25 }
      limb(line, outline, hip, knee, foot)
      shoe.setAttribute('transform', `translate(${n(foot.x + s.turn * 3)} ${n(foot.y + 1)}) rotate(${n(raise * s.turn * 2)})`)
    }
    leg(-1, swing, swingB, rig.legL, rig.legLOutline, rig.shoeL)
    leg(1, -swing, -swingB, rig.legR, rig.legROutline, rig.shoeR)
  }

  // Arms
  const waving = s.mode === 'wave'
  const arm = (dir: 1 | -1, line: SVGElement, outline: SVGElement, hand: SVGElement) => {
    const shoulder = { x: 70 + dir * 17, y: 96 }
    let to: Point = { x: 70 + dir * 27, y: 119 + breath * 0.6 }
    let bend: Point = { x: 70 + dir * 27, y: 106 }
    if (running) {
      const beat = swing * dir * effort
      to = { x: 70 + dir * 26 - s.turn * swingB * dir * 12 * effort, y: 113 - beat * 12 }
      bend = { x: 70 + dir * 31, y: 108 - beat * 3 }
    } else if (flying) {
      to = { x: 70 + dir * 37, y: 100 + Math.sin(time * 6 + dir) * 2 }
      bend = { x: 70 + dir * 29, y: 96 }
    } else if (sitting) {
      to = { x: 70 + dir * 6, y: 119 }
      bend = { x: 70 + dir * 27, y: 118 }
    } else if (hop > 1) {
      to = { x: 70 + dir * 33, y: 78 }
      bend = { x: 70 + dir * 31, y: 94 }
    } else if (waving && dir === 1) {
      to = { x: 106 + Math.sin(time * 9) * 6, y: 72 }
      bend = { x: 104, y: 96 }
    }
    limb(line, outline, shoulder, bend, to)
    hand.setAttribute('transform', `translate(${n(to.x)} ${n(to.y)})`)
  }
  arm(-1, rig.armL, rig.armLOutline, rig.handL)
  arm(1, rig.armR, rig.armROutline, rig.handR)

  // Head turns by sliding the face over it
  const glance = s.mode === 'idle' ? clamp(Math.sin(time * 0.7) * 3 - 2, -1, 1) * 0.45 : 0
  const look = running || flying ? s.turn : glance
  const nod = running ? Math.sin(s.phase * 2) * 1.2 * effort : 0
  rig.head.setAttribute('transform', `translate(${n(look * 2)} ${n(nod - breath)}) rotate(${n(sitting ? Math.sin(time * 0.9) * 1.5 : look * 2)} 70 88)`)
  rig.face.setAttribute('transform', `translate(${n(look * 9)} 0)`)
  rig.buns.setAttribute('transform', `translate(${n(-look * 4)} ${n(Math.abs(swing) * 1.8 * effort)})`)
  const blink = time % 3.7 < 0.13
  show(rig.eyesOpen, !sitting && !blink)
  show(rig.eyesClosed, sitting || blink)

  // Ribbons and sash trail behind the movement
  const stream = clamp(-s.speed / 26, -26, 26)
  const flutter = Math.sin(time * (running || flying ? 17 : 2.4)) * (running || flying ? 4 : 1.6)
  const ribbon = (el: SVGElement, x: number, dir: 1 | -1) => {
    const endX = x + dir * 14 - s.turn * Math.min(24, Math.abs(stream)) + flutter
    const endY = 40 + (Math.abs(stream) > 2 ? stream : 24)
    el.setAttribute('d', `M${x} 42Q${n(x + dir * 14)} ${n((42 + endY) / 2 + 4)} ${n(endX)} ${n(endY)}`)
  }
  ribbon(rig.ribbonL, 40, -1)
  ribbon(rig.ribbonR, 100, 1)
  rig.sashTail.setAttribute('transform', `rotate(${n(clamp(-s.turn * 28 + flutter * 2, -40, 40))} 62 114)`)
  rig.gourd.setAttribute('transform', `rotate(${n(-s.turn * 16 + swing * 12 * effort + breath * 2)} 88 113)`)

  if (flying) {
    const down = s.speed > 0
    rig.sword.setAttribute('transform', `rotate(${n(s.turn * 10)} 70 160)`)
    rig.trail.setAttribute('transform', `translate(70 160) scale(1 ${down ? -1 : 1})`)
    rig.trail.setAttribute('opacity', n(clamp(Math.abs(s.speed) / 1200, 0.15, 0.8)))
  }
  if (sitting) rig.aura.setAttribute('transform', `translate(70 96) scale(${(1 + Math.sin(time * 1.8) * 0.05).toFixed(3)})`)
}
