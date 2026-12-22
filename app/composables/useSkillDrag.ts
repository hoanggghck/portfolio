import type { Skill } from '~/types/content'

const DRAG_START = 6
const FLIGHT_TIME = 520

/** Lets a pill be dragged (mouse) or tapped (touch, keyboard) into the furnace. */
export function useSkillDrag(furnace: () => HTMLElement | null, onDrop: (skill: Skill) => void, onGrab: () => void) {
  const draggingId = ref<string | null>(null)
  const isOverFurnace = ref(false)
  let start = { x: 0, y: 0 }
  let moved = false

  function overFurnace(x: number, y: number) {
    const box = furnace()?.getBoundingClientRect()
    return !!box && x > box.left && x < box.right && y > box.top && y < box.bottom
  }

  function onPointerDown(event: PointerEvent, skill: Skill) {
    if (event.pointerType === 'touch' || event.button !== 0) return
    const pill = event.currentTarget as HTMLElement
    pill.setPointerCapture(event.pointerId)
    start = { x: event.clientX, y: event.clientY }
    moved = false

    const move = (e: PointerEvent) => {
      const dx = e.clientX - start.x
      const dy = e.clientY - start.y
      if (!moved && Math.hypot(dx, dy) < DRAG_START) return
      if (!moved) onGrab()
      moved = true
      draggingId.value = skill.id
      isOverFurnace.value = overFurnace(e.clientX, e.clientY)
      pill.style.translate = `${dx}px ${dy}px`
    }
    const end = (e: PointerEvent) => {
      pill.removeEventListener('pointermove', move)
      pill.removeEventListener('pointerup', end)
      pill.removeEventListener('pointercancel', end)
      const from = pill.style.translate
      pill.style.translate = ''
      draggingId.value = null
      isOverFurnace.value = false
      if (!moved) return
      if (e.type === 'pointerup' && overFurnace(e.clientX, e.clientY)) onDrop(skill)
      else pill.animate([{ translate: from }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' })
    }
    pill.addEventListener('pointermove', move)
    pill.addEventListener('pointerup', end)
    pill.addEventListener('pointercancel', end)
  }

  async function onClick(event: MouseEvent, skill: Skill) {
    // A drag also ends in a click; that one is already handled
    if (moved) {
      moved = false
      return
    }
    onGrab()
    const target = furnace()?.getBoundingClientRect()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (target && !reduced) {
      const pill = event.currentTarget as HTMLElement
      const box = pill.getBoundingClientRect()
      const dx = target.left + target.width / 2 - box.left - box.width / 2
      const dy = target.top + target.height * 0.25 - box.top - box.height / 2
      await pill.animate(
        [
          { translate: '0 0', scale: 1 },
          { translate: `${dx * 0.5}px ${dy * 0.5 - 70}px`, scale: 0.9, offset: 0.5 },
          { translate: `${dx}px ${dy}px`, scale: 0.2 },
        ],
        { duration: FLIGHT_TIME, easing: 'ease-in' },
      ).finished
    }
    onDrop(skill)
  }

  return { draggingId, isOverFurnace, onPointerDown, onClick }
}
