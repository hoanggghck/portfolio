import { between, createRng } from './math'
import { css, mix, type Rgb, type Tone } from './palette'
import { bake, roof, type Sprite } from './shapes'

const OCHRE: Rgb = [196, 146, 88]
const AZURITE: Rgb = [58, 120, 150]
const TILE = '#2f6f86'
const TILE_DARK = '#1f4f63'
const WOOD = '#8f3b2c'
const WOOD_DARK = '#6a2a22'
const INK = '#12323a'
const GLOW = '#ffc46b'

/** Rock painted the old way: ochre foot, green shoulders, blue peak. */
export function rockSprite(tone: Tone, seed: number, width: number, height: number): Sprite {
  return bake(width, height, (ctx) => {
    const rng = createRng(seed)
    const w = width - 6
    const h = height - 6
    const top: [number, number][] = [[3, height]]
    const steps = 7
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const dome = Math.pow(Math.sin(Math.PI * (0.025 + t * 0.95)), 0.7)
      top.push([3 + t * w, height - h * dome * between(rng, 0.78, 1)])
    }
    top.push([width - 3, height])
    const shape = new Path2D()
    top.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
    shape.closePath()
    const fill = ctx.createLinearGradient(0, 0, 0, height)
    fill.addColorStop(0, css(mix(AZURITE, tone.hillB, 0.35)))
    fill.addColorStop(0.45, css(mix(tone.treeMid, tone.hillA, 0.45)))
    fill.addColorStop(1, css(mix(OCHRE, tone.fade, 0.25)))
    ctx.fillStyle = fill
    ctx.lineJoin = 'round'
    ctx.fill(shape)
    ctx.save()
    ctx.clip(shape)
    ctx.strokeStyle = css(tone.treeDark, 0.32)
    ctx.lineWidth = 1.6
    for (let i = 1; i < top.length - 1; i++) {
      const [x, y] = top[i]!
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + between(rng, -10, 4), y + h * 0.3, x + between(rng, -12, 16), y + h * between(rng, 0.45, 0.8))
      ctx.stroke()
    }
    ctx.restore()
    // Outline the skyline only, then let the foot sink into the grass
    ctx.strokeStyle = css(tone.treeDark, 0.75)
    ctx.lineWidth = 2
    ctx.beginPath()
    top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.stroke()
    ctx.globalCompositeOperation = 'destination-out'
    const melt = ctx.createLinearGradient(0, height * 0.7, 0, height * 0.97)
    melt.addColorStop(0, 'rgb(0 0 0 / 0)')
    melt.addColorStop(1, 'rgb(0 0 0 / 1)')
    ctx.fillStyle = melt
    ctx.fillRect(-2, height * 0.7, width + 4, height * 0.3 + 4)
  })
}

/** The pavilion on the summit, where the walk starts. */
export function pavilionSprite(): Sprite {
  return bake(260, 250, (ctx) => {
    const cx = 130
    ctx.fillStyle = '#d9cfb8'
    ctx.fillRect(38, 226, 184, 12)
    ctx.fillStyle = '#c3b697'
    ctx.fillRect(26, 236, 208, 12)
    ctx.fillStyle = 'rgb(255 236 200 / 0.55)'
    ctx.fillRect(62, 140, 136, 86)
    for (const x of [58, 98, 154, 194]) {
      ctx.fillStyle = x === 58 || x === 194 ? WOOD : WOOD_DARK
      ctx.fillRect(x, 132, 9, 94)
    }
    ctx.strokeStyle = WOOD
    ctx.lineWidth = 3
    for (const [from, to] of [[62, 102], [158, 200]] as const) {
      ctx.strokeRect(from, 198, to - from, 26)
      ctx.beginPath()
      ctx.moveTo(from, 211)
      ctx.lineTo(to, 211)
      ctx.stroke()
    }
    ctx.fillStyle = WOOD
    ctx.fillRect(50, 126, 160, 9)
    const paintRoof = (y: number, half: number, height: number) => {
      const shape = roof(cx, y, half, height)
      const fill = ctx.createLinearGradient(0, y - height, 0, y)
      fill.addColorStop(0, TILE)
      fill.addColorStop(1, TILE_DARK)
      ctx.fillStyle = fill
      ctx.fill(shape)
      ctx.save()
      ctx.clip(shape)
      ctx.strokeStyle = 'rgb(255 255 255 / 0.16)'
      ctx.lineWidth = 2
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath()
        ctx.moveTo(cx + i * half * 0.045, y - height)
        ctx.quadraticCurveTo(cx + i * half * 0.07, y - height * 0.3, cx + i * half * 0.13, y + 10)
        ctx.stroke()
      }
      ctx.restore()
    }
    paintRoof(128, 122, 44)
    ctx.fillStyle = WOOD_DARK
    ctx.fillRect(92, 66, 76, 20)
    paintRoof(70, 84, 40)
    ctx.fillStyle = '#c98a35'
    ctx.beginPath()
    ctx.arc(cx, 24, 7, 0, Math.PI * 2)
    ctx.arc(cx, 13, 4.5, 0, Math.PI * 2)
    ctx.fill()
  })
}

export function houseSprite(seed: number): Sprite {
  return bake(150, 110, (ctx) => {
    const rng = createRng(seed)
    ctx.fillStyle = '#54486f'
    ctx.fillRect(28, 54, 94, 50)
    ctx.fillStyle = '#3d3459'
    ctx.fillRect(28, 92, 94, 12)
    ctx.shadowColor = GLOW
    ctx.shadowBlur = 14
    ctx.fillStyle = GLOW
    const door = rng() > 0.5
    ctx.fillRect(38, 64, 20, 18)
    ctx.fillRect(92, 64, 20, 18)
    if (door) ctx.fillRect(66, 62, 18, 42)
    ctx.shadowBlur = 0
    ctx.strokeStyle = '#3d3459'
    ctx.lineWidth = 2
    for (const x of [48, 102]) {
      ctx.beginPath()
      ctx.moveTo(x, 64)
      ctx.lineTo(x, 82)
      ctx.moveTo(x - 10, 73)
      ctx.lineTo(x + 10, 73)
      ctx.stroke()
    }
    const fill = ctx.createLinearGradient(0, 14, 0, 60)
    fill.addColorStop(0, '#27356a')
    fill.addColorStop(1, '#151e47')
    ctx.fillStyle = fill
    ctx.fill(roof(75, 58, 68, 38))
  })
}

/** Village gate at the end of the trail. */
export function gateSprite(): Sprite {
  return bake(240, 220, (ctx) => {
    for (const x of [48, 180]) {
      ctx.fillStyle = '#a8443a'
      ctx.fillRect(x, 70, 14, 142)
      ctx.fillStyle = '#6d4a6b'
      ctx.fillRect(x - 6, 200, 26, 14)
    }
    ctx.fillStyle = '#8d352f'
    ctx.fillRect(36, 88, 170, 12)
    ctx.fillRect(48, 116, 146, 8)
    ctx.fillStyle = '#24305f'
    ctx.fillRect(88, 94, 66, 26)
    ctx.strokeStyle = '#d9a24e'
    ctx.lineWidth = 2
    ctx.strokeRect(91, 97, 60, 20)
    ctx.fillStyle = '#e9b862'
    for (const x of [101, 115, 129]) ctx.fillRect(x, 103, 9, 8)
    const fill = ctx.createLinearGradient(0, 20, 0, 84)
    fill.addColorStop(0, '#6f8fcb')
    fill.addColorStop(1, '#2f4788')
    ctx.fillStyle = fill
    ctx.strokeStyle = '#e0ac58'
    ctx.lineWidth = 2.5
    for (const shape of [roof(121, 80, 112, 38), roof(121, 48, 66, 28)]) {
      ctx.fill(shape)
      ctx.stroke(shape)
    }
  })
}

export function drawLantern(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, glow: number) {
  if (glow > 0.02) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, size * 4.4)
    halo.addColorStop(0, `rgb(255 196 107 / ${0.55 * glow})`)
    halo.addColorStop(1, 'rgb(255 196 107 / 0)')
    ctx.fillStyle = halo
    ctx.fillRect(x - size * 4.4, y - size * 4.4, size * 8.8, size * 8.8)
  }
  ctx.fillStyle = glow > 0.4 ? '#f0603c' : '#b93226'
  ctx.beginPath()
  ctx.ellipse(x, y, size, size * 0.86, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = glow > 0.4 ? '#ffd38a' : '#d9583f'
  ctx.beginPath()
  ctx.ellipse(x, y, size * 0.42, size * 0.84, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = INK
  ctx.fillRect(x - size * 0.42, y - size * 1.04, size * 0.84, size * 0.24)
  ctx.fillRect(x - size * 0.42, y + size * 0.8, size * 0.84, size * 0.24)
  ctx.strokeStyle = '#d9a24e'
  ctx.lineWidth = Math.max(1, size * 0.12)
  ctx.beginPath()
  ctx.moveTo(x, y + size)
  ctx.lineTo(x, y + size * 1.7)
  ctx.stroke()
}

export interface Waterfall {
  x: number
  top: number
  bottom: number
  width: number
}

export function drawWaterfall(ctx: CanvasRenderingContext2D, fall: Waterfall, time: number) {
  const { x, top, bottom, width } = fall
  const half = width / 2
  const water = ctx.createLinearGradient(0, top, 0, bottom)
  water.addColorStop(0, '#d8eff2')
  water.addColorStop(0.5, '#a9d8e2')
  water.addColorStop(1, '#eefafa')
  ctx.fillStyle = water
  ctx.beginPath()
  ctx.moveTo(x - half * 0.7, top)
  ctx.quadraticCurveTo(x - half * 0.8, (top + bottom) / 2, x - half * 1.1, bottom)
  ctx.lineTo(x + half * 1.1, bottom)
  ctx.quadraticCurveTo(x + half * 0.8, (top + bottom) / 2, x + half * 0.7, top)
  ctx.quadraticCurveTo(x, top - 8, x - half * 0.7, top)
  ctx.fill()

  ctx.lineCap = 'round'
  for (let i = 0; i < 9; i++) {
    const t = i / 8 - 0.5
    ctx.strokeStyle = i % 3 ? 'rgb(255 255 255 / 0.85)' : 'rgb(74 150 175 / 0.45)'
    ctx.lineWidth = i % 2 ? 2 : 3
    ctx.setLineDash([26 + i * 5, 20 + ((i * 13) % 24)])
    ctx.lineDashOffset = -time * (150 + ((i * 37) % 60))
    ctx.beginPath()
    ctx.moveTo(x + t * width * 0.62, top + 3)
    ctx.quadraticCurveTo(x + t * width * 0.72, (top + bottom) / 2, x + t * width, bottom)
    ctx.stroke()
  }
  ctx.setLineDash([])

  // Spray at the foot
  for (let i = 0; i < 12; i++) {
    const life = (time * 0.7 + i / 12) % 1
    const px = x + (((i * 47) % 100) / 50 - 1) * width * (0.55 + life * 0.35)
    const size = width * (0.12 + life * 0.18)
    ctx.fillStyle = `rgb(255 255 255 / ${0.75 * (1 - life)})`
    ctx.beginPath()
    ctx.arc(px, bottom - life * width * 0.36, size, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** Crane seen from the side. `flap` runs from -1 to 1. */
export function drawCrane(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, flap: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  const wing = (back: boolean) => {
    const lift = flap * 13 + 5
    const tipX = back ? 5 : -13
    const tipY = -lift * (back ? 1.35 : 1.6)
    ctx.beginPath()
    ctx.moveTo(-5, 0)
    ctx.quadraticCurveTo(tipX - 5, tipY * 0.45, tipX, tipY)
    ctx.quadraticCurveTo(tipX + 9, tipY * 0.6, 7, 0)
    ctx.closePath()
    // White wing with a dark tip
    const feathers = ctx.createLinearGradient(0, 0, tipX * 0.6, tipY)
    feathers.addColorStop(0, back ? '#dbe7e6' : '#ffffff')
    feathers.addColorStop(0.6, back ? '#dbe7e6' : '#ffffff')
    feathers.addColorStop(0.72, '#23323a')
    ctx.fillStyle = feathers
    ctx.fill()
  }
  wing(true)
  ctx.strokeStyle = '#23323a'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(-9, 1)
  ctx.lineTo(-24, 3)
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.ellipse(0, 0, 11, 3.8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(9, -1)
  ctx.quadraticCurveTo(15, -2, 21, -5)
  ctx.stroke()
  ctx.fillStyle = '#c63d2f'
  ctx.beginPath()
  ctx.arc(22, -6, 1.8, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#23323a'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(23, -5)
  ctx.lineTo(28, -4)
  ctx.stroke()
  wing(false)
  ctx.restore()
}
