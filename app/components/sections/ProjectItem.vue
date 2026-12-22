<script setup lang="ts">
import type { Project } from '~/types/content'

defineProps<{ project: Project; lit: boolean }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <li :id="`project-${project.id}`" class="grid scroll-mt-40 grid-cols-[2.5rem_1fr] gap-x-4 sm:grid-cols-[3.75rem_1fr] sm:gap-x-7">
    <PaperLantern :lit="lit" data-spot="lantern" :data-spot-id="project.id" class="-mt-3 w-full" />
    <article class="manual-item reveal">
      <div class="closed" aria-hidden="true">
        <div class="closed__paper" />
        <div class="closed__cover"><ManualCover :title="project.title" :color="project.cover" /></div>
      </div>
      <div>
        <h3 class="text-[clamp(1.7rem,3.4vw,2.4rem)] leading-tight font-bold">{{ project.title }}</h3>
        <p class="mt-2 text-lg leading-snug font-semibold">{{ project.summary }}</p>
        <button
          type="button"
          class="open mt-2 cursor-pointer py-2 font-semibold underline decoration-cinnabar decoration-2 underline-offset-6"
          aria-haspopup="dialog"
          :aria-label="`Open the manual: ${project.title}`"
          @click="emit('open')"
        >
          Open the manual
        </button>
      </div>
    </article>
  </li>
</template>

<style scoped>
.manual-item {
  position: relative;
  display: grid;
  gap: 1.25rem 1.75rem;
}

/* The whole manual can be clicked, not only the words */
.open::after {
  content: '';
  position: absolute;
  inset: -0.5rem;
}

.closed {
  position: relative;
  width: 8.5rem;
  aspect-ratio: 5 / 7;
}

.closed__paper {
  position: absolute;
  inset: 3px -4px -4px 3px;
  border: 2px solid var(--color-ink);
  border-radius: 2px 4px 4px 2px;
  background: repeating-linear-gradient(90deg, #f4ead2 0 2px, #d9c79f 2px 3px);
}

.closed__cover {
  position: absolute;
  inset: 0;
  transform-origin: 0 50%;
  transform: perspective(700px);
  transition: transform 0.35s cubic-bezier(0.3, 0.7, 0.3, 1);
}

.manual-item:hover .closed__cover,
.manual-item:focus-within .closed__cover {
  transform: perspective(700px) rotateY(-24deg);
}

@media (min-width: 40rem) {
  .manual-item {
    grid-template-columns: auto 1fr;
    align-items: center;
  }
}
</style>
