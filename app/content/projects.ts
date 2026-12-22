import type { Project } from '~/types/content'

export const projects: Project[] = [
  {
    id: 'monorepo',
    cover: '#24506b',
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
    cover: '#2c6a58',
    title: 'Scheduler grid',
    summary: 'A booking calendar with 15-minute slots that you drag, drop and resize.',
    detail:
      'Only the visible cells are in the DOM, so drop targets are worked out from pointer coordinates instead of elements.',
    stack: ['Vue 3', 'TanStack', 'TypeScript'],
  },
  {
    id: 'blog',
    cover: '#8d3a2c',
    title: 'Blog platform',
    summary: 'A full-stack blog with sign-in, comments, likes and hot posts.',
    detail:
      'Refresh tokens change on every use, and replaying an old one ends the session. Likes and rankings live in Redis, so a like costs no database write.',
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Redis', 'TanStack Query'],
    links: [{ label: 'Code', href: 'https://github.com/hoanggghck/Blog' }],
  },
  {
    id: 'ecommerce',
    cover: '#7f5a28',
    title: 'E-commerce backend',
    summary: 'An API for a marketplace where every shop runs its own products and discounts.',
    detail:
      'Stock, discounts and the order change in one transaction, so two buyers never get the same last item. The tests race eight buyers for three items against a real MongoDB.',
    stack: ['Node.js', 'Express', 'MongoDB'],
    links: [{ label: 'Code', href: 'https://github.com/hoanggghck/E-commerce-Backend-Application' }],
  },
  {
    id: 'game',
    cover: '#4d3f66',
    title: 'Tu Tiên',
    summary: 'A 2D pixel cultivation game for the TrimUI Brick Pro handheld.',
    detail: 'A side project in early development, written in Lua with LÖVE.',
    stack: ['Lua', 'LÖVE'],
  },
  {
    id: 'portfolio',
    cover: '#2a4450',
    title: 'This page',
    summary: 'The mountain you are walking down.',
    detail:
      'The landscape is drawn on a 2D canvas and the disciple is a jointed SVG. There are no image files and no animation library.',
    stack: ['Nuxt', 'TypeScript', 'Tailwind CSS'],
  },
]
