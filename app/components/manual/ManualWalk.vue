<script setup lang="ts">
import type { Blueprint } from '~/types/content'

defineProps<{ walk: Blueprint['walk']; repo: string }>()
const step = defineModel<number>('step', { required: true })
</script>

<template>
  <h3 class="text-xl font-bold">{{ walk.title }}</h3>
  <ol class="mt-2">
    <li v-for="(item, index) in walk.steps" :key="item.file" class="step" :class="{ 'step--lit': index === step }">
      <button type="button" class="step__text" :aria-pressed="index === step" @click="step = index">
        <span class="step__number" aria-hidden="true">{{ index + 1 }}</span>
        <span>{{ item.text }}</span>
      </button>
      <SourcePath class="step__file" :path="item.file" :repo="repo" />
    </li>
  </ol>
</template>

<style scoped>
.step {
  padding: 0.35rem 0.5rem 0.4rem;
  border-radius: 4px;
  transition: background-color 0.25s;
}

.step:hover {
  background: rgb(18 50 58 / 0.05);
}

.step--lit,
.step--lit:hover {
  background: rgb(18 50 58 / 0.1);
}

.step__text {
  display: grid;
  grid-template-columns: 1.6rem 1fr;
  gap: 0.6rem;
  width: 100%;
  font-size: 0.95rem;
  line-height: 1.36;
  text-align: left;
  cursor: pointer;
}

.step__number {
  display: grid;
  place-items: center;
  width: 1.6rem;
  height: 1.6rem;
  border: 1.5px solid var(--color-ink);
  border-radius: 3px;
  font-family: var(--font-display);
  font-weight: 700;
  line-height: 1;
}

/* The step being read carries the seal */
.step--lit .step__number {
  border-color: var(--color-cinnabar);
  background: var(--color-cinnabar);
  color: #fbf5e4;
}

.step__file {
  display: block;
  width: fit-content;
  margin-left: 2.2rem;
  font-size: 0.75rem;
}
</style>
