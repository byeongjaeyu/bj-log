import { lazy, Suspense } from 'react'
import { Link, Route, Routes, useParams } from 'react-router'
import Particles from './Particles.tsx'
import { findPost, posts, type Post } from './posts.ts'

const PostBody = lazy(() => import('./PostBody.tsx'))
const Comments = lazy(() => import('./Comments.tsx'))

// 한글 기준 1분에 500자쯤 읽는다고 보고 계산한다.
function readingMinutes(post: Post) {
  return Math.max(1, Math.round(post.body.length / 500))
}

function Home() {
  return (
    <>
      <title>bj-log</title>

      <section className="hero">
        <h1>
          프론트엔드를 만들며
          <br />
          배운 것을 적습니다.
        </h1>
        <p>
          B2B SaaS 제품의 프론트엔드를 개발합니다. 일하다 부딪힌 문제와 풀어낸 방법을 기록해
          둡니다.
        </p>
      </section>

      <section className="panel">
        <h2 className="panel-title">
          글 <span className="count">{posts.length}</span>
        </h2>

        {posts.length === 0 ? (
          <p className="empty">아직 올린 글이 없습니다. 첫 글이 올라오면 여기에 보입니다.</p>
        ) : (
          <ul className="post-list">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link to={`/posts/${post.slug}`} className="post-row">
                  <time dateTime={post.date}>{post.date}</time>
                  <span className="post-row-text">
                    <span className="post-row-title">{post.title}</span>
                    {post.description && <span className="post-row-desc">{post.description}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

function PostPage() {
  const { slug } = useParams()
  const post = findPost(slug)
  if (!post) return <NotFound />

  return (
    <article className="post">
      <title>{`${post.title} · bj-log`}</title>

      <header className="post-header">
        <Link to="/" className="back">
          ← 글 목록
        </Link>
        <h1>{post.title}</h1>
        <p className="post-meta">
          <time dateTime={post.date}>{post.date}</time>
          <span>읽는 데 {readingMinutes(post)}분</span>
        </p>
      </header>

      <div className="panel post-body">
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
    <section className="not-found">
      <title>페이지를 찾을 수 없습니다 · bj-log</title>
      <p className="not-found-code">404</p>
      <h1>이 주소에는 페이지가 없습니다</h1>
      <p>주소가 바뀌었거나 글이 지워졌을 수 있습니다.</p>
      <Link to="/" className="button">
        글 목록으로 가기
      </Link>
    </section>
  )
}

function App() {
  return (
    <>
      <Particles />

      <div className="page">
        <header className="site-header">
          <Link to="/" className="wordmark">
            bj-log
          </Link>
          <nav>
            <a href="https://github.com/byeongjaeyu">GitHub</a>
          </nav>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/posts/:slug" element={<PostPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <footer className="site-footer">© 2026 bj</footer>
      </div>
    </>
  )
}

export default App
