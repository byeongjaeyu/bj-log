import Giscus from '@giscus/react'
import { useSyncExternalStore } from 'react'

// giscus: 저장소의 GitHub Discussions를 댓글·반응(좋아요) 창으로 쓴다.
// 아래 값은 https://giscus.app 에 저장소 이름을 넣으면 나온다.
// Announcements 분류는 관리자와 giscus만 새 글타래를 열 수 있어 댓글용으로 맞다.
// CATEGORY_ID 가 비어 있으면 댓글 창을 그리지 않는다.
const REPO = 'byeongjaeyu/bj-log'
const REPO_ID = 'R_kgDOWGXL3Q'
const CATEGORY = 'Announcements'
const CATEGORY_ID = 'DIC_kwDOWGXL3c4DMoMT'

// 댓글 창은 별도 iframe이라 블로그의 색을 물려받지 못한다.
// 시스템 다크 모드를 따라가며, 다크에서는 배경이 투명한 테마를 써서 블로그 배경이 비치게 한다.
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')

function subscribeToScheme(onChange: () => void) {
  darkQuery.addEventListener('change', onChange)
  return () => darkQuery.removeEventListener('change', onChange)
}

function Comments({ slug }: { slug: string }) {
  const dark = useSyncExternalStore(subscribeToScheme, () => darkQuery.matches)
  if (!CATEGORY_ID) return null

  return (
    <div className="comments">
      {/* key: 다른 글로 넘어가면 창을 새로 만들어 이전 글의 댓글이 남지 않게 한다. */}
      <Giscus
        key={slug}
        repo={REPO}
        repoId={REPO_ID}
        category={CATEGORY}
        categoryId={CATEGORY_ID}
        // 글마다 "heesoo/posts/<slug>" 제목의 Discussion 하나를 쓴다.
        // strict: 제목이 정확히 같은 것만 찾는다 (hello 와 hello-world 가 섞이지 않게).
        mapping="specific"
        term={`heesoo/posts/${slug}`}
        strict="1"
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme={dark ? 'transparent_dark' : 'light'}
        lang="ko"
        loading="lazy"
      />
    </div>
  )
}

export default Comments
