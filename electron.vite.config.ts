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
          index: resolve(__dirname, 'src/renderers/index.html'),
          scan: resolve(__dirname, 'src/renderers/scan/index.html'),
          recognizeInfo: resolve(__dirname, 'src/renderers/recognizeInfo/index.html'),
          partControl: resolve(__dirname, 'src/renderers/partControl/index.html')
        }
      }
    }
  }
})
