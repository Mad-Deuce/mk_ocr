import { resolve } from 'path'
import { defineConfig } from 'electron-vite'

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
          recognizeInfo: resolve(__dirname, 'src/renderers/recognizeInfo/index.html')
        }
      }
    }
  }
})
