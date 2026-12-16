import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'wxt'

export default defineConfig({
  manifestVersion: 3,
  targetBrowsers: ['chrome', 'edge'],
  manifest: {
    permissions: ['storage'],
    name: 'Bilingual Subtitle Overlay',
    description: 'Preview two local subtitle tracks on the supported video test page.',
    web_accessible_resources: [{
      resources: ['subtitle-catalog/*.ttml'],
      matches: ['http://localhost/*', 'http://127.0.0.1/*'],
    }],
  },
  vite: () => ({ plugins: [vue()], define: { 'import.meta.env.NETFLIX_EXPERIMENT': 'false' } }),
})
