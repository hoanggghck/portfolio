import { createDisciple, jump, stepDisciple, targetY, type DiscipleState, type MotionInput } from '~/disciple/motion'
import { poseDisciple, type Rig } from '~/disciple/rig'
import { measurePage } from '~/scenery/layout'
import { paintWorld } from '~/scenery/painter'
import { createParticles, type ParticleField, type Pointer } from '~/scenery/particles'
import { buildWorld, type World } from '~/scenery/world'
import { discipleLines } from '~/content/disciple'

interface StageRefs {
  page: () => HTMLElement | null
  canvas: () => HTMLCanvasElement | null
  actor: () => HTMLElement | null
  rig: () => Rig | null
}

const LINE_TIME = 3200

/**
 * Runs the whole painting from one frame loop: read scroll, move the disciple,
 * draw the landscape, pose the disciple. Keeping it in one place keeps them in step.
 */
export function useStage(refs: StageRefs) {
  const line = ref('')
  const bubbleSide = ref<'left' | 'right'>('left')
  /** Page position of the disciple, updated a few times per second for lanterns and the like */
  const discipleY = ref(0)

  let ctx: CanvasRenderingContext2D | null = null
  let world: World | null = null
  let rig: Rig | null = null
  let disciple: DiscipleState | null = null
  let particles: ParticleField | null = null
  let frameId = 0
  let last = 0
  let lastScroll = 0
  let lastSync = 0
  let lineTimer = 0
  let greetTimer = 0
  let poked = 0
  let farewellSaid = false
  let motionQuery: MediaQueryList | null = null
  let observer: ResizeObserver | null = null
  let rebuildTimer = 0
  const pointer: Pointer = { x: -999, y: -999, vx: 0, vy: 0, active: false }

  function say(text: string) {
    line.value = text
    window.clearTimeout(lineTimer)
    lineTimer = window.setTimeout(() => (line.value = ''), LINE_TIME)
  }

  const scaleOf = (w: World) => (w.layout.compact ? 0.52 : 0.8)

  const motionInput = (w: World): MotionInput => ({
    scroll: window.scrollY,
    viewport: w.layout.viewport,
    pageHeight: w.layout.height,
    trail: w.trail,
    scale: scaleOf(w),
    reducedMotion: motionQuery?.matches ?? false,
  })

  function rebuild() {
    const page = refs.page()
    const canvas = refs.canvas()
    if (!page || !canvas || !ctx) return
    const layout = measurePage(page, canvas.clientHeight)
    const density = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(layout.width * density)
    canvas.height = Math.round(layout.viewport * density)
    world = buildWorld(ctx, layout)
    particles = createParticles(layout.width, layout.viewport, layout.compact ? 14 : 30)
    const input = motionInput(world)
    if (!disciple) disciple = createDisciple(input)
    else {
      disciple.y = targetY(input)
      disciple.x = world.trail.at(disciple.y).x
    }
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

  function placeActor(w: World, s: DiscipleState, scroll: number) {
    const actor = refs.actor()
    if (!actor || !rig) return
    const scale = scaleOf(w)
    actor.style.transform = `translate3d(${(s.x - 70).toFixed(1)}px, ${(s.y - scroll - 158).toFixed(1)}px, 0) scale(${scale})`
    actor.style.visibility = 'visible'
    actor.style.setProperty('--bubble-scale', String(1 / scale))
    bubbleSide.value = s.x > w.layout.width * 0.4 ? 'left' : 'right'
  }

  function frame(now: number) {
    frameId = 0
    if (!ctx || !world || !disciple || !particles) return
    const reduced = motionQuery?.matches ?? false
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    const time = reduced ? 1 : now / 1000
    const scroll = window.scrollY

    stepDisciple(disciple, motionInput(world), dt)

    const density = ctx.canvas.width / world.layout.width
    ctx.setTransform(density, 0, 0, density, 0, 0)
    paintWorld(ctx, world, { scroll, time, dt, pointer })
    if (!reduced) {
      particles.update(dt, time, pointer, scroll - lastScroll)
      particles.draw(ctx, world, scroll, time)
    }
    if (rig) poseDisciple(rig, disciple, time)
    placeActor(world, disciple, scroll)

    if (now - lastSync > 120) {
      lastSync = now
      discipleY.value = disciple.y
      // No talking mid-flight: the bubble would sweep over the text
      if (disciple.mode === 'fly') line.value = ''
      if (!farewellSaid && disciple.mode === 'wave') {
        farewellSaid = true
        say(discipleLines.farewell)
      }
    }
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
    say(discipleLines.poke[poked++ % discipleLines.poke.length]!)
    requestFrame()
  }

  function onPointerMove(event: PointerEvent) {
    if (pointer.active) {
      pointer.vx = (event.clientX - pointer.x) * 30
      pointer.vy = (event.clientY - pointer.y) * 30
    }
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.active = event.pointerType === 'mouse'
  }

  function onPointerDown(event: PointerEvent) {
    const target = event.target as Element | null
    if (target?.closest('a, button')) return
    particles?.burst(event.clientX, event.clientY)
  }

  const onPointerLeave = () => (pointer.active = false)

  onMounted(async () => {
    ctx = refs.canvas()?.getContext('2d', { alpha: false }) ?? null
    rig = refs.rig()
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    motionQuery.addEventListener('change', requestFrame)
    await document.fonts?.ready
    rebuild()
    observer = new ResizeObserver(scheduleRebuild)
    observer.observe(document.body)
    window.addEventListener('resize', scheduleRebuild)
    window.addEventListener('scroll', requestFrame, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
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
    motionQuery?.removeEventListener('change', requestFrame)
    window.removeEventListener('resize', scheduleRebuild)
    window.removeEventListener('scroll', requestFrame)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerdown', onPointerDown)
    document.documentElement.removeEventListener('pointerleave', onPointerLeave)
  })

  return { line, bubbleSide, discipleY, poke }
}
