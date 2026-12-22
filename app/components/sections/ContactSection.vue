<script setup lang="ts">
import type { Profile } from '~/types/content'

defineProps<{ profile: Profile }>()
</script>

<template>
  <section id="contact" data-scene="contact" data-side="left" class="scene contact" aria-labelledby="contact-title">
    <div data-scene-content class="scene__content">
      <h2 id="contact-title" class="scene__title">Got a screen that needs building?</h2>
      <p class="mt-5 max-w-md text-lg leading-relaxed">Tell me what it has to do and who uses it. I read every email myself.</p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a :href="`mailto:${profile.email}`" class="button bg-lantern text-ink hover:bg-moon">{{ profile.email }}</a>
        <a v-for="link in profile.links" :key="link.href" :href="link.href" class="button border-2 border-moon hover:bg-moon hover:text-ink">{{ link.label }}</a>
      </div>
      <a href="#top" class="mt-8 inline-block py-2 font-semibold underline decoration-lantern decoration-2 underline-offset-6">Fly back to the summit</a>
    </div>
  </section>
</template>

<style scoped>
.contact {
  min-height: 135svh;
  align-items: flex-start;
  padding-block: 17rem 58svh;
  color: var(--color-moon);
  --brush: var(--color-lantern);
}

@media (min-width: 64rem) {
  .contact {
    min-height: 130svh;
    padding-block: 26rem 36svh;
  }
}
</style>
