// 각 앱의 빌드 결과와 landing/ 을 하나의 dist/ 로 합친다.
//   dist/index.html, dist/404.html  ← landing/
//   dist/heesoo/                    ← apps/heesoo/dist
//   dist/bj/                        ← apps/bj/dist
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const out = join(root, 'dist')

rmSync(out, { recursive: true, force: true })
cpSync(join(root, 'landing'), out, { recursive: true })

for (const app of readdirSync(join(root, 'apps'))) {
  const appDist = join(root, 'apps', app, 'dist')
  if (!existsSync(appDist)) continue
  cpSync(appDist, join(out, app), { recursive: true })
  console.log(`dist/${app}/ ← apps/${app}/dist`)
}
