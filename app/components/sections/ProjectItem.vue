<script setup lang="ts">
import type { Project } from '~/types/content'

const props = defineProps<{ project: Project; discipleY: number }>()

const item = useTemplateRef<HTMLElement>('item')
const isLit = useReached(item, () => props.discipleY)
</script>

<template>
  <li :id="`project-${project.id}`" ref="item" class="grid scroll-mt-40 grid-cols-[2.5rem_1fr] gap-x-4 sm:grid-cols-[3.75rem_1fr] sm:gap-x-7">
    <PaperLantern :lit="isLit" class="-mt-3 w-full" />
    <article>
      <h3 class="text-[clamp(1.7rem,3.4vw,2.4rem)] leading-tight font-bold">
        <a v-if="project.href" :href="project.href" class="underline decoration-cinnabar decoration-2 underline-offset-6">{{ project.title }}</a>
        <template v-else>{{ project.title }}</template>
      </h3>
      <p class="mt-2 text-lg leading-snug font-semibold">{{ project.summary }}</p>
      <img v-if="project.image" :src="project.image" :alt="`Screenshot of ${project.title}`" loading="lazy" class="mt-4 w-full rounded-md border-2 border-ink" />
      <p class="mt-3 leading-relaxed">{{ project.detail }}</p>
      <p class="mt-3 text-[0.94rem] text-ink-soft">Built with {{ project.stack.join(', ') }}</p>
    </article>
  </li>
</template>
