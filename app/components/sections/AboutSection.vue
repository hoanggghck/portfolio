<script setup lang="ts">
defineProps<{ paragraphs: string[] }>()
</script>

<template>
  <section id="about" data-scene="about" data-side="right" class="scene" aria-labelledby="about-title">
    <div data-scene-content class="scene__content">
      <h2 id="about-title" class="scene__title">About me</h2>
      <p v-for="(text, i) in paragraphs" :key="i" class="mt-5 text-lg leading-relaxed">{{ text }}</p>
    </div>
  </section>
</template>
