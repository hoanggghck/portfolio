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
    id: 'monorepo',
    title: 'TechCorp monorepo',
    summary: 'Four apps for one company, built from the same shared packages.',
    detail:
      'Three React dashboards and a Next.js landing page share their components, types and theme, and Turborepo builds them in the right order. It is frontend only, so the data is mocked.',
    stack: ['React 19', 'Next.js 16', 'Turborepo', 'TypeScript', 'Tailwind CSS'],
    links: [
      { label: 'Code', href: 'https://github.com/hoanggghck/Monorepo' },
      { label: 'Admin demo', href: 'https://admin-dashboard-nu-nine-96.vercel.app/' },
      { label: 'Finance demo', href: 'https://payment-dashboard-puce.vercel.app/' },
    ],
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
    id: 'blog',
    title: 'Blog platform',
    summary: 'A full-stack blog with sign-in, comments, likes and hot posts.',
    detail:
      'Refresh tokens change on every use, and replaying an old one ends the session. Likes and rankings live in Redis, so a like costs no database write.',
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Redis', 'TanStack Query'],
    links: [{ label: 'Code', href: 'https://github.com/hoanggghck/Blog' }],
  },
  {
    id: 'ecommerce',
    title: 'E-commerce backend',
    summary: 'An API for a marketplace where every shop runs its own products and discounts.',
    detail:
      'Each product type registers its own class, so a new type needs no change to the old ones. A companion worker sends failed messages to a dead-letter queue. Checkout is still in progress.',
    stack: ['Node.js', 'Express', 'MongoDB', 'RabbitMQ'],
    // TODO: add the code link once the database password is out of the repository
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
