import type { Project } from '~/types/content'

export const projects: Project[] = [
  {
    id: 'salon',
    title: 'Salon platform',
    summary: 'Booking, staff and HR in one product for salon chains in Korea.',
    detail:
      'We are moving a large Vue 2 codebase to Vue 3 while salons keep using it every day.',
    stack: ['Vue 3', 'TanStack', 'Tailwind CSS'],
  },
  {
    id: 'scheduler',
    title: 'Scheduler grid',
    summary: 'A booking calendar with 15-minute slots that you drag, drop and resize.',
    detail:
      'Only the visible cells are in the DOM, so drop targets are worked out from pointer coordinates instead of elements.',
    stack: ['Vue 3', 'TanStack', 'TypeScript'],
  },
  {
    id: 'game',
    title: 'Tu Tiên',
    summary: 'A 2D pixel cultivation game for the TrimUI Brick Pro handheld.',
    detail: 'A side project in early development, written in Lua with LÖVE.',
    stack: ['Lua', 'LÖVE'],
  },
  {
    id: 'portfolio',
    title: 'This page',
    summary: 'The mountain you are walking down.',
    detail:
      'The landscape is drawn on a 2D canvas and the disciple is a jointed SVG. There are no image files and no animation library.',
    stack: ['Nuxt', 'TypeScript', 'Tailwind CSS'],
  },
]
