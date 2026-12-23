import type { Blueprint } from '~/types/content'

export const portfolio: Blueprint = {
  folders: [
    { path: 'app/content', note: 'every word on this page' },
    { path: 'app/components', note: 'draw what they are given' },
    { path: 'app/composables', note: 'the one frame loop' },
    { path: 'app/disciple', note: 'how he thinks and moves' },
    { path: 'app/scenery', note: 'hills, trees, animals' },
  ],
  nodes: [
    { id: 'stage', title: 'Stage', note: 'one frame loop', row: 0, col: 2.5, span: 7 },
    { id: 'mind', title: 'Mind', note: 'what to do', row: 1, col: 0.4, span: 5 },
    { id: 'motion', title: 'Motion', note: 'speed, steps', row: 2, col: 0.4, span: 5 },
    { id: 'rig', title: 'Rig', note: 'joints', row: 3, col: 0.4, span: 5 },
    { id: 'layout', title: 'Layout', note: 'where the text is', row: 1, col: 6.6, span: 5 },
    { id: 'world', title: 'World', note: 'hills, trees, river', row: 2, col: 6.6, span: 5 },
    { id: 'painter', title: 'Painter', note: 'each frame', row: 3, col: 6.6, span: 5 },
    { id: 'figure', title: 'SVG figure', row: 4, col: 0.4, span: 5, kind: 'outside' },
    { id: 'canvas', title: '2D canvas', row: 4, col: 6.6, span: 5, kind: 'outside' },
  ],
  edges: [
    ['stage', 'mind'],
    ['mind', 'motion'],
    ['motion', 'rig'],
    ['rig', 'figure'],
    ['stage', 'layout'],
    ['layout', 'world'],
    ['world', 'painter'],
    ['painter', 'canvas'],
  ],
  groups: [
    { label: 'disciple', rows: [1, 3], col: 0, span: 5.8 },
    { label: 'scenery', rows: [1, 3], col: 6.2, span: 5.8 },
  ],
  walk: {
    title: 'One frame of this page',
    steps: [
      { text: 'A single loop drives everything, so the disciple and the hills never drift apart.', at: ['stage', 'mind', 'layout'], file: 'app/composables/useStage.ts' },
      { text: 'The text is measured first. The trail and the trees are then placed around it.', at: ['layout', 'world'], file: 'app/scenery/layout.ts' },
      { text: 'He decides for himself: catch up with you, help out, or sweep the path.', at: ['stage', 'mind'], file: 'app/disciple/mind.ts' },
      { text: 'That becomes speed and steps, and then the angle of every joint.', at: ['mind', 'motion', 'rig', 'figure'], file: 'app/disciple/rig.ts' },
      { text: 'Hills are painted once and copied after that, which keeps scrolling smooth.', at: ['world', 'painter', 'canvas'], file: 'app/scenery/strips.ts' },
    ],
  },
}
