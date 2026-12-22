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

export interface PageLayout {
  width: number
  height: number
  viewport: number
  /** Phones and small tablets: the trail stays at the right edge */
  compact: boolean
  slots: Slot[]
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
  return {
    width,
    height: document.documentElement.scrollHeight,
    viewport,
    compact: width < 1024,
    slots,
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
