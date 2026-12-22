import type { Profile } from '~/types/content'

export const profile: Profile = {
  name: 'Hoàng',
  role: 'Senior frontend developer',
  headline: 'I build the screens that salon chains run their day on.',
  intro:
    'I’m Hoàng, a senior frontend developer in Vietnam. I work in Vue, Nuxt, React and Next, and I’m available for freelance projects.',
  about: [
    'For more than six years I’ve worked on both sides of the industry: client projects at outsourcing companies, and long-lived SaaS products.',
    'Right now my team is rebuilding a salon platform from Vue 2 to Vue 3. AI agents write most of the code. My part is the architecture, the rules the agents follow, and the review before anything ships.',
  ],
  // TODO: replace with your real address
  email: 'you@example.com',
  links: [{ label: 'GitHub', href: 'https://github.com/hoanggghck' }],
}
