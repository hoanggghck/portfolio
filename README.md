# Portfolio

A one-page portfolio built with Nuxt 4, Vue 3, TypeScript and Tailwind CSS 4. The mountain scenery is drawn on a 2D canvas and the little disciple is a jointed SVG. There are no image files and no animation library.

## Run

Needs Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run generate   # static site in .output/public
```

Any static host can serve `.output/public` (Vercel, Cloudflare, Netlify).

## Edit the content

Everything is in `app/content/`:

| File | Content |
|---|---|
| `profile.ts` | Name, introduction, email, links |
| `projects.ts` | Projects, each one a manual to open. `cover` is its cloth colour. `repo` is its public GitHub address. `href`, `links` and `image` are optional |
| `blueprints/` | The architecture of each project: folders, diagram and a walk through the code. Required like `repo`, so only projects with public source code can be listed |
| `skills.ts` | Skills. `usedIn` holds project `id`s |
| `experience.ts` | Work history |
| `disciple.ts` | What the disciple says |

Search for `TODO` to find the entries that are still sample data.

## Structure

```
app/
  content/                 page content
  components/              render only, take props
  blueprint/
    layout.ts              places the boxes, lines and frames of a diagram, no DOM
  composables/
    useStage.ts            the only frame loop: reads scroll and pointer, runs the disciple, draws the scenery
    useSkillDrag.ts        drag a skill into the furnace, or tap it to have it carried
  disciple/
    land.ts                where he can stand, and how to walk around the text
    mind.ts                what he decides to do: pastimes, chasing the visitor, helping out
    motion.ts              speed, turning and legs, no DOM
    rig.ts                 turns the state into a pose
    dust.ts                dust behind his heels
  scenery/
    palette.ts             colours by time of day
    layout.ts              measures text and `data-spot` elements
    trail.ts               the stone path (scenery only)
    world.ts               places hills, trees, rocks, waterfall and village
    painter.ts             draws each frame
    strips.ts              keeps hills, ridges and trail as images, so a frame only copies them
    plants.ts landmarks.ts shapes.ts particles.ts
    wind.ts                gusts that bend the trees and carry the petals
    wildlife.ts            runs everything alive: deer.ts butterflies.ts river.ts wishes.ts
```

## Draw the architecture of a project

A blueprint is plain data, there is no diagram library. Boxes sit on rows and on a grid of 12 columns; the lines find their own way.

- Read the source first. Every path in `folders` and `walk` must exist on `main`, because it links to GitHub.
- Keep to five rows and five steps, so both pages fit without scrolling.
- A line goes to the next row, or to the right within a row.
- Name every box in at least one step. A tap on a box jumps to a step that has it.

## How the disciple behaves

The page is his world. He has a place on it, not a place on the screen, so he stays where he is when the page scrolls.

- **Left alone**, he strolls to a free place and sweeps, trains, reads, meditates or sits.
- **Left behind**, he is startled, then runs after the visitor and picks something to do nearby. Over long distances he takes the sword.
- **Needed by a section**, he drops what he is doing:

| Visitor | Disciple |
|---|---|
| Taps a skill, or the furnace | Runs over with the pill, throws it in and fans the fire |
| Drags a skill | Runs to the furnace and gets ready, then fans the fire |
| Reaches a project | Lights its lantern |

He follows the screen, not the mouse: clicks on the ground, on links or on him do nothing to him. Only his eyes follow the pointer.

With `prefers-reduced-motion` he simply stands in the current section.

## What else is alive

| Visitor | Painting |
|---|---|
| Comes close to a deer | It looks up, then leaps away |
| Rests the pointer near butterflies | They circle it, and scatter when it moves |
| Taps the river | Ripples spread and the koi swim over |
| Taps the night sky | A paper lantern rises |

A gust of wind crosses the page every 15 seconds. To add an animal, write a `Creature` and list it in `createWildlife` in `scenery/wildlife.ts`.

With `prefers-reduced-motion` the animals are drawn but stand still.

## Quick changes

| To change | Edit |
|---|---|
| Running, strolling and flying speed | Constants at the top of `disciple/motion.ts` |
| When he feels left behind, how fast he reacts, when he flies | Constants at the top of `disciple/mind.ts` |
| Pastimes per section, and how long they last | `PASTIMES` and `SECONDS` in `disciple/mind.ts` |
| Size of the disciple | `scaleOf` in `composables/useStage.ts` |
| Colours of dawn, day, sunset and night | `TONES` in `scenery/palette.ts` |
| Trees per stretch | `pickPlant` in `scenery/world.ts` |
| Drawing of the disciple | SVG in `components/disciple/DiscipleActor.vue` |

Every section has `data-scene`, `data-side` and one `data-scene-content` block. The path and the disciple keep clear of that block. For a new section, add its name to `SceneId` in `scenery/layout.ts` and to `PASTIMES`.

To let him use a page element, give it `data-spot="furnace | lantern | perch"`. What he does there is in `errandAt` in `disciple/mind.ts`.
