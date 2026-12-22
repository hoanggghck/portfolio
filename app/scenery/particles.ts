import { createRng } from './math'
import { css, toneAt } from './palette'
import { gustAt } from './wind'
import type { World } from './world'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  spin: number
  phase: number
  /** Extra petals from a click fade out; the regular ones never do */
  life: number
}

export interface Pointer {
  x: number
  y: number
  vx: number
  vy: number
  active: boolean
}

export interface ParticleField {
  update(dt: number, time: number, pointer: Pointer, scrolled: number): void
  draw(ctx: CanvasRenderingContext2D, world: World, scroll: number, time: number): void
  burst(x: number, y: number): void
}

/** Petals at dawn, leaves by day, maple at golden hour, fireflies at dusk. */
export function createParticles(width: number, height: number, count: number): ParticleField {
  const rng = createRng(31)
  const spawn = (): Particle => ({
    x: rng() * width,
    y: rng() * height,
    vx: 0,
    vy: 0,
    size: 4 + rng() * 5,
    spin: rng() * 6,
    phase: rng() * 10,
    life: Infinity,
  })
  let particles = Array.from({ length: count }, spawn)

  return {
    update(dt, time, pointer, scrolled) {
      for (const p of particles) {
        const windX = 16 + Math.sin(time * 0.5 + p.phase) * 22 + gustAt(time, p.x) * 260
        const windY = 20 + Math.cos(time * 0.8 + p.phase) * 10
        p.vx += (windX - p.vx) * dt * 1.6
        p.vy += (windY - p.vy) * dt * 1.6
        if (pointer.active) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const near = Math.max(0, 1 - Math.hypot(dx, dy) / 170)
          p.vx += (pointer.vx * 0.5 + dx * 1.2) * near * dt * 5
          p.vy += (pointer.vy * 0.5 + dy * 1.2) * near * dt * 5
        }
        p.x += p.vx * dt
        p.y += p.vy * dt - scrolled * 0.7
        p.life -= dt
        if (p.x > width + 20) p.x = -20
        if (p.x < -20) p.x = width + 20
        if (p.y > height + 20) p.y -= height + 40
        if (p.y < -20) p.y += height + 40
      }
      if (particles.length > count) particles = particles.filter((p) => p.life > 0)
    },

    draw(ctx, world, scroll, time) {
      for (const p of particles) {
        const tone = toneAt(world.stops, scroll + p.y)
        const fade = Math.min(1, p.life)
        if (tone.night > 0.75) {
          const pulse = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.3 + p.phase))
          ctx.fillStyle = css(tone.petal, 0.16 * pulse * fade)
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * 1.9, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = css(tone.petal, pulse * fade)
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * 0.32, 0, Math.PI * 2)
          ctx.fill()
          continue
        }
        const angle = p.spin + time * 0.9 + Math.sin(time + p.phase)
        ctx.fillStyle = css(tone.petal, 0.88 * fade)
        ctx.beginPath()
        ctx.ellipse(p.x, p.y, p.size, p.size * (0.25 + 0.3 * Math.abs(Math.cos(time * 1.4 + p.phase))), angle, 0, Math.PI * 2)
        ctx.fill()
      }
    },

    burst(x, y) {
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2
        const speed = 90 + rng() * 120
        particles.push({ ...spawn(), x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 2.4 })
      }
    },
  }
}
