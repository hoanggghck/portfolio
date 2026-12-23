<script setup lang="ts">
/** A file or folder of the repo, linked to GitHub */
defineProps<{ path: string; repo: string }>()
</script>

<template>
  <a class="path" :href="`${repo}/tree/main/${path}`">{{ path }}</a>
</template>

<style scoped>
.path {
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: 0.78rem;
  overflow-wrap: anywhere;
  text-decoration: underline;
  text-decoration-color: rgb(18 50 58 / 0.35);
  text-underline-offset: 3px;
}

.path:hover {
  text-decoration-color: var(--color-cinnabar);
}
</style>
