/** A piece of the painting that never changes, for example one hill. */
export interface Strip {
  x: number
  y: number
  width: number
  height: number
  /** Paints in the same coordinates as x and y */
  paint(ctx: CanvasRenderingContext2D): void
}

export interface StripCache {
  /**
   * Copies the strip to the screen, moved down by `shift`.
   * Whatever is drawn next covers everything below `until`, so that part is left out.
   */
  draw(ctx: CanvasRenderingContext2D, strip: Strip, shift: number, until?: number): void
  /** Call at the end of each frame. Drops the strips that were not seen for the longest time. */
  sweep(): void
  clear(): void
}

/** How much to keep, in screens. A frame needs about four at most. */
const KEEP = 6

/**
 * Filling page-wide paths on every frame is what makes a slow graphics card stutter.
 * Each strip is painted once, when it first comes into view, and copied after that.
 */
export function createStripCache(density: number, viewport: number, screenPixels: number): StripCache {
  const images = new Map<Strip, { canvas: HTMLCanvasElement; seen: number }>()
  let frame = 0
  let pixels = 0

  function bake(strip: Strip) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(strip.width * density)
    canvas.height = Math.ceil(strip.height * density)
    const ctx = canvas.getContext('2d')!
    ctx.scale(density, density)
    ctx.translate(-strip.x, -strip.y)
    strip.paint(ctx)
    pixels += canvas.width * canvas.height
    const image = { canvas, seen: frame }
    images.set(strip, image)
    return image
  }

  function drop(strip: Strip, canvas: HTMLCanvasElement) {
    pixels -= canvas.width * canvas.height
    images.delete(strip)
    // Frees the memory now instead of at the next garbage collection
    canvas.width = canvas.height = 0
  }

  return {
    draw(ctx, strip, shift, until = Infinity) {
      // On whole device pixels the copy stays as sharp as the original
      const y = Math.round((strip.y + shift) * density) / density
      const end = Math.min(y + strip.height, until, viewport)
      if (end <= Math.max(y, 0)) return
      const image = images.get(strip) ?? bake(strip)
      image.seen = frame
      const { canvas } = image
      const rows = Math.min(canvas.height, Math.ceil((end - y) * density))
      ctx.drawImage(canvas, 0, 0, canvas.width, rows, strip.x, y, canvas.width / density, rows / density)
    },

    sweep() {
      if (pixels > screenPixels * KEEP) {
        const old = [...images].filter(([, image]) => image.seen < frame).sort(([, a], [, b]) => a.seen - b.seen)
        for (const [strip, { canvas }] of old) {
          if (pixels <= screenPixels * KEEP) break
          drop(strip, canvas)
        }
      }
      frame++
    },

    clear() {
      for (const [strip, { canvas }] of [...images]) drop(strip, canvas)
    },
  }
}
