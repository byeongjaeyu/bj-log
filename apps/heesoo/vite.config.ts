import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { parse } from 'yaml'

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/

// posts/*.md 를 빌드할 때 { data, body } 모듈로 바꾼다.
// frontmatter(YAML)를 여기서 읽어 두므로 브라우저에는 YAML 파서가 실리지 않는다.
function markdownPosts(): Plugin {
  return {
    name: 'markdown-posts',
    enforce: 'pre',
    transform(raw, id) {
      if (!/\/posts\/[^/]+\.md$/.test(id)) return
      const match = FRONTMATTER.exec(raw)
      const data: unknown = (match && parse(match[1])) || {}
      const body = match ? match[2] : raw
      return { code: `export default ${JSON.stringify({ data, body })}`, map: null }
    },
  }
}

// https://vite.dev/config/
// blog.heesoo.online/heesoo/ 아래에서 서비스된다.
export default defineConfig({
  base: '/heesoo/',
  plugins: [markdownPosts(), react()],
})
