import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  build: {
    rolldownOptions: {
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        articles: fileURLToPath(new URL('./articles.html', import.meta.url)),
        gallery: fileURLToPath(new URL('./imagegallery.html', import.meta.url)),
        about: fileURLToPath(new URL('./about.html', import.meta.url)),
        buildtracker: fileURLToPath(new URL('./buildtracker.html', import.meta.url)),
      },
    },
  },
})