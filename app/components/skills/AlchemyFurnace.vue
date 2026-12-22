<script setup lang="ts">
defineProps<{
  /** Colour of the last pill, used for the fire and the smoke */
  color: string | null
  /** Changes on every drop, which restarts the flare */
  dropCount: number
  ready: boolean
}>()
</script>

<template>
  <span class="furnace" :class="{ 'furnace--ready': ready }" :style="{ '--fire': color ?? '#ffb45e' }">
    <svg viewBox="0 0 200 220" aria-hidden="true">
      <g :key="dropCount" :class="{ flare: dropCount > 0 }">
        <circle v-for="i in 5" :key="i" class="smoke" :cx="70 + i * 11" cy="52" :r="9 + (i % 3) * 4" :style="{ animationDelay: `${i * 0.09}s` }" />
        <g class="lid">
          <path d="M58 66Q62 40 100 38T142 66Z" fill="#5d9a8b" stroke="#12323a" stroke-width="3" />
          <path d="M92 38Q90 22 100 20T108 38Z" fill="#c98a35" stroke="#12323a" stroke-width="3" />
          <rect x="50" y="62" width="100" height="11" rx="4" fill="#3f7d70" stroke="#12323a" stroke-width="3" />
        </g>
      </g>
      <path d="M36 86Q14 82 16 104T42 118M164 86Q186 82 184 104T158 118" fill="none" stroke="#12323a" stroke-width="12" />
      <path d="M36 86Q14 82 16 104T42 118M164 86Q186 82 184 104T158 118" fill="none" stroke="#c98a35" stroke-width="6" />
      <path d="M62 166L50 212H68L80 172ZM138 166L150 212H132L120 172Z" fill="#3f7d70" stroke="#12323a" stroke-width="3" stroke-linejoin="round" />
      <path d="M44 74H156Q170 130 148 160Q128 182 100 182T52 160Q30 130 44 74Z" fill="#5d9a8b" stroke="#12323a" stroke-width="3" />
      <path d="M42 94H158" stroke="#c98a35" stroke-width="6" />
      <circle class="mouth" cx="100" cy="132" r="27" stroke="#12323a" stroke-width="3" />
      <g class="flames">
        <path d="M100 154Q80 150 84 132Q90 138 92 128Q94 114 104 108Q102 122 110 126Q118 132 116 142Q112 154 100 154Z" fill="var(--fire)" />
        <path d="M100 152Q90 148 93 138Q98 140 100 128Q110 138 107 146Q105 152 100 152Z" fill="#fff2c9" />
      </g>
      <path d="M58 112Q54 132 62 150M142 112Q146 132 138 150" fill="none" stroke="#9cc8b8" stroke-width="4" stroke-linecap="round" />
    </svg>
  </span>
</template>

<style scoped>
.furnace {
  display: block;
  width: 11rem;
  transition: scale 0.25s;
}

.furnace svg {
  display: block;
  width: 100%;
  overflow: visible;
}

.furnace--ready {
  scale: 1.07;
}

.mouth {
  fill: #6a2a22;
}

.flames {
  transform-origin: 100px 154px;
  animation: flicker 0.9s ease-in-out infinite alternate;
}

.smoke {
  fill: var(--fire);
  opacity: 0;
}

.flare .smoke {
  animation: rise 1.5s ease-out both;
}

.flare .lid {
  transform-origin: 60px 70px;
  animation: pop 0.6s cubic-bezier(0.3, 1.6, 0.5, 1);
}

@keyframes flicker {
  from {
    transform: scale(0.94, 0.88) skewX(-3deg);
  }
  to {
    transform: scale(1.03, 1.1) skewX(4deg);
  }
}

@keyframes rise {
  0% {
    opacity: 0;
    transform: translateY(16px);
  }
  25% {
    opacity: 0.8;
  }
  100% {
    opacity: 0;
    transform: translateY(-84px);
  }
}

@keyframes pop {
  30% {
    transform: translateY(-15px) rotate(-9deg);
  }
}
</style>
