import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'wxt'

export default defineConfig({
  manifestVersion: 3,
  targetBrowsers: ['chrome', 'edge'],
  manifest: {
    name: 'Bilingual Subtitle Overlay',
    description: 'Preview two local subtitle tracks on the supported video test page.',
  },
  vite: () => ({ plugins: [vue()] }),
})
