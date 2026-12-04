import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// blog.heesoo.online/bj/ 아래에서 서비스된다.
export default defineConfig({
  base: '/bj/',
  plugins: [react()],
})
