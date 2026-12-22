import { clamp, lerp } from './math'

export type Rgb = [number, number, number]

const COLOR_KEYS = [
  'hillA',
  'hillB',
  'fade',
  'line',
  'treeDark',
  'treeMid',
  'trunk',
  'cloud',
  'trail',
  'trailEdge',
  'petal',
] as const

type ColorKey = (typeof COLOR_KEYS)[number]
export type Tone = Record<ColorKey, Rgb> & { cloudAlpha: number; night: number }
export interface ToneStop {
  y: number
  tone: Tone
}

const hex = (value: string): Rgb => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as Rgb

export const css = (c: Rgb, alpha = 1) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${alpha})`
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
]

function tone(colors: Record<ColorKey, string>, cloudAlpha: number, night: number): Tone {
  const entries = COLOR_KEYS.map((key) => [key, hex(colors[key])])
  return { ...(Object.fromEntries(entries) as Record<ColorKey, Rgb>), cloudAlpha, night }
}

/**
 * Blue-green landscape painting colours: azurite and malachite on the hills,
 * ochre at the foot of the rocks. The walk goes from dawn to dusk.
 */
export const TONES = {
  dawn: tone(
    { hillA: '#a3d3bb', hillB: '#92c6bd', fade: '#f8eadb', line: '#3e7d78', treeDark: '#2c6a63', treeMid: '#58a08c', trunk: '#6b4f3c', cloud: '#ffffff', trail: '#f6e6c8', trailEdge: '#c9a673', petal: '#f0929f' },
    0.92, 0),
  morning: tone(
    { hillA: '#95d0a9', hillB: '#86c4b6', fade: '#e6f3e9', line: '#34786a', treeDark: '#226455', treeMid: '#4f9f80', trunk: '#6b4f3c', cloud: '#ffffff', trail: '#f3e3c2', trailEdge: '#c2a06c', petal: '#f3a0ad' },
    0.9, 0),
  day: tone(
    { hillA: '#8fca92', hillB: '#7fc0a5', fade: '#e0f1dc', line: '#2f7359', treeDark: '#205f45', treeMid: '#4d9c6a', trunk: '#64503a', cloud: '#ffffff', trail: '#f1e1bd', trailEdge: '#bd9c66', petal: '#86bb5e' },
    0.85, 0),
  late: tone(
    { hillA: '#b9cf7a', hillB: '#9cc88c', fade: '#f3efc9', line: '#6c8440', treeDark: '#4d7a3a', treeMid: '#94ad48', trunk: '#6a4d33', cloud: '#fffaf0', trail: '#f4dfb0', trailEdge: '#c2954f', petal: '#dca53a' },
    0.85, 0),
  golden: tone(
    { hillA: '#ecc676', hillB: '#e0b987', fade: '#fbe9c4', line: '#b0793a', treeDark: '#a94f2a', treeMid: '#e58d3c', trunk: '#5f3f2e', cloud: '#fff4e0', trail: '#fbe3b4', trailEdge: '#bd8443', petal: '#e2703a' },
    0.8, 0.1),
  sunset: tone(
    { hillA: '#d58f7c', hillB: '#b07a92', fade: '#a5809f', line: '#7a4a62', treeDark: '#5d3a5c', treeMid: '#95607c', trunk: '#3d2944', cloud: '#ffd9c4', trail: '#d9b3a3', trailEdge: '#8a5b6f', petal: '#ffb27a' },
    0.45, 0.6),
  dusk: tone(
    { hillA: '#35497c', hillB: '#3a4077', fade: '#2a3365', line: '#6f82bd', treeDark: '#1a2650', treeMid: '#2f4576', trunk: '#141b3b', cloud: '#a9b8ea', trail: '#a5a0bd', trailEdge: '#555488', petal: '#ffe08a' },
    0.2, 1),
}

export function toneAt(stops: ToneStop[], y: number): Tone {
  let i = 0
  while (i < stops.length - 2 && y > stops[i + 1]!.y) i++
  const a = stops[i]!
  const b = stops[i + 1]!
  const t = clamp((y - a.y) / (b.y - a.y || 1), 0, 1)
  const out = {} as Tone
  for (const key of COLOR_KEYS) out[key] = mix(a.tone[key], b.tone[key], t)
  out.cloudAlpha = lerp(a.tone.cloudAlpha, b.tone.cloudAlpha, t)
  out.night = lerp(a.tone.night, b.tone.night, t)
  return out
}
