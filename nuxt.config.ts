import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },
  css: [
    '@fontsource-variable/piazzolla/index.css',
    '@fontsource/be-vietnam-pro/400.css',
    '@fontsource/be-vietnam-pro/600.css',
    '~/assets/css/main.css',
  ],
  components: [{ path: '~/components', pathPrefix: false }],
  vite: { plugins: [tailwindcss()] },
  typescript: { strict: true },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
