<script setup lang="ts">
defineProps<{ title: string; color: string }>()
</script>

<template>
  <span class="cover" :style="{ '--cover': color }">
    <!-- Thread binding along the spine -->
    <svg class="cover__thread" viewBox="0 0 14 100" preserveAspectRatio="none">
      <path d="M12 0V100M0 9H12M0 29H12M0 50H12M0 71H12M0 91H12" fill="none" stroke="#f4ead2" stroke-width="1.5" vector-effect="non-scaling-stroke" />
    </svg>
    <span class="cover__slip"><span>{{ title }}</span></span>
    <!-- Seal with a mountain cut into it -->
    <svg class="cover__seal" viewBox="0 0 20 20">
      <path d="M1.5 1Q10 .4 18.700 1.300Q19.500 10 18.800 18.800Q10 19.600 1.200 18.700Q.5 10 1.500 1Z" fill="#c8402f" />
      <path d="M10 4V15M4.500 8.500V15H15.500V8.500" fill="none" stroke="#f4ead2" stroke-width="1.900" />
    </svg>
  </span>
</template>

<style scoped>
.cover {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  container-type: inline-size;
  border: 2px solid var(--color-ink);
  border-radius: 2px 5px 5px 2px;
  /* Woven cloth, worn lighter where hands have held it */
  background:
    radial-gradient(ellipse at 88% 92%, rgb(255 255 255 / 0.2), transparent 42%),
    repeating-linear-gradient(0deg, rgb(255 255 255 / 0.05) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(90deg, rgb(0 0 0 / 0.09) 0 1px, transparent 1px 3px),
    var(--cover);
}

.cover__thread {
  position: absolute;
  inset: 0 auto 0 0;
  width: 14%;
  height: 100%;
}

.cover__slip {
  position: absolute;
  top: 7%;
  left: 25%;
  max-width: 48%;
  height: 74%;
  padding: 3cqw;
  border: 1.5px solid var(--color-ink);
  background: #f4ead2;
  color: var(--color-ink);
}

.cover__slip > span {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 3cqw 2.5cqw;
  border: 1px solid var(--color-ink);
  font-family: var(--font-display);
  font-size: 11.5cqw;
  font-weight: 700;
  line-height: 1.05;
  writing-mode: vertical-rl;
}

.cover__seal {
  position: absolute;
  right: 8%;
  bottom: 6%;
  width: 17%;
}
</style>
