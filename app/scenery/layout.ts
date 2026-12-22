/** Reads the page so the painting can keep clear of the text. */
export type SceneId = 'hero' | 'about' | 'skills' | 'work' | 'experience' | 'contact'

export interface Slot {
  id: SceneId
  side: 'left' | 'right'
  top: number
  bottom: number
  /** Box around the text, in page coordinates */
  left: number
  right: number
  contentTop: number
  contentBottom: number
}

export type SpotKind = 'furnace' | 'lantern' | 'perch'

/** A page element the disciple can do something with, marked with `data-spot`. */
export interface Spot {
  kind: SpotKind
  id: string
  left: number
  right: number
  top: number
  bottom: number
}

export interface PageLayout {
  width: number
  height: number
  viewport: number
  /** Phones and small tablets: only a strip at the right edge is free of text */
  compact: boolean
  slots: Slot[]
  spots: Spot[]
}

/** `viewport` is the tallest the screen gets, so a phone's address bar never moves the scenery. */
export function measurePage(root: HTMLElement, viewport: number): PageLayout {
  const scrollY = window.scrollY
  const width = document.documentElement.clientWidth
  const slots = [...root.querySelectorAll<HTMLElement>('[data-scene]')].map((el): Slot => {
    const box = el.getBoundingClientRect()
    const content = el.querySelector<HTMLElement>('[data-scene-content]') ?? el
    const inner = content.getBoundingClientRect()
    return {
      id: el.dataset.scene as SceneId,
      side: el.dataset.side === 'right' ? 'right' : 'left',
      top: box.top + scrollY,
      bottom: box.bottom + scrollY,
      left: inner.left,
      right: inner.right,
      contentTop: inner.top + scrollY,
      contentBottom: inner.bottom + scrollY,
    }
  })
  const spots = [...root.querySelectorAll<HTMLElement>('[data-spot]')].map((el): Spot => {
    const box = el.getBoundingClientRect()
    const kind = el.dataset.spot as SpotKind
    return {
      kind,
      id: el.dataset.spotId ?? kind,
      left: box.left,
      right: box.right,
      top: box.top + scrollY,
      bottom: box.bottom + scrollY,
    }
  })
  return {
    width,
    height: document.documentElement.scrollHeight,
    viewport,
    compact: width < 1024,
    slots,
    spots,
  }
}

export const slotOf = (layout: PageLayout, id: SceneId) => layout.slots.find((s) => s.id === id)!

/** True when a box touches any text block. */
export function hitsText(layout: PageLayout, x0: number, y0: number, x1: number, y1: number, pad = 20) {
  return layout.slots.some(
    (s) =>
      x1 > s.left - pad && x0 < s.right + pad && y1 > s.contentTop - pad && y0 < s.contentBottom + pad,
  )
}
