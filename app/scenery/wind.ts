const EVERY = 15
const LENGTH = 5
/** Calm at first, so nobody lands in the middle of a gust */
const FIRST = 7

/** How far the current gust has blown, from 0 to 1, or null when the air is calm. */
export function gustProgress(time: number) {
  const t = (time + EVERY - FIRST) % EVERY
  return t < LENGTH ? t / LENGTH : null
}

/** Strength of the wind from 0 to 1. It arrives on the left and rolls across the screen. */
export function gustAt(time: number, x = 0) {
  const progress = gustProgress(time - x / 1100)
  return progress === null ? 0 : Math.sin(progress * Math.PI) ** 2
}

/** A few curling strokes that show where the gust is. */
export function drawWind(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  const progress = gustProgress(time)
  if (progress === null) return
  ctx.save()
  ctx.lineCap = 'round'
  ctx.strokeStyle = `rgb(255 255 255 / ${0.5 * Math.sin(progress * Math.PI)})`
  for (let i = 0; i < 4; i++) {
    const length = 210 + i * 34
    const head = -80 + (width + length + 160) * (progress * 1.25 - i * 0.07)
    const y = height * (0.16 + i * 0.2)
    const wave = (x: number) => y + Math.sin(x / 120 + i * 2) * 12
    ctx.lineWidth = 2.4 - i * 0.3
    ctx.beginPath()
    for (let x = head - length; x <= head; x += 14) ctx.lineTo(x, wave(x))
    // The stroke ends in a curl
    const end = wave(head)
    ctx.bezierCurveTo(head + 26, end + 2, head + 30, end - 24, head + 12, end - 22)
    ctx.quadraticCurveTo(head + 2, end - 20, head + 8, end - 12)
    ctx.stroke()
  }
  ctx.restore()
}
