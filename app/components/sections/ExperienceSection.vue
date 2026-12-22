<script setup lang="ts">
import type { Job } from '~/types/content'

defineProps<{ jobs: Job[] }>()
</script>

<template>
  <section id="experience" data-scene="experience" data-side="left" class="scene" aria-labelledby="experience-title">
    <div data-scene-content class="scene__content">
      <h2 id="experience-title" class="scene__title">Experience</h2>
      <ol class="mt-10 space-y-9">
        <li v-for="(job, i) in jobs" :key="job.company" class="stele reveal" :data-spot="i === 0 ? 'perch' : undefined">
          <p class="font-display text-xl font-bold">{{ job.from }} to {{ job.to }}</p>
          <h3 class="mt-1 text-2xl leading-tight font-bold">{{ job.role }}</h3>
          <p class="mt-1 font-semibold">{{ job.company }}</p>
          <p class="mt-3 leading-relaxed">{{ job.summary }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
/* A standing stone on its plinth */
.stele {
  position: relative;
  padding: 1.9rem 1.7rem 1.6rem;
  border: 2.5px solid var(--color-ink);
  border-radius: 2.4rem 2.4rem 0 0;
  background:
    radial-gradient(circle at 12% 18%, rgb(255 255 255 / 0.5), transparent 38%),
    linear-gradient(170deg, #e9e3d2, #cbc3ad);
  text-shadow: 0 1px 0 rgb(255 255 255 / 0.7);
}

.stele::after {
  content: '';
  position: absolute;
  inset: auto -0.8rem -0.9rem;
  height: 0.9rem;
  border: 2.5px solid var(--color-ink);
  background: #b5ab92;
}
</style>
