import type { Land, Point } from '~/disciple/land'
import { createButterflies } from './butterflies'
import { createDeer } from './deer'
import type { Frame } from './painter'
import { createRiver } from './river'
import { createWishes } from './wishes'
import type { World } from './world'

export interface Scene extends Frame {
  viewport: number
  /** The disciple. Animals notice him too */
  walker: Point
}

/** Something alive in the painting. Positions are in page coordinates. */
export interface Creature {
  update(scene: Scene): void
  draw(ctx: CanvasRenderingContext2D, scene: Scene): void
  /** The visitor clicked or tapped here */
  touch?(x: number, y: number): void
}

export function createWildlife(world: World, land: Land): Required<Creature> {
  const creatures = [createRiver(world), createDeer(world, land), createButterflies(world), createWishes(world)]
  return {
    update: (scene) => creatures.forEach((c) => c.update(scene)),
    draw: (ctx, scene) => creatures.forEach((c) => c.draw(ctx, scene)),
    touch: (x, y) => creatures.forEach((c) => c.touch?.(x, y)),
  }
}
