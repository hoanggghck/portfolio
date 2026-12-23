<script setup lang="ts">
import type { Blueprint } from '~/types/content'
import { WIDTH, layOut } from '~/blueprint/layout'

const props = defineProps<{ blueprint: Blueprint; title: string }>()
/** Number of the step whose boxes are lit */
const step = defineModel<number>('step', { required: true })

const drawing = computed(() => layOut(props.blueprint))
const steps = computed(() => props.blueprint.walk.steps)
const lit = computed(() => new Set(steps.value[step.value]?.at))

const isLit = (edge: { from: string; to: string }) => lit.value.has(edge.from) && lit.value.has(edge.to)
/** Lit lines last, so they lie on top of the others */
const edges = computed(() => [...drawing.value.edges].sort((a, b) => Number(isLit(a)) - Number(isLit(b))))

/** A tap on a box shows the next step it takes part in. The list of steps does the same for the keyboard. */
function show(id: string) {
  const count = steps.value.length
  for (let i = 1; i <= count; i++) {
    const next = (step.value + i) % count
    if (steps.value[next]!.at.includes(id)) {
      step.value = next
      return
    }
  }
}
</script>

<template>
  <svg class="diagram" :viewBox="`0 0 ${WIDTH} ${drawing.height}`" role="img" :aria-label="`Architecture of ${title}: ${blueprint.nodes.map((node) => node.title).join(', ')}`">
    <g v-for="group in drawing.groups" :key="group.label">
      <rect class="group" :x="group.x" :y="group.y" :width="group.width" :height="group.height" rx="3" />
      <text class="group__label" :x="group.labelX" :y="group.labelY">{{ group.label }}</text>
    </g>
    <g v-for="edge in edges" :key="edge.id" class="edge" :class="{ 'edge--lit': isLit(edge) }">
      <path class="edge__line" :d="edge.line" />
      <path v-if="isLit(edge)" class="edge__flow" :d="edge.line" />
      <path class="edge__head" :d="edge.head" />
    </g>
    <g
      v-for="{ node, outline, x, y, width, height } in drawing.nodes"
      :key="node.id"
      class="node"
      :class="[node.kind && `node--${node.kind}`, { 'node--lit': lit.has(node.id) }]"
      @click="show(node.id)"
    >
      <path class="node__box" :d="outline" />
      <!-- A shelf line marks the places where data is kept -->
      <path v-if="node.kind === 'store'" class="node__shelf" :d="`M${x + 1} ${y + 5}H${x + width - 1}M${x + 1} ${y + height - 5}H${x + width - 1}`" />
      <text class="node__title" :x="x + width / 2" :y="y + (node.note ? 20.5 : 27.5)">{{ node.title }}</text>
      <text v-if="node.note" class="node__note" :x="x + width / 2" :y="y + 35">{{ node.note }}</text>
    </g>
  </svg>
</template>

<style scoped>
.diagram {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  user-select: none;
}

.group {
  fill: rgb(18 50 58 / 0.05);
  stroke: var(--color-ink);
  stroke-width: 1;
  stroke-dasharray: 2 4;
  stroke-linecap: round;
  opacity: 0.75;
}

.group__label {
  font-size: 11px;
  font-weight: 600;
  fill: var(--color-ink);
  /* Paper behind the words, so the frame does not strike them through */
  stroke: #f0e4c8;
  stroke-width: 6px;
  stroke-linejoin: round;
  paint-order: stroke;
}

.edge__line,
.edge__flow {
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 1.2;
  opacity: 0.38;
}

.edge__head {
  fill: var(--color-ink);
  opacity: 0.5;
}

.edge--lit .edge__line {
  stroke: var(--color-cinnabar);
  stroke-width: 2.4;
  opacity: 1;
}

.edge--lit .edge__head {
  fill: var(--color-cinnabar);
  opacity: 1;
}

/* Drops of light that run along the line, in the direction of the arrow */
.edge--lit .edge__flow {
  stroke: #ffe2ae;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-dasharray: 0.1 15.9;
  opacity: 1;
  animation: flow 0.9s linear infinite;
}

@keyframes flow {
  from {
    stroke-dashoffset: 16;
  }
}

.node {
  cursor: pointer;
}

.node__box {
  fill: #fbf5e4;
  stroke: var(--color-ink);
  stroke-width: 1.7;
  stroke-linejoin: round;
  transition: fill 0.25s;
}

.node--outside .node__box {
  fill: #f0e4c8;
  stroke-dasharray: 5 3.5;
}

.node__shelf {
  stroke: var(--color-ink);
  stroke-width: 1;
}

.node__title,
.node__note {
  text-anchor: middle;
  fill: var(--color-ink);
  transition: fill 0.25s;
}

.node__title {
  font-size: 13.5px;
  font-weight: 600;
}

.node__note {
  font-size: 11px;
}

.node:hover .node__box {
  fill: #fff;
}

.node--lit .node__box,
.node--lit:hover .node__box {
  fill: var(--cover);
}

.node--lit .node__title,
.node--lit .node__note {
  fill: #fbf5e4;
}

.node--lit .node__shelf {
  stroke: #fbf5e4;
}
</style>
