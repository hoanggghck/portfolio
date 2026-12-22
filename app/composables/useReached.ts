import type { Ref } from 'vue'

/** True once the disciple has walked past the element. */
export function useReached(element: Readonly<Ref<HTMLElement | null>>, discipleY: () => number) {
  return computed(() => {
    const y = discipleY()
    if (!element.value || !y) return false
    return element.value.getBoundingClientRect().top + window.scrollY < y + 30
  })
}
