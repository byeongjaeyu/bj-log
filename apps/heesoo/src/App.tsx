import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigationType, useParams } from 'react-router'
import Poster from './Poster.tsx'
import { findPost, posts } from './posts.ts'
import { toneOf, toneStyle, type Tone } from './tones.ts'

const PostBody = lazy(() => import('./PostBody.tsx'))
const Comments = lazy(() => import('./Comments.tsx'))

// 첫 화면 광고의 두 시안. 색과 문구가 다르다. 늘 A안으로 열리고, 버튼을 눌러야 바뀐다.
const VARIANTS: Record<'A' | 'B', { tone: Tone; lines: [string, string] }> = {
  A: { tone: 'lemon', lines: ['팔리는 화면을', '디자인합니다.'] },
  B: { tone: 'coral', lines: ['광고 한 장으로', '설득합니다.'] },
}

function Home() {
  const [variant, setVariant] = useState<'A' | 'B'>('A')
  const { tone, lines } = VARIANTS[variant]

  return (
    <main>
      <title>heesoo</title>

      <Poster tone={tone} size="full">
        <h1 className="headline">
          {lines[0]}
          <br />
          {lines[1]}
        </h1>

        <div className="hero-foot">
          <div className="pitch">
            <p>
              B2B 커머스의 광고와 마케팅을 디자인해요. 배너 한 장이 클릭으로 이어지기까지 고민한
              것들을 여기에 적어 둡니다.
            </p>
            <a href="#posts" className="cta">
              글 목록 보기
            </a>
          </div>

          <div className="variant" role="group" aria-label="시안 고르기">
            {(['A', 'B'] as const).map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={variant === name}
                onClick={() => setVariant(name)}
              >
                {name}안
              </button>
            ))}
          </div>
        </div>
      </Poster>

      <section id="posts" className="wrap sheet">
        {posts.length === 0 ? (
          <p className="empty">아직 올린 글이 없어요. 첫 글이 올라오면 여기에 보여요.</p>
        ) : (
          <ul className="creatives">
            {posts.map((post) => (
              <li key={post.slug}>
                <time className="frame-label" dateTime={post.date}>
                  {post.date}
                </time>
                <Link
                  to={`/posts/${post.slug}`}
                  className="creative"
                  style={toneStyle(toneOf(post.slug))}
                >
                  <span className="creative-title">{post.title}</span>
                  {post.description && <span className="creative-desc">{post.description}</span>}
                  <span className="cta">글 읽기</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

function PostPage() {
  const { slug } = useParams()
  const post = findPost(slug)
  if (!post) return <NotFound />

  const tone = toneOf(post.slug)

  return (
    <main>
      <article style={toneStyle(tone)}>
        <title>{`${post.title} · heesoo`}</title>

        <Poster tone={tone} size="banner">
          <Link to="/" className="back">
            ← 전체 글
          </Link>
          <h1 className="post-title">{post.title}</h1>
          {post.description && <p className="post-desc">{post.description}</p>}
          <time className="post-date" dateTime={post.date}>
            {post.date}
          </time>
        </Poster>

        <div className="wrap sheet">
          <div className="post-body">
            <Suspense fallback={null}>
              <PostBody body={post.body} />
            </Suspense>
          </div>

          <Suspense fallback={null}>
            <Comments slug={post.slug} />
          </Suspense>
        </div>
      </article>
    </main>
  )
}

function NotFound() {
  return (
    <main>
      <title>페이지를 찾을 수 없어요 · heesoo</title>

      <Poster tone="lilac" size="full">
        <h1 className="post-title">페이지를 찾을 수 없어요</h1>
        <p className="post-desc">주소가 바뀌었거나 글이 지워졌을 수 있어요.</p>
        <Link to="/" className="cta not-found-cta">
          전체 글 보기
        </Link>
      </Poster>
    </main>
  )
}

// 다른 화면으로 넘어가면 맨 위에서 시작한다. 뒤로 가기는 브라우저가 보던 자리로 되돌린다.
function ScrollToTop() {
  const { pathname } = useLocation()
  const type = useNavigationType()

  useEffect(() => {
    if (type !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, type])

  return null
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/posts/:slug" element={<PostPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <footer className="wrap site-footer">© 2026 heesoo</footer>
    </>
  )
}

export default App
