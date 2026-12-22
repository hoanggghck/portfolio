export interface Link {
  label: string
  href: string
}

export interface Profile {
  name: string
  role: string
  headline: string
  intro: string
  about: string[]
  email: string
  links: Link[]
}

export interface Project {
  id: string
  title: string
  summary: string
  detail: string
  stack: string[]
  /** Colour of the manual's cloth cover. Keep it dark: the thread on it is cream. */
  cover: string
  href?: string
  /** Code and demos, shown on the last page of the manual */
  links?: Link[]
  /** Path under /public, e.g. "/projects/salon.webp" */
  image?: string
}

export interface Skill {
  id: string
  name: string
  note: string
  /** Colour of the pill, and of the smoke it makes in the furnace */
  color: string
  /** Project ids from content/projects.ts */
  usedIn: string[]
}

export interface Job {
  company: string
  role: string
  from: string
  to: string
  summary: string
}
