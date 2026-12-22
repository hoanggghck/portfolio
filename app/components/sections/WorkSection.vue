<script setup lang="ts">
import type { Project } from '~/types/content'

defineProps<{
  projects: Project[]
  /** Ids of the projects whose lantern the disciple has lit */
  lit: ReadonlySet<string>
}>()

const reading = ref<Project | null>(null)
</script>

<template>
  <section id="work" data-scene="work" data-side="right" class="scene" aria-labelledby="work-title">
    <div data-scene-content class="scene__content">
      <h2 id="work-title" class="scene__title">Projects</h2>
      <ul class="mt-12 space-y-20 lg:space-y-28">
        <ProjectItem v-for="project in projects" :key="project.id" :project="project" :lit="lit.has(project.id)" @open="reading = project" />
      </ul>
    </div>
    <ManualDialog v-model="reading" />
  </section>
</template>
