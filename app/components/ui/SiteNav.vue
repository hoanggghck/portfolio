<script setup lang="ts">
defineProps<{ name: string }>()

const items = [
  { href: '#skills', label: 'Skills' },
  { href: '#work', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
]
</script>

<template>
  <header class="absolute inset-x-0 top-0 z-10 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 px-5 py-5 lg:px-[8vw] lg:py-7">
    <a href="#top" class="font-display text-2xl font-bold">{{ name }}</a>
    <nav aria-label="Sections">
      <ul class="flex gap-x-5 lg:gap-x-8">
        <li v-for="item in items" :key="item.href">
          <a :href="item.href" class="inline-block py-2 text-[0.94rem] font-semibold decoration-cinnabar decoration-2 underline-offset-6 hover:underline">{{ item.label }}</a>
        </li>
      </ul>
    </nav>
  </header>
</template>
