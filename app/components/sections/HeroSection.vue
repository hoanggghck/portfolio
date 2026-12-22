<script setup lang="ts">
import type { Profile } from '~/types/content'

defineProps<{ profile: Profile }>()
</script>

<template>
  <section id="top" data-scene="hero" data-side="left" class="scene hero">
    <div data-scene-content class="scene__content">
      <h1 class="text-[clamp(2.6rem,6.2vw,4.9rem)] leading-[0.98] font-extrabold tracking-[-0.02em]">{{ profile.headline }}</h1>
      <p class="mt-6 max-w-[30rem] text-lg leading-relaxed lg:text-xl">{{ profile.intro }}</p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a href="#work" class="button bg-ink text-mist hover:bg-azurite">See my projects</a>
        <a :href="`mailto:${profile.email}`" class="button border-2 border-ink hover:bg-ink hover:text-mist">Email me</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  min-height: 100svh;
  align-items: flex-start;
  padding-inline: 1.25rem;
  padding-block: 7.5rem 25rem;
}

.hero .scene__content {
  max-width: 34rem;
}

@media (min-width: 64rem) {
  .hero {
    min-height: 112svh;
    padding-inline: 8vw;
    padding-block: clamp(7rem, 21svh, 13rem) 40svh;
  }

  .hero .scene__content {
    max-width: 39rem;
  }
}
</style>
