import type { Skill } from '~/types/content'

const DRAG_START = 6

interface SkillDragOptions {
  furnace: () => HTMLElement | null
  onGrab: () => void
  onDrop: (skill: Skill) => void
  onTap: (skill: Skill) => void
}

/** Lets a pill be dragged into the furnace with the mouse, or tapped to have it carried there. */
export function useSkillDrag({ furnace, onGrab, onDrop, onTap }: SkillDragOptions) {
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

  function onClick(skill: Skill) {
    // A drag also ends in a click; that one is already handled
    if (moved) moved = false
    else onTap(skill)
  }

  return { draggingId, isOverFurnace, onPointerDown, onClick }
}
