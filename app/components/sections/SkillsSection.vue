<script setup lang="ts">
import type { Project, Skill } from '~/types/content'

const props = defineProps<{ skills: Skill[]; projects: Project[] }>()
const emit = defineEmits<{ grab: []; drop: [] }>()

const furnace = useTemplateRef<HTMLElement>('furnace')
const active = ref<Skill | null>(null)
const dropCount = ref(0)

const { draggingId, isOverFurnace, onPointerDown, onClick } = useSkillDrag(
  () => furnace.value,
  (skill) => {
    active.value = skill
    dropCount.value++
    emit('drop')
  },
  () => emit('grab'),
)

const usedIn = computed(() => props.projects.filter((p) => active.value?.usedIn.includes(p.id)))
</script>

<template>
  <section id="skills" data-scene="skills" data-side="left" class="scene" aria-labelledby="skills-title">
    <div data-scene-content class="scene__content">
      <h2 id="skills-title" class="scene__title">Skills</h2>
      <ul class="mt-7 flex flex-wrap gap-2.5">
        <li v-for="skill in skills" :key="skill.id">
          <button
            type="button"
            class="pill"
            :class="{ 'pill--dragging': draggingId === skill.id, 'pill--active': active?.id === skill.id }"
            :style="{ '--pill': skill.color }"
            :aria-pressed="active?.id === skill.id"
            @pointerdown="onPointerDown($event, skill)"
            @click="onClick($event, skill)"
          >
            {{ skill.name }}
          </button>
        </li>
      </ul>
      <div class="mt-9 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
        <div ref="furnace" data-spot="furnace" class="shrink-0">
          <AlchemyFurnace :color="active?.color ?? null" :drop-count="dropCount" :ready="isOverFurnace" />
        </div>
        <div class="min-h-32" aria-live="polite">
          <template v-if="active">
            <h3 class="text-2xl font-bold">{{ active.name }}</h3>
            <p class="mt-1.5 leading-relaxed">{{ active.note }}</p>
            <p v-if="usedIn.length" class="mt-1.5 leading-relaxed">
              Used in
              <template v-for="(project, i) in usedIn" :key="project.id">
                <template v-if="i > 0">{{ i === usedIn.length - 1 ? ' and ' : ', ' }}</template>
                <a :href="`#project-${project.id}`" class="font-semibold underline decoration-cinnabar decoration-2 underline-offset-4">{{ project.title }}</a>
              </template>.
            </p>
          </template>
          <p v-else class="max-w-60 leading-relaxed">Drag a skill into the furnace, or tap it, to see where I use it.</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pill {
  min-height: 2.75rem;
  padding: 0.45rem 1.15rem 0.45rem 0.85rem;
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  border: 2px solid var(--color-ink);
  border-radius: 99px;
  background: var(--color-mist);
  font-weight: 600;
  cursor: grab;
  user-select: none;
  touch-action: manipulation;
}

.pill::before {
  content: '';
  width: 1.15rem;
  height: 1.15rem;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff 0 12%, transparent 30%), var(--pill);
}

.pill:hover {
  background: #fff;
}

.pill--active {
  background: var(--color-ink);
  color: var(--color-mist);
}

.pill--active:hover {
  background: var(--color-ink);
}

.pill--dragging {
  position: relative;
  z-index: 30;
  cursor: grabbing;
}
</style>
