import { defineConfig } from 'electron-vite'
import { resolve } from 'path'

export default defineConfig({
  main: {},
  preload: {},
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
