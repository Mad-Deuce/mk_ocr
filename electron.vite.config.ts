import { defineConfig } from 'electron-vite'
import { resolve } from 'path'

export default defineConfig({
  main: {},
  preload: {
    root: resolve(__dirname, 'src/preloads'),
    build: {
      // Sandboxed preloads can't require() relative chunks, so bundle each entry standalone.
      isolatedEntries: true,
      rollupOptions: {
        input: {
          'scan.preload': resolve(__dirname, 'src/preloads/scan.preload.ts'),
          'recognize_info.preload': resolve(__dirname, 'src/preloads/recognize_info.preload.ts'),
          'part_control.preload': resolve(__dirname, 'src/preloads/part_control.preload.ts'),
          'step_edit.preload': resolve(__dirname, 'src/preloads/step_edit.preload.ts')
        }
      }
    }
  },
  renderer: {
    root: resolve(__dirname, 'src/renderers'),
    build: {
      rollupOptions: {
        input: {
          scan: resolve(__dirname, 'src/renderers/scan/index.html'),
          recognizeInfo: resolve(__dirname, 'src/renderers/recognize_info/index.html'),
          partControl: resolve(__dirname, 'src/renderers/part_control/index.html'),
          stepEdit: resolve(__dirname, 'src/renderers/step_edit/index.html')
        }
      }
    }
  }
})
