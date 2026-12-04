import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// 커스텀 도메인(blog.heesoo.online) 루트에서 서비스되므로 base는 기본값 '/'를 쓴다.
export default defineConfig({
  plugins: [react()],
})
