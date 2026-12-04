# bj-log

https://blog.heesoo.online 에 올라가는 블로그 모노레포. pnpm workspaces + Turborepo.

| 경로 | 앱 |
| --- | --- |
| `/` | `landing/` — 두 블로그로 가는 정적 페이지 |
| `/heesoo/` | `apps/heesoo` — Vite + React + TypeScript |
| `/bj/` | `apps/bj` — Vite + React + TypeScript |

두 앱은 코드·스타일·라우터를 공유하지 않는다. 서로를 가리키는 링크도 두지 않는다.

## 글 쓰기

글은 각 앱의 `posts/*.md` 마크다운 파일이다. 파일 이름이 글 주소가 된다 (`apps/bj/posts/my-post.md` → `/bj/posts/my-post`).

```md
---
title: 제목
slug: my-post
date: 2026-12-04
description: 글 목록에 보이는 요약
---

본문 (마크다운)
```

- **Pages CMS:** https://app.pagescms.org 에서 이 저장소를 열어 글을 쓰고 저장하면 `main`에 커밋되고 자동 배포된다. 편집 화면 구성은 `.pages.yml`에 있다.
- **직접:** `posts/`에 `.md` 파일을 추가해 푸시한다.
- **이미지:** `apps/<앱>/public/media/`에 두고 본문에서 `/<앱>/media/파일이름`으로 쓴다.

## 명령

```bash
pnpm install
pnpm dev                    # 모든 앱 dev 서버
pnpm --filter bj dev        # 한 앱만
pnpm lint
pnpm build                  # 모든 앱 빌드 후 dist/ 하나로 합침 (scripts/assemble.mjs)
pnpm preview                # 합쳐진 dist/ 를 GitHub Pages처럼 서비스 (http://localhost:4173)
```

## 배포

`main`에 푸시하면 GitHub Actions(`.github/workflows/deploy.yml`)가 린트·빌드 후 `dist/`를 GitHub Pages에 올린다.

GitHub Pages는 없는 주소에 루트 `404.html` 하나만 내려준다. `landing/404.html`이 `/heesoo/...`, `/bj/...` 주소를 해당 앱으로 넘기고, 각 앱의 `src/main.tsx`가 원래 주소를 복원한다. 앱을 추가하면 `landing/404.html`의 앱 이름 목록에도 넣어야 한다.
