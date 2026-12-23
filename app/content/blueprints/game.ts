import type { Blueprint } from '~/types/content'

export const game: Blueprint = {
  folders: [
    { path: 'src/core', note: 'input, screen, sound' },
    { path: 'src/states', note: 'title, play, pause' },
    { path: 'src/world', note: 'rooms and collisions' },
    { path: 'src/entities', note: 'player, enemies, items' },
    { path: 'src/data', note: 'maps, pixel art, all text' },
    { path: 'port', note: 'packaging for the handheld' },
  ],
  nodes: [
    { id: 'app', title: 'App', note: 'one frame', row: 0, col: 3, span: 6 },
    { id: 'input', title: 'Input', note: 'keys, gamepad', row: 1, col: 0, span: 4 },
    { id: 'states', title: 'States', note: 'a stack', row: 1, col: 4, span: 4 },
    { id: 'screen', title: 'Screen', note: '256 × 192', row: 1, col: 8, span: 4 },
    { id: 'play', title: 'Play', note: 'runs the room', row: 2, col: 2, span: 8 },
    { id: 'world', title: 'World', note: 'rooms, walls', row: 3, col: 0, span: 4 },
    { id: 'entities', title: 'Entities', note: 'player, enemies', row: 3, col: 4, span: 4 },
    { id: 'ui', title: 'UI', note: 'health, dialogs', row: 3, col: 8, span: 4 },
    { id: 'data', title: 'Data', note: 'maps, art, levels', row: 4, col: 0, span: 8, kind: 'store' },
  ],
  edges: [
    ['app', 'input'],
    ['app', 'states'],
    ['app', 'screen'],
    ['states', 'play'],
    ['play', 'world'],
    ['play', 'entities'],
    ['play', 'ui'],
    ['world', 'data'],
    ['entities', 'data'],
  ],
  walk: {
    title: 'One frame of the game',
    steps: [
      { text: 'Keys and gamepad become the same actions, so the game never asks what you hold.', at: ['app', 'input'], file: 'src/core/input.lua' },
      { text: 'Scenes are a stack. Pause lies on top of play, which stays visible below.', at: ['app', 'states', 'play'], file: 'src/core/state.lua' },
      { text: 'Play moves the player, then the enemies, then looks for a way out of the room. An open dialog stops all of it.', at: ['play', 'world', 'entities', 'ui'], file: 'src/states/play.lua' },
      { text: 'Maps and pixel art are plain text, so a new room needs no new logic.', at: ['world', 'entities', 'data'], file: 'src/data/rooms.lua' },
      { text: 'All is drawn small and scaled up in whole steps: exactly four times on the handheld.', at: ['app', 'screen'], file: 'src/core/screen.lua' },
    ],
  },
}
