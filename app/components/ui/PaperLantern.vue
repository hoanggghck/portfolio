<script setup lang="ts">
defineProps<{ lit: boolean }>()
</script>

<template>
  <svg class="lantern" :class="{ 'lantern--lit': lit }" viewBox="0 0 60 92" aria-hidden="true">
    <circle class="lantern__halo" cx="30" cy="42" r="30" />
    <path d="M30 0V16" stroke="#12323a" stroke-width="2.500" />
    <rect x="20" y="14" width="20" height="6" rx="2" fill="#12323a" />
    <ellipse class="lantern__paper" cx="30" cy="42" rx="24" ry="22" />
    <ellipse class="lantern__core" cx="30" cy="42" rx="10" ry="22" />
    <rect x="20" y="63" width="20" height="6" rx="2" fill="#12323a" />
    <path d="M30 69V88M25 70V82M35 70V82" stroke="#b9803c" stroke-width="2.500" />
  </svg>
</template>

<style scoped>
.lantern {
  overflow: visible;
  transform-origin: 50% 0;
  animation: swing 4.5s ease-in-out infinite alternate;
}

.lantern__halo {
  fill: #ffc46b;
  opacity: 0;
  filter: blur(14px);
  transform-origin: 30px 42px;
  transition: opacity 0.7s, transform 0.7s;
}

.lantern__paper {
  fill: #a8503f;
  stroke: #12323a;
  stroke-width: 2;
  transition: fill 0.5s;
}

.lantern__core {
  fill: #c2705a;
  transition: fill 0.5s;
}

.lantern--lit .lantern__halo {
  opacity: 0.95;
  transform: scale(1.5);
}

.lantern--lit .lantern__paper {
  fill: #ea5636;
}

.lantern--lit .lantern__core {
  fill: #ffd88f;
}

@keyframes swing {
  from {
    transform: rotate(-4deg);
  }
  to {
    transform: rotate(4deg);
  }
}
</style>
