<script setup lang="ts">
import { jobs } from '~/content/experience'
import { profile } from '~/content/profile'
import { projects } from '~/content/projects'
import { skills } from '~/content/skills'

const page = useTemplateRef<HTMLElement>('page')
const scenery = useTemplateRef('scenery')
const actor = useTemplateRef('actor')

const { line, bubbleSide, lit, poke, callToFurnace, stokeFire } = useStage({
  page: () => page.value,
  canvas: () => scenery.value?.canvas ?? null,
  actor: () => actor.value?.root ?? null,
  rig: () => actor.value?.rig() ?? null,
})

const title = `${profile.name}, ${profile.role.toLowerCase()}`
useSeoMeta({
  title,
  description: profile.intro,
  ogTitle: title,
  ogDescription: profile.intro,
  themeColor: '#bfe0e6',
})
</script>

<template>
  <SceneryCanvas ref="scenery" />
  <main ref="page" class="relative">
    <SiteNav :name="profile.name" />
    <HeroSection :profile="profile" />
    <AboutSection :paragraphs="profile.about" />
    <SkillsSection :skills="skills" :projects="projects" @grab="callToFurnace" @drop="stokeFire" />
    <WorkSection :projects="projects" :lit="lit" />
    <ExperienceSection :jobs="jobs" />
    <ContactSection :profile="profile" />
  </main>
  <DiscipleActor ref="actor" :line="line" :bubble-side="bubbleSide" @poke="poke" />
</template>
