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
  /** Public GitHub address. The manual links to its files, so a project needs one to be listed. */
  repo: string
  /** Demos */
  links?: Link[]
  /** Drawn from the real source, so a project without source code has no place in the list */
  blueprint: Blueprint
  /** Path under /public, e.g. "/projects/salon.webp" */
  image?: string
}

/** One box of the diagram */
export interface BlueprintNode {
  id: string
  title: string
  note?: string
  /** Counted from the top, starting at 0 */
  row: number
  /** Left edge and width on a grid of 12 columns. Fractions are fine. */
  col: number
  span: number
  /** `store` is where data is kept, `outside` is not part of the repo */
  kind?: 'store' | 'outside'
}

/** A dashed frame around everything between two rows and two columns */
export interface BlueprintGroup {
  label: string
  rows: [first: number, last: number]
  col: number
  span: number
}

/** One step of the walk through the code. Lights the boxes in `at` and the lines between them. */
export interface BlueprintStep {
  text: string
  at: string[]
  /** Where to read it, from the root of the repo */
  file: string
}

export interface Blueprint {
  /** Main folders of the repo */
  folders: { path: string; note: string }[]
  nodes: BlueprintNode[]
  /** Which box calls or feeds which. A line should not skip a row: it would cross the boxes there. */
  edges: [from: string, to: string][]
  groups?: BlueprintGroup[]
  walk: { title: string; steps: BlueprintStep[] }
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
