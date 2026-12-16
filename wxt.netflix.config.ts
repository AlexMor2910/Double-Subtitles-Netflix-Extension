import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'wxt'

export default defineConfig({
  manifestVersion: 3,
  targetBrowsers: ['edge'],
  outDir: '.output/netflix',
  publicDir: 'experimental-public',
  manifest: {
    permissions: ['storage'],
    name: 'Bilingual Subtitle Overlay - Netflix Experiment',
    description: 'Unofficial experimental overlay for authorized subtitle testing.',
  },
  hooks: {
    'build:manifestGenerated'(_, manifest) {
      const scripts = manifest.content_scripts ?? []
      if (scripts.length !== 1 || !scripts[0]?.js?.includes('content-scripts/overlay.js')) throw new Error('Unexpected overlay entrypoint')
      scripts[0].matches = ['https://www.netflix.com/watch/*']
    },
  },
  vite: () => ({ plugins: [vue()], define: { 'import.meta.env.NETFLIX_EXPERIMENT': 'true' } }),
})
