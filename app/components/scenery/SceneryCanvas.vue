<script setup lang="ts">
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
defineExpose({ canvas })
</script>

<template>
  <canvas ref="canvas" class="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full" aria-hidden="true" />
</template>
