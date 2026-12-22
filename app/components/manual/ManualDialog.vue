<script setup lang="ts">
import type { Project } from '~/types/content'

/** The manual being read, or null when all are closed */
const project = defineModel<Project | null>({ required: true })

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const isOpen = ref(false)

watch(project, async (value) => {
  const el = dialog.value
  if (!value || !el || el.open) return
  await nextTick()
  el.showModal()
  // Paint the closed book once, so the cover has somewhere to turn from
  void el.offsetWidth
  isOpen.value = true
})

/** Turns the cover back first, then takes the book away. */
async function close() {
  const el = dialog.value
  if (!el?.open || !isOpen.value) return
  isOpen.value = false
  await nextTick()
  await Promise.allSettled(el.getAnimations({ subtree: true }).map((animation) => animation.finished))
  el.close()
}

function onClose() {
  isOpen.value = false
  project.value = null
}
</script>

<template>
  <dialog
    ref="dialog"
    class="manual"
    :class="{ 'manual--open': isOpen }"
    aria-labelledby="manual-title"
    @cancel.prevent="close"
    @close="onClose"
    @click.self="close"
  >
    <div v-if="project" class="book" :style="{ '--cover': project.cover }">
      <div class="spread">
        <div class="page page--left">
          <div class="page__inner">
            <h2 id="manual-title" class="text-[clamp(2rem,4.4vw,3rem)] leading-[1.04] font-bold">{{ project.title }}</h2>
            <p class="mt-4 text-lg leading-snug font-semibold">{{ project.summary }}</p>
            <img v-if="project.image" :src="project.image" :alt="`Screenshot of ${project.title}`" class="mt-auto w-full border-2 border-ink" />
            <svg v-else class="ink" viewBox="0 0 300 130" aria-hidden="true">
              <circle cx="226" cy="34" r="15" fill="#c8402f" opacity=".85" />
              <path d="M0 130V96Q22 88 40 66T72 30Q82 22 92 38T124 78Q142 92 158 72T190 52Q204 50 220 74T262 98Q282 102 300 94V130Z" fill="#12323a" opacity=".16" />
              <path d="M0 130V112Q34 108 58 88T96 66Q110 62 124 84T170 112Q200 120 222 104T262 92Q282 92 300 110V130Z" fill="#12323a" opacity=".3" />
              <path d="M72 30Q82 22 92 38T124 78M58 88Q80 70 96 66T124 84M190 52Q204 50 220 74" fill="none" stroke="#12323a" stroke-width="2.200" stroke-linecap="round" opacity=".6" />
              <path d="M128 22Q133 17 138 22Q143 17 148 22M152 34Q156 30 160 34Q164 30 168 34" fill="none" stroke="#12323a" stroke-width="1.800" stroke-linecap="round" />
            </svg>
          </div>
        </div>
        <div class="page page--right">
          <div class="page__inner">
            <p class="text-lg leading-relaxed">{{ project.detail }}</p>
            <h3 class="mt-7 text-xl font-bold">Built with</h3>
            <ul class="mt-2 grid grid-cols-2 gap-x-6">
              <li v-for="item in project.stack" :key="item" class="border-b border-ink/25 py-1.5">{{ item }}</li>
            </ul>
            <div v-if="project.links?.length || project.href" class="mt-auto flex flex-wrap gap-3 pt-7">
              <a v-if="project.href" :href="project.href" class="button bg-ink text-mist hover:bg-azurite">Visit</a>
              <a
                v-for="link in project.links"
                :key="link.href"
                :href="link.href"
                :aria-label="`${project.title}: ${link.label}`"
                class="button border-2 border-ink hover:bg-ink hover:text-mist"
              >{{ link.label }}</a>
            </div>
          </div>
        </div>
      </div>
      <div class="front" aria-hidden="true">
        <ManualCover :title="project.title" :color="project.cover" />
      </div>
      <button type="button" autofocus class="close" aria-label="Close the manual" @click="close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.500Q12 11 19 19M19 5Q12 12 5 19" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" /></svg>
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.manual {
  --turn: 0.85s cubic-bezier(0.45, 0.05, 0.25, 1);
  width: 100%;
  max-width: none;
  height: 100dvh;
  max-height: none;
  overflow: hidden;
  background: rgb(9 27 33 / 0);
  color: var(--color-ink);
  transition: background-color 0.5s;
}

.manual[open] {
  display: grid;
  place-items: center;
}

.manual--open {
  background: rgb(9 27 33 / 0.72);
}

.manual::backdrop {
  background: none;
}

.book {
  position: relative;
  width: min(27rem, 100vw - 2rem);
  opacity: 0;
  transform: translateY(2rem) scale(0.94);
  transition: transform var(--turn), opacity 0.3s 0.45s;
}

.manual--open .book {
  opacity: 1;
  transform: none;
  transition: transform var(--turn), opacity 0.2s;
}

.spread {
  max-height: calc(100dvh - 7rem);
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 0.45rem solid var(--cover);
  border-radius: 3px;
}

/* Old rice paper: browner at the edges, with a few stains */
.page {
  padding: 0.8rem;
  background:
    radial-gradient(circle at 82% 12%, rgb(150 98 40 / 0.13), transparent 17%),
    radial-gradient(circle at 14% 84%, rgb(150 98 40 / 0.15), transparent 22%),
    radial-gradient(ellipse at center, transparent 52%, rgb(150 98 40 / 0.24)),
    #f4ead2;
}

/* The printed frame around each page: a thick line and a thin one */
.page__inner {
  display: flex;
  flex-direction: column;
  padding: 1.5rem 1.25rem;
  border: 2.5px solid var(--color-ink);
  outline: 1px solid var(--color-ink);
  outline-offset: -7px;
}

.ink {
  display: block;
  width: 100%;
  margin-top: auto;
  padding-top: 1.5rem;
}

.front {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  transform: perspective(2400px);
  transform-origin: 0 50%;
  transition: transform var(--turn), opacity 0.25s;
  pointer-events: none;
}

.manual--open .front {
  opacity: 0;
  transform: perspective(2400px) rotateY(-105deg);
  transition: transform var(--turn), opacity 0.3s 0.4s;
}

.close {
  position: absolute;
  right: 0;
  bottom: calc(100% + 0.4rem);
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  background: var(--color-lantern);
  cursor: pointer;
}

.close:hover {
  background: var(--color-moon);
}

.close:focus-visible {
  outline-color: var(--color-moon);
  border-radius: 50%;
}

.close svg {
  width: 1.4rem;
}

/* Room for two pages: the cover and the left page are the two faces of one leaf */
@media (min-width: 56rem) {
  .book {
    width: min(62rem, 100vw - 9rem);
    height: min(39rem, 100dvh - 5rem);
    /* A closed book is only the right half, so bring that to the middle */
    transform: translateX(-25%) scale(0.94);
  }

  .spread {
    display: grid;
    grid-template-columns: 1fr 1fr;
    height: 100%;
    max-height: none;
    overflow: visible;
    border: 0;
  }

  .page {
    min-height: 0;
    border: 0.5rem solid var(--cover);
  }

  .page__inner {
    height: 100%;
    padding: 2.1rem 1.9rem;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .page--left {
    border-right: 0;
    border-radius: 4px 0 0 4px;
    box-shadow: inset -2.6rem 0 2rem -1.9rem rgb(70 42 12 / 0.5);
    backface-visibility: hidden;
    transform: perspective(2400px) rotateY(180deg);
    transform-origin: 100% 50%;
    transition: transform var(--turn);
  }

  .manual--open .page--left {
    transform: perspective(2400px);
  }

  .page--right {
    border-left: 0;
    border-radius: 0 4px 4px 0;
    box-shadow: inset 2.6rem 0 2rem -1.9rem rgb(70 42 12 / 0.5);
  }

  .front {
    left: 50%;
  }

  .manual--open .front {
    opacity: 1;
    transform: perspective(2400px) rotateY(-180deg);
  }

  .close {
    right: auto;
    bottom: auto;
    top: 0;
    left: calc(100% + 0.8rem);
  }
}
</style>
