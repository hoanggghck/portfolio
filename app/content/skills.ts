import type { Skill } from '~/types/content'

export const skills: Skill[] = [
  { id: 'vue', name: 'Vue 3', color: '#3f9a73', usedIn: ['salon', 'scheduler'], note: 'What I use at work every day.' },
  { id: 'nuxt', name: 'Nuxt', color: '#2f8f83', usedIn: ['portfolio'], note: 'My choice for anything that needs SEO.' },
  { id: 'react', name: 'React', color: '#2f7fa8', usedIn: ['monorepo', 'blog'], note: 'My second home after Vue.' },
  { id: 'next', name: 'Next.js', color: '#35505f', usedIn: ['monorepo', 'blog'], note: 'For React projects that need server rendering.' },
  { id: 'typescript', name: 'TypeScript', color: '#2b6c8f', usedIn: ['monorepo', 'scheduler', 'blog', 'portfolio'], note: 'On by default, in strict mode.' },
  { id: 'tanstack', name: 'TanStack', color: '#c98a35', usedIn: ['salon', 'scheduler', 'blog'], note: 'Query for server data, Virtual for long lists.' },
  { id: 'tailwind', name: 'Tailwind CSS', color: '#4aa3b5', usedIn: ['salon', 'monorepo', 'blog', 'portfolio'], note: 'Version 4, with design tokens in CSS.' },
  { id: 'agents', name: 'AI agents', color: '#c63d2f', usedIn: ['salon'], note: 'Specs, code and review in one controlled workflow.' },
]
