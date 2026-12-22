<script setup lang="ts">
import type { Project } from '~/types/content'

defineProps<{ project: Project; lit: boolean }>()
</script>

<template>
  <li :id="`project-${project.id}`" data-spot-area class="grid scroll-mt-40 grid-cols-[2.5rem_1fr] gap-x-4 sm:grid-cols-[3.75rem_1fr] sm:gap-x-7">
    <PaperLantern :lit="lit" data-spot="lantern" :data-spot-id="project.id" class="-mt-3 w-full" />
    <article class="reveal">
      <h3 class="text-[clamp(1.7rem,3.4vw,2.4rem)] leading-tight font-bold">
        <a v-if="project.href" :href="project.href" class="underline decoration-cinnabar decoration-2 underline-offset-6">{{ project.title }}</a>
        <template v-else>{{ project.title }}</template>
      </h3>
      <p class="mt-2 text-lg leading-snug font-semibold">{{ project.summary }}</p>
      <img v-if="project.image" :src="project.image" :alt="`Screenshot of ${project.title}`" loading="lazy" class="mt-4 w-full rounded-md border-2 border-ink" />
      <p class="mt-3 leading-relaxed">{{ project.detail }}</p>
      <p class="mt-3 text-[0.94rem] text-ink-soft">Built with {{ project.stack.join(', ') }}</p>
      <ul v-if="project.links?.length" class="mt-2 flex flex-wrap gap-x-5">
        <li v-for="link in project.links" :key="link.href">
          <a :href="link.href" :aria-label="`${project.title}: ${link.label}`" class="inline-block py-2 font-semibold underline decoration-cinnabar decoration-2 underline-offset-6 hover:text-azurite">{{ link.label }}</a>
        </li>
      </ul>
    </article>
  </li>
</template>
