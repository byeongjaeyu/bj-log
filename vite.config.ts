import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages에서 https://byeongjaeyu.github.io/bj-log/ 경로로 서비스되므로 base를 맞춘다.
  base: '/bj-log/',
  plugins: [react()],
})
