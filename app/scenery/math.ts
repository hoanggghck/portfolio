export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function smoothstep(from: number, to: number, v: number) {
  if (from === to) return v < from ? 0 : 1
  const t = clamp((v - from) / (to - from), 0, 1)
  return t * t * (3 - 2 * t)
}

export type Rng = () => number

/** Seeded random numbers, so the mountain looks the same on every visit. */
export function createRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const between = (rng: Rng, min: number, max: number) => min + (max - min) * rng()

/** Smooth 1D noise in the range -1 to 1. */
export function createNoise(seed: number) {
  const rng = createRng(seed)
  const values = Array.from({ length: 256 }, () => rng() * 2 - 1)
  return (x: number) => {
    const i = Math.floor(x)
    const t = x - i
    return lerp(values[i & 255]!, values[(i + 1) & 255]!, t * t * (3 - 2 * t))
  }
}
