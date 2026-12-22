import { gateSprite, houseSprite, pavilionSprite, rockSprite, type Waterfall } from './landmarks'
import { hitsText, slotOf, type PageLayout } from './layout'
import { between, clamp, createNoise, createRng, lerp, smoothstep } from './math'
import { css, mix, toneAt, TONES, type Tone, type ToneStop } from './palette'
import { createPlantLibrary, PLANT_FOOT, type PlantKind } from './plants'
import { bake, lobes, type Sprite } from './shapes'
import { createStripCache, type Strip, type StripCache } from './strips'
import { buildTrail, type Trail } from './trail'

/** Something standing on a hill. x and y are the point where it touches the ground. */
export interface Prop {
  sprite: Sprite
  x: number
  y: number
  scale: number
  foot: number
  /** 0 for rocks and buildings */
  sway: number
  phase: number
  flip: boolean
}

export interface Cloud {
  sprite: Sprite
  x: number
  y: number
  scale: number
  speed: number
  alpha: number
  /** Sideways push from the pointer */
  push: number
}

export interface Hill {
  y: number
  /** Below 1 the hill moves a little slower than the page */
  depth: number
  /** Highest and lowest point of the crest */
  top: number
  low: number
  strip: Strip
  props: Prop[]
  clouds: Cloud[]
}

export interface Ridge {
  /** Lowest point of the crest */
  low: number
  strip: Strip
  depth: number
}

export interface World {
  layout: PageLayout
  trail: Trail
  stops: ToneStop[]
  ridges: Ridge[]
  heroClouds: Cloud[]
  hills: Hill[]
  /** Height of the first hill at x. Above it there is only sky. */
  summitAt(x: number): number
  waterfall: Waterfall | null
  river: { top: number }
  /** Drawn after the trail, so the trail runs under its roof */
  gate: { x: number; y: number; sprite: Sprite; scale: number }
  /** The trail in pieces, from top to bottom */
  trailStrips: Strip[]
  strips: StripCache
}

const MIN_DEPTH = 0.94
const TRAIL_PIECE = 480
const EDGE = 60

function buildStops(layout: PageLayout): ToneStop[] {
  const middle = (id: Parameters<typeof slotOf>[1]) => {
    const s = slotOf(layout, id)
    return (s.contentTop + s.contentBottom) / 2
  }
  const jobs = slotOf(layout, 'experience')
  const contact = slotOf(layout, 'contact')
  const gap = contact.contentTop - jobs.contentBottom
  return [
    { y: 0, tone: TONES.dawn },
    { y: middle('about'), tone: TONES.morning },
    { y: middle('skills'), tone: TONES.day },
    { y: slotOf(layout, 'work').contentTop + 300, tone: TONES.day },
    { y: slotOf(layout, 'work').contentBottom, tone: TONES.late },
    { y: middle('experience'), tone: TONES.golden },
    { y: jobs.contentBottom + gap * 0.2, tone: TONES.golden },
    { y: jobs.contentBottom + gap * 0.52, tone: TONES.sunset },
    { y: contact.contentTop - gap * 0.14, tone: TONES.dusk },
    { y: layout.height, tone: TONES.dusk },
  ]
}

function verticalGradient(ctx: CanvasRenderingContext2D, stops: ToneStop[], height: number, color: (t: Tone) => string) {
  const fill = ctx.createLinearGradient(0, 0, 0, height)
  for (const stop of stops) fill.addColorStop(clamp(stop.y / height, 0, 1), color(stop.tone))
  return fill
}

export function buildWorld(ctx: CanvasRenderingContext2D, layout: PageLayout): World {
  const { width, height, viewport, compact } = layout
  const trail = buildTrail(layout)
  const stops = buildStops(layout)
  const plants = createPlantLibrary()
  const rng = createRng(2026)
  const about = slotOf(layout, 'about')
  const skills = slotOf(layout, 'skills')
  const contact = slotOf(layout, 'contact')

  const waterfall: Waterfall = compact
    ? { x: width * 0.3, top: about.contentBottom + 78, bottom: skills.contentTop - 66, width: 54 }
    : { x: 118, top: about.contentTop - 70, bottom: about.contentBottom + 40, width: 92 }
  const river = { top: height - viewport * 0.2 }
  const gate = { x: trail.at(trail.endY).x, y: trail.endY + 6, sprite: gateSprite(), scale: compact ? 0.62 : 0.95 }

  // Clouds share a few baked shapes
  const cloudSprites = [0, 1, 2].map((i) =>
    bake(320, 110, (c) => {
      const r = createRng(500 + i)
      const fill = c.createLinearGradient(0, 10, 0, 104)
      fill.addColorStop(0, 'rgb(255 255 255 / 0.95)')
      fill.addColorStop(1, 'rgb(255 255 255 / 0)')
      c.fillStyle = fill
      c.fill(lobes(150 + i * 10, 100, 280 - i * 24, 66, 7 + i, r))
    }),
  )
  const makeCloud = (x: number, y: number, scale: number, alpha: number): Cloud => ({
    sprite: cloudSprites[Math.floor(rng() * 3)]!,
    x,
    y,
    scale,
    alpha,
    speed: between(rng, 4, 11) * (rng() > 0.5 ? 1 : -1),
    push: 0,
  })

  // Hills, from the summit down to the river
  const hills: Hill[] = []
  let summitAt = (_x: number): number => trail.startY
  const spacing = compact ? 210 : 290
  const firstY = trail.startY
  const lastY = river.top - viewport * 0.1
  const count = Math.max(6, Math.round((lastY - firstY) / spacing))
  for (let i = 0; i <= count; i++) {
    const y = lerp(firstY, lastY, i / count)
    const isSummit = i === 0
    const isFoot = i === count
    const noise = createNoise(40 + i * 7)
    const swell = compact ? 26 : 52
    const summitX = trail.at(firstY).x
    const crest = (x: number) => {
      const wave = noise(x / 330 + i) * swell + noise(x / 90 + 50) * swell * 0.16
      if (isFoot) return y + wave * 0.3
      if (!isSummit) return y + wave
      const away = Math.abs(x - summitX) / (compact ? width * 0.75 : width * 0.55)
      const flat = compact ? 0.16 : 0.13
      const drop = smoothstep(flat, 1, away) * viewport * (compact ? 0.1 : 0.27)
      return y - 6 + drop + wave * 0.35 * smoothstep(flat, 0.5, away)
    }

    if (isSummit) summitAt = crest

    const tone = toneAt(stops, y + 60)
    const shape = new Path2D()
    const lines = new Path2D()
    let top = Infinity
    let low = -Infinity
    shape.moveTo(-EDGE, height + viewport)
    for (let x = -EDGE; x <= width + EDGE; x += 14) {
      const cy = crest(x)
      top = Math.min(top, cy)
      low = Math.max(low, cy)
      shape.lineTo(x, cy)
    }
    shape.lineTo(width + EDGE, height + viewport)
    shape.closePath()
    for (const [n, offset] of [9, 23, 43, 70].entries()) {
      let drawing = false
      for (let x = -EDGE; x <= width + EDGE; x += 14) {
        const show = noise(x / 120 + n * 9) > -0.15 + n * 0.12
        const ly = crest(x) + offset * (1 + noise(x / 200 + n) * 0.3)
        if (show && drawing) lines.lineTo(x, ly)
        else if (show) lines.moveTo(x, ly)
        drawing = show
      }
    }
    const base = i % 2 ? tone.hillB : tone.hillA
    const fadeTone = toneAt(stops, y + spacing * 1.5)
    const fill = ctx.createLinearGradient(0, top, 0, top + spacing * 1.7)
    fill.addColorStop(0, css(base))
    fill.addColorStop(0.35, css(mix(base, fadeTone.fade, 0.42)))
    fill.addColorStop(1, css(fadeTone.fade))

    const props: Prop[] = []
    const depth = isSummit || isFoot ? 1 : between(rng, MIN_DEPTH, 1)

    const isFree = (x: number, footY: number, w: number, h: number) => {
      if (hitsText(layout, x - w / 2, footY - h, x + w / 2, footY + 6, compact ? 8 : 26)) return false
      const clear = trail.width / 2 + w * 0.36 + 12
      for (let ty = footY - h; ty <= footY + 14; ty += 24) {
        if (ty >= trail.startY - 60 && ty <= trail.endY && Math.abs(trail.at(ty).x - x) < clear) return false
      }
      if (isSummit && Math.abs(x - summitX) < (compact ? 78 : 160)) return false
      const nearFall = Math.abs(x - waterfall.x) < waterfall.width * 1.25 + w * 0.3
      if (nearFall && footY > waterfall.top - 60 && footY - h < waterfall.bottom + 40) return false
      const inVillage = footY > gate.y - viewport * 0.26
      return !(inVillage && x > (compact ? 0 : contact.right))
    }

    // Trees and rocks. Several tries per hill, only the free spots are kept.
    const tries = Math.round(width / (compact ? 22 : 46))
    for (let n = 0; n < tries; n++) {
      const x = between(rng, -20, width + 20)
      const footY = crest(x) + between(rng, 6, spacing * 0.62)
      const near = clamp((footY - y) / spacing, 0, 1)
      const isRock = rng() < 0.2
      const scale = (compact ? 0.42 : 0.66) * between(rng, 0.7, 1.15) * (0.82 + near * 0.4)
      if (isRock) {
        const w = between(rng, 60, 130) * (compact ? 0.6 : 1)
        const h = w * between(rng, 0.55, 0.95)
        if (!isFree(x, footY, w, h)) continue
        props.push({ sprite: rockSprite(tone, n * 31 + i, w, h), x, y: footY, scale: 1, foot: h, sway: 0, phase: 0, flip: false })
        continue
      }
      if (!isFree(x, footY, 120 * scale, 190 * scale)) continue
      props.push({
        sprite: plants.get(pickPlant(y, layout, rng()), Math.floor(rng() * 3), tone, i),
        x,
        y: footY,
        scale,
        foot: PLANT_FOOT,
        sway: between(rng, 0.008, 0.02),
        phase: rng() * Math.PI * 2 + x / 160,
        flip: rng() > 0.5,
      })
    }

    if (isSummit) {
      const scale = compact ? 0.56 : 1
      props.push({ sprite: pavilionSprite(), x: summitX, y: firstY + 4, scale, foot: 248, sway: 0, phase: 0, flip: false })
    }
    props.sort((a, b) => a.y - b.y)

    const clouds = Array.from({ length: isFoot ? 0 : compact ? 2 : 3 }, () =>
      makeCloud(between(rng, 0, width), y + spacing * between(rng, 0.55, 0.95), between(rng, 0.7, 1.4) * (compact ? 0.62 : 1), tone.cloudAlpha * between(rng, 0.5, 0.9)),
    )
    const strip: Strip = {
      x: 0,
      y: Math.floor(top) - 2,
      width,
      height: 0,
      paint(c) {
        c.fillStyle = fill
        c.fill(shape)
        c.strokeStyle = css(tone.line, 0.3)
        c.lineWidth = 1.5
        c.stroke(lines)
      },
    }
    hills.push({ y, depth, top, low, strip, props, clouds })
  }
  // A hill is only seen down to the crest of the next one. Their depths can pull them apart a little.
  const drift = (1 - MIN_DEPTH) * 2 * (viewport / 2 + spacing * 2)
  hills.forEach((hill, i) => (hill.strip.height = Math.ceil((hills[i + 1]?.low ?? river.top + 20) + drift - hill.strip.y)))

  addCliffs(hills, waterfall, stops)
  addVillage(hills, layout, gate)

  // Far mountains behind the first screen
  const ridges = [0.3, 0.42, 0.56, 0.72].map((depth, i): Ridge => {
    const noise = createNoise(900 + i * 13)
    const base = viewport * (0.54 + i * 0.13)
    const shape = new Path2D()
    shape.moveTo(-EDGE, viewport * 2)
    let top = Infinity
    let low = -Infinity
    for (let x = -EDGE; x <= width + EDGE; x += 10) {
      // 1 - |noise| gives sharp peaks and soft valleys
      const peak = Math.pow(1 - Math.abs(noise(x / (compact ? 90 : 170) + i * 5)), 1.7) * viewport * (0.27 - i * 0.035)
      const y = base - peak - noise(x / 38 + 90) * 9
      top = Math.min(top, y)
      low = Math.max(low, y)
      shape.lineTo(x, y)
    }
    shape.lineTo(width + EDGE, viewport * 2)
    shape.closePath()
    const fill = ctx.createLinearGradient(0, top, 0, base + viewport * 0.14)
    const peakColor = mix([112, 170, 190], TONES.dawn.hillB, 0.75 - i * 0.2)
    fill.addColorStop(0, css(mix(peakColor, [255, 246, 236], 0.42 - i * 0.1)))
    fill.addColorStop(0.55, css(mix(TONES.dawn.hillA, [255, 246, 236], 0.45 - i * 0.08)))
    fill.addColorStop(1, 'rgb(253 236 222)')
    const strip: Strip = {
      x: 0,
      y: Math.floor(top) - 2,
      width,
      height: 0,
      paint(c) {
        c.fillStyle = fill
        c.fill(shape)
      },
    }
    return { low, strip, depth }
  })
  ridges.forEach((ridge, i) => (ridge.strip.height = Math.ceil((ridges[i + 1]?.low ?? hills[0]!.low) + 40 - ridge.strip.y)))
  const heroClouds = Array.from({ length: compact ? 6 : 11 }, (_, i) =>
    makeCloud(between(rng, -60, width), viewport * between(rng, 0.52, 0.98), between(rng, 0.9, 1.9) * (compact ? 0.6 : 1), 0.62 + (i % 3) * 0.14),
  )

  return {
    layout,
    trail,
    stops,
    ridges,
    heroClouds,
    hills,
    summitAt,
    waterfall,
    river,
    gate,
    trailStrips: buildTrailStrips(ctx, trail, stops, layout),
    strips: createStripCache(ctx.canvas.width / width, viewport, ctx.canvas.width * ctx.canvas.height),
  }
}

/** Cuts the trail into pieces that are just wide enough for its bends. */
function buildTrailStrips(ctx: CanvasRenderingContext2D, trail: Trail, stops: ToneStop[], layout: PageLayout): Strip[] {
  const { height, compact } = layout
  const fill = verticalGradient(ctx, stops, height, (t) => css(t.trail))
  const edge = verticalGradient(ctx, stops, height, (t) => css(t.trailEdge))
  const slabs = verticalGradient(ctx, stops, height, (t) => css(mix(t.trail, t.trailEdge, 0.42)))
  const edgeWidth = trail.width + (compact ? 4 : 7)
  const paint = (c: CanvasRenderingContext2D) => {
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.strokeStyle = edge
    c.lineWidth = edgeWidth
    c.stroke(trail.path)
    c.strokeStyle = fill
    c.lineWidth = trail.width
    c.stroke(trail.path)
    c.fillStyle = slabs
    c.fill(trail.slabs)
  }
  const strips: Strip[] = []
  const end = Math.ceil(trail.endY + edgeWidth)
  for (let y = Math.floor(trail.startY - edgeWidth); y < end; y += TRAIL_PIECE) {
    const pieceHeight = Math.min(TRAIL_PIECE, end - y)
    let left = Infinity
    let right = -Infinity
    // A bend just outside the piece can still reach into it
    for (let py = y - edgeWidth; py <= y + pieceHeight + edgeWidth; py += 8) {
      const { x } = trail.at(py)
      left = Math.min(left, x)
      right = Math.max(right, x)
    }
    const x = Math.floor(left - edgeWidth)
    strips.push({ x, y, width: Math.ceil(right + edgeWidth) - x, height: pieceHeight, paint })
  }
  return strips
}

/** Each stretch of the mountain has its own mix of trees. */
function pickPlant(y: number, layout: PageLayout, dice: number): PlantKind {
  if (y < slotOf(layout, 'about').contentTop - 160) return dice < 0.75 ? 'pine' : 'fir'
  if (y < slotOf(layout, 'skills').contentTop - 100) return dice < 0.55 ? 'blossom' : dice < 0.8 ? 'pine' : 'fir'
  if (y < slotOf(layout, 'work').contentTop - 100) return dice < 0.45 ? 'fir' : dice < 0.85 ? 'pine' : 'blossom'
  if (y < slotOf(layout, 'work').contentBottom) return dice < 0.6 ? 'bamboo' : 'fir'
  return dice < 0.55 ? 'blossom' : dice < 0.8 ? 'fir' : 'pine'
}

const hillAt = (hills: Hill[], y: number) => hills.filter((h) => h.y <= y).at(-1) ?? hills[0]!

/** Rock walls on both sides of the waterfall, and boulders at its foot. */
function addCliffs(hills: Hill[], fall: Waterfall, stops: ToneStop[]) {
  const size = fall.width
  const span = fall.bottom - fall.top
  const steps = Math.max(2, Math.round(span / (size * 1.35)))
  for (let i = 0; i <= steps; i++) {
    const y = fall.top + (span * i) / steps + size * 0.5
    const hill = hillAt(hills, y)
    hill.depth = 1
    for (const side of [-1, 1]) {
      const w = size * (1.25 + ((i * 7 + side) % 3) * 0.12)
      const h = w * 1.25
      const sprite = rockSprite(toneAt(stops, y), 700 + i * 5 + side, w, h)
      hill.props.push({ sprite, x: fall.x + side * (size * 0.52 + w * 0.42), y, scale: 1, foot: h, sway: 0, phase: 0, flip: false })
    }
    hill.props.sort((a, b) => a.y - b.y)
  }
}

function addVillage(hills: Hill[], layout: PageLayout, gate: { x: number; y: number }) {
  const { compact, width, viewport } = layout
  const scale = compact ? 0.6 : 1
  const spots: [number, number, number][] = compact
    ? [[-0.36, -0.15, 0.8], [0.02, -0.19, 0.72], [0.3, -0.13, 0.82], [-0.46, -0.02, 1], [0.34, 0.01, 1]]
    : [[-0.19, -0.2, 0.74], [-0.05, -0.25, 0.68], [0.1, -0.21, 0.76], [0.2, -0.13, 0.86], [-0.2, -0.07, 0.92], [-0.17, 0.05, 1.05], [0.17, 0.02, 1.06]]
  for (const [i, [dx, dy, size]] of spots.entries()) {
    const y = gate.y + dy * viewport
    const hill = hillAt(hills, y - 20)
    hill.depth = 1
    hill.props.push({ sprite: houseSprite(i * 11 + 3), x: gate.x + dx * width, y, scale: size * scale, foot: 104, sway: 0, phase: 0, flip: i % 2 === 0 })
    hill.props.sort((a, b) => a.y - b.y)
  }
}
