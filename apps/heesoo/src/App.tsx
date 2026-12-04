import { lazy, Suspense } from 'react'
import { Link, Route, Routes, useParams } from 'react-router'
import DotGrid from './DotGrid.tsx'
import { findPost, posts } from './posts.ts'
import Selected from './Selected.tsx'

const PostBody = lazy(() => import('./PostBody.tsx'))
const Comments = lazy(() => import('./Comments.tsx'))

const TONES = ['lemon', 'coral', 'mint', 'lilac']

// 글마다 색을 하나 정한다. 주소(slug)로 정하므로 목록과 글 화면에서 늘 같은 색이 나온다.
function toneOf(slug: string) {
  let sum = 0
  for (const char of slug) sum += char.codePointAt(0)!
  return TONES[sum % TONES.length]
}

function Home() {
  return (
    <>
      <title>heesoo</title>

      <section className="hero">
        <h1>
          <Selected>
            팔리는 화면을
            <br />
            디자인합니다.
          </Selected>
        </h1>
        <p>
          B2B 커머스의 광고와 마케팅을 디자인해요. 배너 한 장이 클릭으로 이어지기까지 고민한
          것들을 여기에 적어 둡니다.
        </p>
      </section>

      {posts.length === 0 ? (
        <p className="artboard empty">아직 올린 글이 없어요. 첫 글이 올라오면 여기에 보여요.</p>
      ) : (
        <ul className="creatives">
          {posts.map((post) => (
            <li key={post.slug}>
              <time className="frame-label" dateTime={post.date}>
                {post.date}
              </time>
              <Link to={`/posts/${post.slug}`} className={`creative tone-${toneOf(post.slug)}`}>
                <span className="creative-title">{post.title}</span>
                {post.description && <span className="creative-desc">{post.description}</span>}
                <span className="cta">글 읽기</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function PostPage() {
  const { slug } = useParams()
  const post = findPost(slug)
  if (!post) return <NotFound />

  return (
    <article className={`post tone-${toneOf(post.slug)}`}>
      <title>{`${post.title} · heesoo`}</title>

      <Link to="/" className="back">
        ← 전체 글
      </Link>

      <time className="frame-label" dateTime={post.date}>
        {post.date}
      </time>
      <header className="creative post-banner">
        <h1 className="creative-title">{post.title}</h1>
        {post.description && <p className="creative-desc">{post.description}</p>}
      </header>

      <div className="artboard post-body">
        <Suspense fallback={null}>
          <PostBody body={post.body} />
        </Suspense>
      </div>

      <Suspense fallback={null}>
        <Comments slug={post.slug} />
      </Suspense>
    </article>
  )
}

function NotFound() {
  return (
    <section className="artboard not-found">
      <title>페이지를 찾을 수 없어요 · heesoo</title>
      <h1>빈 아트보드예요</h1>
      <p>이 주소에는 아무것도 없어요. 주소가 바뀌었거나 글이 지워졌을 수 있어요.</p>
      <Link to="/" className="cta">
        전체 글 보기
      </Link>
    </section>
  )
}

function App() {
  return (
    <>
      <DotGrid />

      <div className="canvas">
        <header className="site-header">
          <Link to="/" className="wordmark">
            heesoo
          </Link>
          <span className="site-role">광고·마케팅 디자인 노트</span>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/posts/:slug" element={<PostPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <footer className="site-footer">© 2026 heesoo</footer>
      </div>
    </>
  )
}

export default App
