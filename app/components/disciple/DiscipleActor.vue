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

        <ellipse data-part="shadow" rx="25" ry="6" fill="#12323a" />
        <path data-part="trail" d="M-34 0Q-20 90 -10 190L10 190Q20 90 34 0Z" fill="url(#sword-trail)" />
        <circle data-part="aura" r="70" fill="url(#aura-glow)" />

        <g data-part="body" stroke="#22343f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <!-- The wooden sword from his back, lit up when he rides it -->
          <g data-part="sword">
            <path d="M4 160L20 154H112V166H20Z" fill="none" stroke="#d9f6ff" stroke-width="9" opacity=".6" />
            <path d="M4 160L20 155H108V165H20Z" fill="#cf9f62" />
            <path d="M16 160H106" stroke="#8a5a30" stroke-width="1.6" />
            <path d="M108 151H113V169H108Z" fill="#8a5a30" />
            <path d="M113 157H132V163H113Z" fill="#6d4526" />
            <path d="M132 160Q140 158 145 164" fill="none" stroke="#c8402f" stroke-width="3.4" />
          </g>

          <g fill="none" stroke="#c8402f" stroke-width="4">
            <path data-part="ribbonL" />
            <path data-part="ribbonR" />
          </g>

          <!-- Linen trousers and straw sandals -->
          <g data-part="legs">
            <path data-part="legL" fill="#f1e8d3" />
            <path data-part="legR" fill="#f1e8d3" />
            <g data-part="shoeL">
              <path d="M-5 -6Q0 -4 5 -6M-5 -9.5Q0 -7.5 5 -9.5" fill="none" stroke="#a8946c" stroke-width="1.5" />
              <path d="M-7 4Q-7.5 -4.5 0 -4.5T7 4Q0 6.5 -7 4Z" fill="#dcab5c" />
              <path d="M-4.5 -1.5L4 2.6M4.5 -1.5L-4 2.6" stroke="#94642c" stroke-width="1.5" />
            </g>
            <g data-part="shoeR">
              <path d="M-5 -6Q0 -4 5 -6M-5 -9.5Q0 -7.5 5 -9.5" fill="none" stroke="#a8946c" stroke-width="1.5" />
              <path d="M-7 4Q-7.5 -4.5 0 -4.5T7 4Q0 6.5 -7 4Z" fill="#dcab5c" />
              <path d="M-4.5 -1.5L4 2.6M4.5 -1.5L-4 2.6" stroke="#94642c" stroke-width="1.5" />
            </g>
          </g>

          <g data-part="torso">
            <!-- Bamboo book box seen from the front: only what sticks out behind him -->
            <g data-part="frontBody">
              <g data-part="hiltFront">
                <path d="M88 84L102 62L107 65L93 88Z" fill="#6d4526" />
                <path d="M88 74L104 84L101 88.5L85 78.5Z" fill="#8a5a30" />
              </g>
              <path d="M44 84L31 60L39 56L53 80Z" fill="#f8ecd0" />
              <path d="M35.5 68.3L43.5 64" stroke="#c8402f" stroke-width="3.5" stroke-linecap="butt" />
              <path d="M42 78Q42 74 46 74H94Q98 74 98 78V112Q98 116 94 116H46Q42 116 42 112Z" fill="#cda75f" />
              <path d="M42 82H98M47 82V114M93 82V114" stroke="#8d6a32" stroke-width="1.6" />
            </g>

            <g data-part="lotus">
              <path d="M33 143Q38 126 70 126T107 143Q107 152 92 152H48Q33 152 33 143Z" fill="#f1e8d3" />
              <path d="M50 148Q70 134 90 148" fill="none" />
              <path d="M54 107Q51 120 43 131Q70 143 97 131Q89 120 86 107Z" fill="#4a9fb8" />
              <path d="M45 129.5Q70 140 95 129.5" fill="none" stroke="#dff0ee" stroke-width="2.4" />
            </g>
            <g data-part="robe">
              <path data-part="skirt" fill="#4a9fb8" />
              <path data-part="skirtShade" fill="#35809c" stroke="none" />
              <path data-part="skirtHem" fill="none" stroke="#dff0ee" stroke-width="2.4" />
            </g>

            <path d="M57 82Q70 77 83 82Q87 94 87 109Q70 114 53 109Q53 94 57 82Z" fill="#4a9fb8" />
            <!-- Left lapel over right, and the straps of the box -->
            <g data-part="chest" fill="none">
              <path d="M63 79L70 88L77 79Z" fill="#f7cfa9" stroke="none" />
              <path d="M62 80L72 93" stroke-width="7" />
              <path d="M62 80L72 93" stroke="#fbf7ea" stroke-width="3.4" />
              <path d="M78 80Q74 92 58 105" stroke-width="7" />
              <path d="M78 80Q74 92 58 105" stroke="#fbf7ea" stroke-width="3.4" />
              <path d="M57.5 83Q55.5 94 56 106M82.5 83Q84.5 94 84 106" stroke="#7a5230" stroke-width="3" />
            </g>
            <path d="M52.5 104Q70 109.5 87.5 104L88 110.5Q70 116 52 110.5Z" fill="#2c4a63" />
            <g data-part="sashTail"><path d="M58 110L52 127L58 128.5L61 119L63 128L68.5 126L64 110Z" fill="#2c4a63" stroke-width="1.6" /></g>

            <!-- Tools, drawn from the point where his hand holds them -->
            <g data-part="broom">
              <path d="M0 -8V68" stroke="#22343f" stroke-width="6" />
              <path d="M0 -8V68" stroke="#b98a45" stroke-width="3" />
              <path d="M-4 64H4L13 90Q0 95 -13 90Z" fill="#dcab5c" />
              <path d="M-3 72L-6 90M0 72V91M3 72L6 90" stroke="#94642c" stroke-width="1.5" />
              <path d="M-5.500 69H5.500" stroke="#c8402f" stroke-width="4" />
            </g>
            <g data-part="blade">
              <path d="M8 -4H52L62 0L52 4H8Z" fill="#cf9f62" />
              <path d="M12 0H52" stroke="#8a5a30" stroke-width="1.5" />
              <path d="M6 -9H10V9H6Z" fill="#8a5a30" />
              <path d="M-7 -3H6V3H-7Z" fill="#6d4526" />
              <path data-part="slash" d="M20 -46Q58 -34 60 6Q48 -20 20 -46Z" fill="#fffdf6" stroke="none" />
            </g>
            <g data-part="fan">
              <path d="M0 6V-14" stroke="#22343f" stroke-width="6" />
              <path d="M0 6V-14" stroke="#b98a45" stroke-width="3" />
              <path d="M0 -10C-20 -14 -22 -38 0 -46C22 -38 20 -14 0 -10Z" fill="#8fbf7a" />
              <path d="M0 -12V-42M0 -14L-11 -33M0 -14L11 -33" fill="none" stroke="#4d7f4a" stroke-width="1.6" />
            </g>
            <g data-part="taper">
              <path d="M0 6V-24" stroke="#22343f" stroke-width="5.500" />
              <path d="M0 6V-24" stroke="#cf9f62" stroke-width="2.600" />
              <circle cy="-31" r="15" fill="#ffc46b" stroke="none" opacity=".35" />
              <path data-part="flame" d="M0 -22C-7 -25 -6 -33 0 -41C6 -33 7 -25 0 -22Z" fill="#ff9d3c" stroke="#c8402f" stroke-width="1.6" />
            </g>
            <g data-part="letter">
              <path d="M-17 -20H17V4H-17Z" fill="#fffdf6" />
              <path d="M-17 -20L0 -6L17 -20" fill="none" />
              <circle cy="-6" r="3.6" fill="#c8402f" stroke-width="1.4" />
            </g>

            <path data-part="armL" fill="#5fb3c8" />
            <g data-part="handL">
              <circle cy="4" r="4.7" fill="#f7cfa9" />
              <path d="M-8.5 -3Q0 0 8.5 -3L8.7 1Q0 4.2 -8.7 1Z" fill="#fbf7ea" stroke-width="1.6" />
            </g>
            <path data-part="armR" fill="#5fb3c8" />
            <g data-part="handR">
              <circle cy="4" r="4.7" fill="#f7cfa9" />
              <path d="M-8.5 -3Q0 0 8.5 -3L8.7 1Q0 4.2 -8.7 1Z" fill="#fbf7ea" stroke-width="1.6" />
            </g>

            <g data-part="book">
              <path d="M-22 -9Q-10 -14 0 -8Q10 -14 22 -9V9Q10 4 0 10Q-10 4 -22 9Z" fill="#2c4a63" />
              <path d="M-19 -10Q-9 -14 0 -8Q9 -14 19 -10V5Q9 2 0 8Q-9 2 -19 5Z" fill="#fbf7ea" stroke-width="1.6" />
              <path d="M0 -8V8M-14 -6Q-9 -8 -4 -5M-14 -1Q-9 -3 -4 0M14 -6Q9 -8 4 -5M14 -1Q9 -3 4 0" fill="none" stroke="#8d9aa2" stroke-width="1.4" />
              <path data-part="page" d="M0 -8Q10 -14 19 -10V5Q9 2 0 8Z" fill="#fffdf6" stroke-width="1.4" />
            </g>

            <!-- Sword-nurturing gourd -->
            <g data-part="gourd">
              <path d="M80 109V114" />
              <path d="M80 113C84.5 113 85 118.5 83 121C89.5 123.5 88.5 134 80 134S70.5 123.5 77 121C75 118.5 75.5 113 80 113Z" fill="#c8402f" />
              <path d="M76.5 121H83.5" stroke="#f0c25e" stroke-width="2.2" />
              <path d="M76 126.5Q75.5 129 77 130.5" fill="none" stroke="#f3a08c" stroke-width="1.7" />
            </g>
          </g>

          <g data-part="head">
            <g data-part="topknot">
              <path d="M62 25C54 17 57 4 68 3.500L75 1L76 5C85 8 85 18 78 25Z" fill="#2f3b48" />
              <path d="M63 11Q66 7.5 71 8" fill="none" stroke="#61778a" stroke-width="1.8" />
              <path d="M54 21.5L87 14.5" stroke-width="5" />
              <path d="M54 21.5L87 14.5" stroke="#d3efdc" stroke-width="2.4" />
              <circle cx="88.5" cy="14.2" r="3" fill="#d3efdc" stroke-width="1.6" />
              <path d="M61 24Q70 27.5 79 24" fill="none" stroke="#c8402f" stroke-width="4" />
            </g>
            <path d="M43 50C41 32 53 22.5 70 22.5S99 32 97 50L100 56L96 58L97 64L91 66H49L43 64L44 58L40 56Z" fill="#2f3b48" />
            <g data-part="front">
              <path data-part="ears" d="M49 56Q41 53 42.5 60T50 67ZM91 56Q99 53 97.5 60T90 67Z" fill="#f7cfa9" stroke-width="1.8" />
              <g data-part="face">
                <path d="M48 50C47 66 56 78 70 78S93 66 92 50C91 40 84 36 70 36S49 40 48 50Z" fill="#f7cfa9" stroke-width="1.8" />
                <!-- Fringe, parted on one side, with loose locks at the temples -->
                <path d="M47.5 60C44 48 47 34 70 32C93 34 96 48 92.5 60C90.5 57 89.5 53 89 49.500C86 48.5 83.5 46.5 82 44L81 48.500C77.5 46 75.5 42.5 75 39C71 46 64 50 55.5 50.500C58 48.5 59.5 46.5 60 44C55.5 46.5 52.5 49 51 52C50.5 55 49.5 58 47.5 60Z" fill="#2f3b48" stroke="none" />
                <path d="M55 52.5Q59.5 50 64 52M76 52Q80.5 50 85 52.5" fill="none" stroke="#2f3b48" stroke-width="2.6" />
                <g data-part="eyesOpen" stroke="none">
                  <ellipse cx="60" cy="60.5" rx="3.7" ry="4.7" fill="#22343f" />
                  <ellipse cx="80" cy="60.5" rx="3.7" ry="4.7" fill="#22343f" />
                  <circle cx="61.4" cy="58.7" r="1.5" fill="#fff" />
                  <circle cx="81.4" cy="58.7" r="1.5" fill="#fff" />
                </g>
                <path data-part="eyesClosed" d="M56 60.5Q60 63.5 64 60.5M76 60.5Q80 63.5 84 60.5" fill="none" />
                <g fill="#ea7f62" stroke="none" opacity=".5">
                  <ellipse cx="54.5" cy="66.5" rx="3.8" ry="2.3" />
                  <ellipse cx="85.5" cy="66.5" rx="3.8" ry="2.3" />
                </g>
                <path data-part="smile" d="M66 69Q70.5 73 75 68.5" fill="none" stroke="#8a3a2e" />
                <path data-part="laugh" d="M64.5 67.5Q70 69 75.5 67.5Q75 74.5 70 74.5T64.5 67.5Z" fill="#a8392c" stroke="#8a3a2e" stroke-width="1.6" />
              </g>
            </g>
            <g data-part="back">
              <path d="M59 62H81V82H59Z" fill="#f7cfa9" />
              <path d="M46 62L50 72L56 69L61 76L67 70L73 76L79 69L85 73L90 69L94 62Z" fill="#2f3b48" />
              <path d="M46 60H94V65H46Z" fill="#2f3b48" stroke="none" />
              <path d="M66 29Q53 38 51 58M70 29V64M74 29Q87 38 89 58" fill="none" stroke="#61778a" stroke-width="1.7" opacity=".7" />
            </g>
            <path d="M50 37Q55 30 63 28" fill="none" stroke="#61778a" stroke-width="2" />
          </g>

          <!-- The whole book box, seen from behind -->
          <g data-part="backBody">
            <g data-part="hiltBack">
              <path d="M52 84L38 60L33 63L47 88Z" fill="#6d4526" />
              <path d="M53 72L37 82L40 86.5L56 76.5Z" fill="#8a5a30" />
            </g>
            <path d="M84 82L97 56L105 60L93 84Z" fill="#f8ecd0" />
            <path d="M93 64L101 68" stroke="#c8402f" stroke-width="3.5" stroke-linecap="butt" />
            <path d="M74 82L78 62L87 64L84 84Z" fill="#f8ecd0" />
            <path d="M49 82H91L89 121Q89 123 87 123H53Q51 123 51 121Z" fill="#cda75f" />
            <path d="M59 85V122M66.5 85V122M74 85V122M81.5 85V122" stroke="#a8803f" stroke-width="1.5" />
            <path d="M50.5 98H89.5M51 111H89" stroke="#8d6a32" stroke-width="2.6" />
            <path d="M46 77H94V84H46Z" fill="#b98a45" />
          </g>
        </g>

        <g data-part="alert" stroke="#22343f" stroke-width="2" stroke-linejoin="round">
          <path d="M66 -34H76L73.500 -12H68.500Z" fill="#c8402f" />
          <circle cx="71" cy="-5" r="3.600" fill="#c8402f" />
        </g>
        <g data-part="sweat" fill="#9fdcf0" stroke="#22343f" stroke-width="1.6" stroke-linejoin="round">
          <path d="M104 30C109 36 109 42 104 42S99 36 104 30Z" />
          <path d="M34 36C38 41 38 46 34 46S30 41 34 36Z" />
        </g>

        <g data-part="swordletA" stroke-linejoin="round">
          <path d="M0 -17L3 -11V7H-3V-11Z" fill="#fffdf6" stroke="#35809c" stroke-width="1.8" />
          <path d="M-5.5 7H5.500M0 8V14" stroke="#2c4a63" stroke-width="2.8" />
        </g>
        <g data-part="swordletB" stroke-linejoin="round">
          <path d="M0 -17L3 -11V7H-3V-11Z" fill="#fffdf6" stroke="#c8402f" stroke-width="1.8" />
          <path d="M-5.5 7H5.500M0 8V14" stroke="#2c4a63" stroke-width="2.8" />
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
  /* Placed by useStage: this is the point between his feet */
  transform-origin: 70px 158px;
  will-change: transform;
  visibility: hidden;
  pointer-events: none;
}

.disciple__button {
  position: absolute;
  inset: 6px 26px;
  cursor: pointer;
  pointer-events: auto;
}

.disciple__button svg {
  position: absolute;
  left: -26px;
  top: -6px;
  width: 140px;
  height: 170px;
  overflow: visible;
  pointer-events: none;
}

.bubble {
  position: absolute;
  bottom: calc(100% - 8px);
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
