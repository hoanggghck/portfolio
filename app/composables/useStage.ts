import { createDust } from '~/disciple/dust'
import { surveyLand, type Land } from '~/disciple/land'
import { createMind, errandAt, isLost, settle, summon, think, type DiscipleEvent, type View } from '~/disciple/mind'
import { createDisciple, jump, type DiscipleState } from '~/disciple/motion'
import { poseDisciple, type Rig } from '~/disciple/rig'
import { hitsText, measurePage } from '~/scenery/layout'
import { paintWorld } from '~/scenery/painter'
import { createParticles, type ParticleField, type Pointer } from '~/scenery/particles'
import { createWildlife, type Creature, type Scene } from '~/scenery/wildlife'
import { buildWorld, type World } from '~/scenery/world'
import { discipleLines } from '~/content/disciple'

interface StageRefs {
  page: () => HTMLElement | null
  canvas: () => HTMLCanvasElement | null
  actor: () => HTMLElement | null
  rig: () => Rig | null
}

const LINE_TIME = 3200
/** He only chats on his own once in a while */
const CHAT_PAUSE = 9000
const BUBBLE_WIDTH = 216
const BUBBLE_HEIGHT = 76
/** Dust and hurry start at this speed, in pixels per second */
const DUSTY_SPEED = 260

/**
 * Runs the whole painting from one frame loop: read scroll, let the disciple think,
 * draw the landscape, pose the disciple. Keeping it in one place keeps them in step.
 */
export function useStage(refs: StageRefs) {
  const line = ref('')
  const bubbleSide = ref<'left' | 'right'>('left')
  /** Lanterns he has lit so far */
  const lit = ref<ReadonlySet<string>>(new Set())

  let ctx: CanvasRenderingContext2D | null = null
  let world: World | null = null
  let land: Land | null = null
  let rig: Rig | null = null
  let disciple: DiscipleState | null = null
  let particles: ParticleField | null = null
  let wildlife: Required<Creature> | null = null
  let frameId = 0
  let last = 0
  let lastScroll = 0
  let scrollSpeed = 0
  let lastInput = 0
  let lastChat = -Infinity
  /** The visitor asked for this line, so it stays up even over text */
  let isAnswer = false
  let lineTimer = 0
  let greetTimer = 0
  let poked = 0
  let hover: View['hover'] = null
  let motionQuery: MediaQueryList | null = null
  let observer: ResizeObserver | null = null
  let rebuildTimer = 0
  const mind = createMind()
  const dust = createDust()
  const pointer: Pointer = { x: -999, y: -999, vx: 0, vy: 0, active: false }

  const isReduced = () => motionQuery?.matches ?? false

  function say(text: string, answer = false) {
    line.value = text
    isAnswer = answer
    window.clearTimeout(lineTimer)
    lineTimer = window.setTimeout(() => (line.value = ''), LINE_TIME)
  }

  /** Free side for the speech bubble, or null when both would cover text or leave the screen */
  function freeSide(w: World, s: DiscipleState) {
    const bottom = s.y - 150 * scaleOf(w)
    const isFree = (x0: number, x1: number) =>
      x0 > 0 && x1 < w.layout.width && !hitsText(w.layout, x0, bottom - BUBBLE_HEIGHT, x1, bottom, 4)
    if (isFree(s.x - BUBBLE_WIDTH, s.x)) return 'left'
    return isFree(s.x, s.x + BUBBLE_WIDTH) ? 'right' : null
  }

  /** Something he says by himself. Skipped when it would get in the way. */
  function chat(lines: string[]) {
    const now = performance.now()
    if (!world || !disciple || now - lastChat < CHAT_PAUSE || !freeSide(world, disciple)) return
    lastChat = now
    say(lines[Math.floor(Math.random() * lines.length)]!)
  }

  const scaleOf = (w: World) => (w.layout.compact ? 0.52 : 0.8)

  const viewOf = (w: World): View => ({
    scroll: window.scrollY,
    viewport: Math.min(window.innerHeight, w.layout.viewport),
    scrollSpeed,
    hover,
    pointer: pointer.active ? pointer : null,
    idleFor: (performance.now() - lastInput) / 1000,
  })

  function rebuild() {
    const page = refs.page()
    const canvas = refs.canvas()
    if (!page || !canvas || !ctx) return
    const layout = measurePage(page, canvas.clientHeight)
    const density = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(layout.width * density)
    canvas.height = Math.round(layout.viewport * density)
    world?.strips.clear()
    world = buildWorld(ctx, layout)
    land = surveyLand(world, scaleOf(world))
    wildlife = createWildlife(world, land)
    refs.actor()?.style.setProperty('--bubble-scale', String(1 / scaleOf(world)))
    particles = createParticles(layout.width, layout.viewport, layout.compact ? 14 : 30)
    lastScroll = window.scrollY
    disciple ??= createDisciple({ x: 0, y: 0 })
    settle(mind, disciple, land, viewOf(world))
    requestFrame()
  }

  function scheduleRebuild() {
    window.clearTimeout(rebuildTimer)
    rebuildTimer = window.setTimeout(() => {
      const canvas = refs.canvas()
      if (!world || !canvas) return rebuild()
      const { width, height, viewport } = world.layout
      const root = document.documentElement
      const same = root.clientWidth === width && root.scrollHeight === height && canvas.clientHeight === viewport
      if (!same) rebuild()
    }, 120)
  }

  function light(ids: string[]) {
    const fresh = ids.filter((id) => !mind.lit.has(id))
    if (!fresh.length) return
    fresh.forEach((id) => mind.lit.add(id))
    lit.value = new Set(mind.lit)
  }

  function onEvent(event: DiscipleEvent) {
    if (event.type === 'hurry') chat(discipleLines.hurry)
    else if (event.type === 'letter') chat(discipleLines.letter)
    else if (event.type === 'farewell') say(discipleLines.farewell)
    else {
      light([event.spot])
      const spot = world?.layout.spots.find((s) => s.id === event.spot)
      if (spot) particles?.burst((spot.left + spot.right) / 2, (spot.top + spot.bottom) / 2 - window.scrollY)
    }
  }

  function placeActor(w: World, s: DiscipleState, scroll: number) {
    const actor = refs.actor()
    if (!actor || !rig) return
    const scale = scaleOf(w)
    actor.style.transform = `translate3d(${(s.x - 70).toFixed(1)}px, ${(s.y - scroll - 158).toFixed(1)}px, 0) scale(${scale})`
    actor.style.visibility = 'visible'
    if (!line.value) return
    const side = freeSide(w, s)
    if (side || isAnswer) bubbleSide.value = side ?? (s.x > w.layout.width / 2 ? 'left' : 'right')
    else line.value = ''
  }

  function frame(now: number) {
    frameId = 0
    if (!ctx || !world || !land || !disciple || !particles || !wildlife) return
    const reduced = isReduced()
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    const time = reduced ? 1 : now / 1000
    const scroll = window.scrollY
    scrollSpeed += ((scroll - lastScroll) / dt - scrollSpeed) * Math.min(1, dt * 24)
    if (scroll !== lastScroll) lastInput = now

    const view = viewOf(world)
    // Lanterns he rushed past, and all of them when nothing may move
    light(world.layout.spots.filter((s) => s.kind === 'lantern' && (reduced || s.bottom < scroll)).map((s) => s.id))
    if (!reduced) think(mind, disciple, land, view, dt, onEvent)
    else if (isLost(disciple, view)) settle(mind, disciple, land, view)
    if (disciple.mode === 'run' && Math.hypot(disciple.vx, disciple.vy) > DUSTY_SPEED) {
      dust.kick(disciple.x, disciple.y, disciple.vx, disciple.vy, scaleOf(world), dt)
    }

    const density = ctx.canvas.width / world.layout.width
    ctx.setTransform(density, 0, 0, density, 0, 0)
    const scene: Scene = { scroll, time, dt, pointer, viewport: world.layout.viewport, walker: disciple }
    paintWorld(ctx, world, scene)
    if (!reduced) wildlife.update(scene)
    wildlife.draw(ctx, scene)
    if (!reduced) {
      dust.draw(ctx, world, scroll, dt)
      particles.update(dt, time, pointer, scroll - lastScroll)
      particles.draw(ctx, world, scroll, time)
    }
    if (rig) poseDisciple(rig, disciple, time)
    placeActor(world, disciple, scroll)

    // No talking mid-flight: the bubble would sweep over the text
    if (disciple.mode === 'fly' && line.value) line.value = ''
    pointer.vx *= 0.9
    pointer.vy *= 0.9
    lastScroll = scroll
    if (!reduced) requestFrame()
  }

  function requestFrame() {
    if (!frameId) frameId = requestAnimationFrame(frame)
  }

  function poke() {
    if (!disciple) return
    jump(disciple)
    say(discipleLines.poke[poked++ % discipleLines.poke.length]!, true)
    requestFrame()
  }

  function callToFurnace() {
    const spot = world?.layout.spots.find((s) => s.kind === 'furnace')
    if (!spot || !land || isReduced()) return
    // Already there with the fan: just look up and get ready
    summon(mind, { ...errandAt(land, spot, 'run'), act: 'catch', seconds: 6 })
  }

  function stokeFire() {
    const { errand } = mind
    if (!errand || errand.act !== 'catch') return
    errand.act = 'fan'
    errand.seconds = 5
    mind.left = errand.seconds
    if (disciple && mind.busy) jump(disciple)
  }

  /** Asks him to light a lantern the visitor is reading about. */
  function lightFor(id: string) {
    const spot = world?.layout.spots.find((s) => s.id === id)
    if (!spot || !land || !world || isReduced() || mind.lit.has(id) || mind.chasing || mind.errand?.spot === id) return
    const errand = errandAt(land, spot, 'run')
    const { scroll, viewport } = viewOf(world)
    if (errand.y > scroll + viewport * 0.25 && errand.y < scroll + viewport * 0.97) summon(mind, errand)
  }

  function onPointerMove(event: PointerEvent) {
    lastInput = performance.now()
    if (pointer.active) {
      pointer.vx = (event.clientX - pointer.x) * 30
      pointer.vy = (event.clientY - pointer.y) * 30
    }
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.active = event.pointerType === 'mouse'
  }

  function onPointerOver(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const target = event.target as Element | null
    const link = refs.page()?.contains(target) ? target?.closest<HTMLElement>('a, button') : null
    if (link) {
      const box = link.getBoundingClientRect()
      hover = { x: box.left + box.width / 2, y: box.top + box.height / 2, isMail: !!link.getAttribute('href')?.startsWith('mailto:') }
    } else hover = null
    const lantern = target?.closest('[data-spot-area]')?.querySelector<HTMLElement>('[data-spot-id]')
    if (lantern?.dataset.spotId) lightFor(lantern.dataset.spotId)
  }

  function onPointerDown(event: PointerEvent) {
    lastInput = performance.now()
    const target = event.target as Element | null
    if (target?.closest('a, button')) return
    particles?.burst(event.clientX, event.clientY)
    if (!isReduced()) wildlife?.touch(event.clientX, event.clientY + window.scrollY)
    if (!land || !disciple || isReduced()) return
    // The petals land on open ground: he comes over to sweep them up
    const place = { x: event.clientX, y: event.clientY + window.scrollY }
    if (!land.isOpen(place.x, place.y)) return
    const side = place.x > disciple.x ? 1 : -1
    // Stop a little short, so the broom reaches the petals and not his feet
    const x = land.isOpen(place.x - side * 30 * land.scale, place.y) ? place.x - side * 30 * land.scale : place.x
    summon(mind, { x, y: place.y, act: 'sweep', seconds: 5, pace: 'run', side })
  }

  const onPointerLeave = () => {
    pointer.active = false
    hover = null
  }

  onMounted(async () => {
    ctx = refs.canvas()?.getContext('2d', { alpha: false }) ?? null
    rig = refs.rig()
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    motionQuery.addEventListener('change', requestFrame)
    await document.fonts?.ready
    lastInput = performance.now()
    rebuild()
    observer = new ResizeObserver(scheduleRebuild)
    observer.observe(document.body)
    window.addEventListener('resize', scheduleRebuild)
    window.addEventListener('scroll', requestFrame, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerover', onPointerOver, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    greetTimer = window.setTimeout(() => {
      if (window.scrollY < window.innerHeight * 0.3) say(discipleLines.greeting)
    }, 900)
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(frameId)
    window.clearTimeout(lineTimer)
    window.clearTimeout(rebuildTimer)
    window.clearTimeout(greetTimer)
    observer?.disconnect()
    world?.strips.clear()
    motionQuery?.removeEventListener('change', requestFrame)
    window.removeEventListener('resize', scheduleRebuild)
    window.removeEventListener('scroll', requestFrame)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerover', onPointerOver)
    window.removeEventListener('pointerdown', onPointerDown)
    document.documentElement.removeEventListener('pointerleave', onPointerLeave)
  })

  return { line, bubbleSide, lit, poke, callToFurnace, stokeFire }
}
