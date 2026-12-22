import { drawCrane, drawLantern, drawWaterfall } from './landmarks'
import { clamp } from './math'
import type { Pointer } from './particles'
import { drawWind, gustAt } from './wind'
import type { Cloud, World } from './world'

const CLOUD_REACH = 210

export interface Frame {
  scroll: number
  time: number
  dt: number
  pointer: Pointer
}

function drawCloud(ctx: CanvasRenderingContext2D, cloud: Cloud, screenY: number, width: number, frame: Frame) {
  const w = cloud.sprite.width * cloud.scale
  const h = cloud.sprite.height * cloud.scale
  const lap = width + w * 2
  const x = ((((cloud.x + cloud.speed * frame.time + w) % lap) + lap) % lap) - w
  const { pointer } = frame

  // Mist parts around the pointer, then drifts back
  const dx = x + cloud.push - pointer.x
  const near = pointer.active ? Math.max(0, 1 - Math.hypot(dx, (screenY - pointer.y) * 1.6) / CLOUD_REACH) : 0
  const target = near * (dx < 0 ? -1 : 1) * 130
  cloud.push += (target - cloud.push) * Math.min(1, frame.dt * (near ? 3.5 : 0.8))

  ctx.globalAlpha = cloud.alpha
  ctx.drawImage(cloud.sprite.image, x + cloud.push - w / 2, screenY - h * 0.7, w, h)
  ctx.globalAlpha = 1
}

function drawSun(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  const halo = ctx.createRadialGradient(x, y, radius * 0.7, x, y, radius * 4)
  halo.addColorStop(0, 'rgb(255 228 190 / 0.85)')
  halo.addColorStop(1, 'rgb(255 228 190 / 0)')
  ctx.fillStyle = halo
  ctx.fillRect(x - radius * 4, y - radius * 4, radius * 8, radius * 8)
  ctx.fillStyle = '#f4775a'
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

function drawHero(ctx: CanvasRenderingContext2D, world: World, frame: Frame) {
  const { width, viewport, compact } = world.layout
  const { scroll, time } = frame
  const sky = ctx.createLinearGradient(0, 0, 0, viewport * 0.8)
  sky.addColorStop(0, '#bfe0e6')
  sky.addColorStop(0.5, '#e9ece0')
  sky.addColorStop(1, '#fbdcc6')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, viewport)

  // Phones have text at the top, so there the sun rises between the ridges
  if (!compact) drawSun(ctx, width * 0.575, viewport * 0.24 - scroll * 0.18, 58)

  world.ridges.forEach((ridge, i) => {
    if (compact && i === 2) drawSun(ctx, width * 0.86, world.trail.startY - 128 - scroll * 0.5, 32)
    ctx.save()
    ctx.translate(0, -scroll * ridge.depth)
    ctx.fillStyle = ridge.fill
    ctx.fill(ridge.shape)
    ctx.restore()
    for (let c = i; c < world.heroClouds.length; c += 4) {
      const cloud = world.heroClouds[c]!
      drawCloud(ctx, cloud, cloud.y - scroll * (ridge.depth + 0.1), width, frame)
    }
  })

  const flock = compact ? 2 : 4
  for (let i = 0; i < flock; i++) {
    const lap = width + 260
    const x = ((time * 26 + i * 62 + width * 0.55) % lap) - 130
    const y = viewport * (compact ? 0.6 : 0.15) + Math.abs(i - 1) * 26 + Math.sin(time * 0.6 + i) * 8 - scroll * 0.3
    drawCrane(ctx, x, y, compact ? 0.6 : 1 - i * 0.07, Math.sin(time * 3.2 + i * 0.9))
  }
}

function drawRiver(ctx: CanvasRenderingContext2D, world: World, frame: Frame) {
  const { width, height, viewport, compact } = world.layout
  const { scroll, time } = frame
  const top = world.river.top - scroll
  if (top > viewport) return
  const bottom = height - scroll

  ctx.beginPath()
  ctx.moveTo(0, bottom + 4)
  for (let x = 0; x <= width + 20; x += 20) ctx.lineTo(x, top + Math.sin(x / 170) * 9)
  ctx.lineTo(width + 20, bottom + 4)
  ctx.closePath()
  const water = ctx.createLinearGradient(0, top, 0, bottom)
  water.addColorStop(0, '#3f5a94')
  water.addColorStop(1, '#18224c')
  ctx.fillStyle = water
  ctx.fill()

  // The moon is only seen in the water
  const moonX = width * (compact ? 0.24 : 0.47)
  const moonY = top + (bottom - top) * 0.42
  const radius = compact ? 22 : 34
  ctx.fillStyle = '#f6ecd8'
  ctx.beginPath()
  ctx.ellipse(moonX, moonY, radius * (1.12 + Math.sin(time * 1.1) * 0.03), radius * 0.8, 0, 0, Math.PI * 2)
  ctx.fill()
  // Ripples cut through it, wider towards the viewer
  ctx.strokeStyle = '#2f467f'
  ctx.lineCap = 'round'
  for (let i = 0; i < 5; i++) {
    const y = moonY + radius * (-0.12 + i * 0.2)
    const shift = Math.sin(time * 1.3 + i * 1.7) * radius * 0.2
    const half = radius * (0.5 + i * 0.16)
    ctx.lineWidth = radius * (0.05 + i * 0.018)
    ctx.beginPath()
    ctx.moveTo(moonX + shift - half, y)
    ctx.quadraticCurveTo(moonX + shift, y + Math.sin(time * 1.9 + i) * 4, moonX + shift + half, y)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  ctx.strokeStyle = 'rgb(170 195 240 / 0.38)'
  ctx.lineWidth = 1.6
  ctx.lineCap = 'round'
  for (let i = 0; i < (compact ? 14 : 30); i++) {
    const x = ((i * 0.7549) % 1) * (width + 80) - 40 + Math.sin(time * 0.3 + i) * 14
    const y = top + 26 + ((i * 0.5698) % 1) * (bottom - top - 36)
    const length = 22 + ((i * 29) % 40)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + length / 2, y - 4 + Math.sin(time * 2 + i) * 3, x + length, y)
    ctx.stroke()
  }

  for (let i = 0; i < (compact ? 3 : 6); i++) {
    const x = width + 40 - ((time * 9 + i * (width / (compact ? 3 : 6))) % (width + 80))
    const y = top + (bottom - top) * (0.32 + ((i * 37) % 50) / 100) + Math.sin(time * 1.3 + i * 2) * 3
    ctx.fillStyle = 'rgb(255 196 107 / 0.25)'
    ctx.beginPath()
    ctx.ellipse(x, y + 11, 20, 4, 0, 0, Math.PI * 2)
    ctx.fill()
    drawLantern(ctx, x, y, compact ? 6 : 8, 0.75 + Math.sin(time * 3 + i) * 0.12)
  }
}

export function paintWorld(ctx: CanvasRenderingContext2D, world: World, frame: Frame) {
  const { width, viewport, compact } = world.layout
  const { scroll, time } = frame
  const middle = scroll + viewport / 2

  if (scroll < viewport * 1.3) drawHero(ctx, world, frame)

  for (const [i, hill] of world.hills.entries()) {
    const shift = (hill.y - middle) * (hill.depth - 1) - scroll
    const next = world.hills[i + 1]
    // Skip hills that are off screen or fully covered by the next one
    if (hill.top + shift > viewport + 20) break
    if (next && next.y + 160 - scroll < 0) continue

    ctx.save()
    ctx.translate(0, shift)
    ctx.fillStyle = hill.fill
    ctx.fill(hill.shape)
    ctx.strokeStyle = hill.lineColor
    ctx.lineWidth = 1.5
    ctx.stroke(hill.lines)
    ctx.restore()

    for (const prop of hill.props) {
      const w = prop.sprite.width * prop.scale
      const h = prop.sprite.height * prop.scale
      const y = prop.y + shift
      const footY = prop.foot * prop.scale
      if (y - footY > viewport || y + 10 < 0) continue
      ctx.save()
      ctx.translate(prop.x, y)
      if (prop.sway) ctx.transform(1, 0, Math.sin(time * 1.1 + prop.phase) * prop.sway - gustAt(time, prop.x) * prop.sway * 5, 1, 0, 0)
      if (prop.flip) ctx.scale(-1, 1)
      ctx.drawImage(prop.sprite.image, -w / 2, -footY, w, h)
      ctx.restore()
    }

    for (const cloud of hill.clouds) drawCloud(ctx, cloud, cloud.y + shift, width, frame)
  }

  const fall = world.waterfall
  if (fall && fall.top - scroll < viewport && fall.bottom - scroll > -80) {
    ctx.save()
    ctx.translate(0, -scroll)
    drawWaterfall(ctx, fall, time)
    ctx.restore()
  }

  drawRiver(ctx, world, frame)

  const { trail } = world
  ctx.save()
  ctx.translate(0, -scroll)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = world.trailEdge
  ctx.lineWidth = trail.width + (compact ? 4 : 7)
  ctx.stroke(trail.path)
  ctx.strokeStyle = world.trailFill
  ctx.lineWidth = trail.width
  ctx.stroke(trail.path)
  ctx.fillStyle = world.slabFill
  ctx.fill(trail.slabs)
  ctx.restore()

  const gateY = world.gate.y - scroll
  if (gateY - 200 < viewport) {
    const { sprite, scale } = world.gate
    ctx.drawImage(sprite.image, world.gate.x - 121 * scale, gateY - 213 * scale, sprite.width * scale, sprite.height * scale)
    const swing = Math.sin(time * 1.4) * 3
    for (const side of [-1, 1]) {
      drawLantern(ctx, world.gate.x + side * 88 * scale + swing, gateY - 108 * scale, 11 * scale, clamp(0.85 + Math.sin(time * 4 + side) * 0.1, 0, 1))
    }
  }

  drawWind(ctx, width, viewport, time)
}
