<script setup lang="ts">
import { collectRig, type Rig } from '~/disciple/rig'

defineProps<{ line: string; bubbleSide: 'left' | 'right' }>()
const emit = defineEmits<{ poke: [] }>()

const root = useTemplateRef<HTMLElement>('root')
const svg = useTemplateRef<SVGSVGElement>('svg')

defineExpose({
  root,
  rig: (): Rig | null => (svg.value ? collectRig(svg.value) : null),
})
</script>

<template>
  <div ref="root" class="disciple">
    <Transition name="bubble">
      <p v-if="line" class="bubble" :class="`bubble--${bubbleSide}`" role="status">{{ line }}</p>
    </Transition>
    <button type="button" class="disciple__button" aria-label="Poke the little disciple" @click="emit('poke')">
      <svg ref="svg" viewBox="0 0 140 170" aria-hidden="true">
        <defs>
          <radialGradient id="aura-glow">
            <stop offset="0" stop-color="#fff6d6" stop-opacity=".95" />
            <stop offset=".6" stop-color="#ffe9a8" stop-opacity=".4" />
            <stop offset="1" stop-color="#ffe9a8" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="sword-trail" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#d9f6ff" stop-opacity=".95" />
            <stop offset="1" stop-color="#d9f6ff" stop-opacity="0" />
          </linearGradient>
        </defs>

        <ellipse data-part="shadow" rx="27" ry="6.5" fill="#12323a" />
        <path data-part="trail" d="M-34 0Q-20 90 -10 190L10 190Q20 90 34 0Z" fill="url(#sword-trail)" />
        <circle data-part="aura" r="68" fill="url(#aura-glow)" />

        <g data-part="body" stroke-linecap="round" stroke-linejoin="round">
          <g data-part="sword">
            <path d="M6 160L22 154H112V166H22Z" fill="#dff3f5" stroke="#1e2a33" stroke-width="2.5" />
            <path d="M16 160H110" stroke="#7fb4c4" stroke-width="2" />
            <path d="M112 149V171" stroke="#c98a35" stroke-width="6" />
            <path d="M115 160H132" stroke="#b93226" stroke-width="7" />
          </g>

          <g fill="none" stroke="#c63d2f" stroke-width="4.5">
            <path data-part="ribbonL" />
            <path data-part="ribbonR" />
          </g>

          <g data-part="legs" fill="none">
            <path data-part="legLOutline" stroke="#1e2a33" stroke-width="16" />
            <path data-part="legROutline" stroke="#1e2a33" stroke-width="16" />
            <path data-part="legL" stroke="#e9efe6" stroke-width="11" />
            <path data-part="legR" stroke="#e9efe6" stroke-width="11" />
            <g data-part="shoeL"><path d="M-8 3Q-9 -5 0 -5T8 3Q0 6 -8 3Z" fill="#1e2a33" stroke="#1e2a33" stroke-width="2" /></g>
            <g data-part="shoeR"><path d="M-8 3Q-9 -5 0 -5T8 3Q0 6 -8 3Z" fill="#1e2a33" stroke="#1e2a33" stroke-width="2" /></g>
          </g>

          <g data-part="torso">
            <!-- Rolled scroll, sticking out behind the shoulders -->
            <g data-part="frontBody">
              <path d="M58 100L26 74" stroke="#1e2a33" stroke-width="17" stroke-linecap="butt" />
              <path d="M58 100L28 75.6" stroke="#f3e3c2" stroke-width="12" stroke-linecap="butt" />
              <path d="M37 83L33 79.7" stroke="#c63d2f" stroke-width="12" stroke-linecap="butt" />
            </g>
            <g data-part="lotus">
              <path d="M38 140Q42 122 70 122T102 140Q104 151 88 151H52Q36 151 38 140Z" fill="#e9efe6" stroke="#1e2a33" stroke-width="2.5" />
              <path d="M52 146Q70 134 90 146" fill="none" stroke="#1e2a33" stroke-width="2.2" />
            </g>
            <path d="M54 88Q70 82 86 88Q91 110 97 133Q70 142 43 133Q49 110 54 88Z" fill="#5fb0c4" stroke="#1e2a33" stroke-width="2.5" />
            <path d="M44 129Q70 138 96 129" fill="none" stroke="#e9f4f2" stroke-width="3" />
            <g data-part="collar" fill="none">
              <path d="M56 86L73 108M84 86L64 110" stroke="#1e2a33" stroke-width="7.5" />
              <path d="M56 86L73 108" stroke="#f7faf4" stroke-width="3.6" />
              <path d="M84 86L64 110" stroke="#f7faf4" stroke-width="3.6" />
            </g>
            <g data-part="arms" fill="none">
              <path data-part="armLOutline" stroke="#1e2a33" stroke-width="18" />
              <path data-part="armROutline" stroke="#1e2a33" stroke-width="18" />
              <path data-part="armL" stroke="#74c0d1" stroke-width="13" />
              <path data-part="armR" stroke="#74c0d1" stroke-width="13" />
              <g data-part="handL"><circle r="5.5" fill="#fbd9be" stroke="#1e2a33" stroke-width="2.2" /></g>
              <g data-part="handR"><circle r="5.5" fill="#fbd9be" stroke="#1e2a33" stroke-width="2.2" /></g>
            </g>
            <path d="M49 110Q70 117 91 110L92.5 117Q70 125 47.5 117Z" fill="#c63d2f" stroke="#1e2a33" stroke-width="2" />
            <g data-part="sashTail"><path d="M59 116L54 134L61 133L65 117Z" fill="#c63d2f" stroke="#1e2a33" stroke-width="1.8" /></g>
            <g data-part="gourd">
              <path d="M88 113V119" stroke="#1e2a33" stroke-width="2" />
              <path d="M88 118C92 118 92 123 90.5 125C96 127 95 137 88 137S80 127 85.5 125C84 123 84 118 88 118Z" fill="#d99a3f" stroke="#1e2a33" stroke-width="2" />
            </g>
            <g data-part="backBody">
              <path d="M50 118L92 90" stroke="#1e2a33" stroke-width="17" />
              <path d="M50 118L92 90" stroke="#f3e3c2" stroke-width="12" />
              <path d="M68 106L74 102" stroke="#b93226" stroke-width="12" stroke-linecap="butt" />
              <path d="M52 92L88 122" stroke="#7a4a2a" stroke-width="2.5" />
            </g>
          </g>

          <g data-part="head">
            <g data-part="buns">
              <circle cx="42" cy="34" r="12" fill="#26323c" stroke="#1e2a33" stroke-width="2.5" />
              <circle cx="98" cy="34" r="12" fill="#26323c" stroke="#1e2a33" stroke-width="2.5" />
              <path d="M37 27Q42 24 47 28M93 28Q98 24 103 27" fill="none" stroke="#55697a" stroke-width="2.5" />
              <path d="M44 45L54 40M96 45L86 40" stroke="#c63d2f" stroke-width="6" />
            </g>
            <ellipse cx="70" cy="59" rx="35" ry="32" fill="#26323c" stroke="#1e2a33" stroke-width="2.5" />
            <g data-part="front">
              <g data-part="face">
                <path d="M43 64Q43 46 70 45T97 64Q97 87 70 88T43 64Z" fill="#fbd9be" stroke="#1e2a33" stroke-width="2.2" />
                <path d="M42 66Q41 42 70 41T98 66Q95 54 86 51Q88 57 85 59Q80 51 73 50Q75 56 71 58Q66 50 58 51Q59 57 54 60Q46 57 42 66Z" fill="#26323c" />
                <circle cx="70" cy="63" r="2.2" fill="#c63d2f" />
                <g data-part="eyesOpen">
                  <ellipse cx="58" cy="71" rx="4" ry="5.4" fill="#1e2a33" />
                  <ellipse cx="82" cy="71" rx="4" ry="5.4" fill="#1e2a33" />
                  <circle cx="59.5" cy="69" r="1.6" fill="#fff" />
                  <circle cx="83.5" cy="69" r="1.6" fill="#fff" />
                </g>
                <path data-part="eyesClosed" d="M53.5 71Q58 75 62.5 71M77.5 71Q82 75 86.5 71" fill="none" stroke="#1e2a33" stroke-width="2.4" />
                <ellipse cx="50.5" cy="78" rx="4.6" ry="2.9" fill="#f29a8b" opacity=".75" />
                <ellipse cx="89.5" cy="78" rx="4.6" ry="2.9" fill="#f29a8b" opacity=".75" />
                <path d="M66 79Q70 83.5 74 79" fill="none" stroke="#8a3a2e" stroke-width="2.3" />
              </g>
            </g>
            <g data-part="back">
              <path d="M70 29V84M52 36Q47 58 54 80M88 36Q93 58 86 80" fill="none" stroke="#55697a" stroke-width="2" opacity=".7" />
              <path d="M48 84Q70 96 92 84" fill="none" stroke="#fbd9be" stroke-width="4" />
            </g>
          </g>
        </g>
      </svg>
    </button>
  </div>
</template>

<style scoped>
.disciple {
  position: fixed;
  inset: 0 auto auto 0;
  z-index: 20;
  width: 140px;
  height: 170px;
  /* Placed by useStage: the point between his feet sits on the trail */
  transform-origin: 70px 158px;
  will-change: transform;
  visibility: hidden;
  pointer-events: none;
}

.disciple__button {
  position: absolute;
  inset: 14px 26px 6px;
  cursor: pointer;
  pointer-events: auto;
}

.disciple__button svg {
  position: absolute;
  left: -26px;
  top: -14px;
  width: 140px;
  height: 170px;
  overflow: visible;
  pointer-events: none;
}

.bubble {
  position: absolute;
  bottom: calc(100% - 22px);
  width: max-content;
  max-width: 13.5rem;
  padding: 0.7rem 1rem;
  border: 2.5px solid #1e2a33;
  border-radius: 1.1rem;
  background: #fffdf6;
  color: #12323a;
  font-weight: 600;
  line-height: 1.35;
  /* Keep the text readable when the disciple is drawn small */
  scale: var(--bubble-scale, 1);
}

.bubble--left {
  right: 50%;
  border-bottom-right-radius: 0;
  transform-origin: bottom right;
}

.bubble--right {
  left: 50%;
  border-bottom-left-radius: 0;
  transform-origin: bottom left;
}

.bubble-enter-active {
  transition: opacity 0.18s, transform 0.28s cubic-bezier(0.3, 1.6, 0.6, 1);
}

.bubble-leave-active {
  transition: opacity 0.2s;
}

.bubble-enter-from {
  opacity: 0;
  transform: scale(0.6);
}

.bubble-leave-to {
  opacity: 0;
}
</style>
