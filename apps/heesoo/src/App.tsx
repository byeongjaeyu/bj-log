import { lazy, Suspense } from 'react'
import { Link, Route, Routes, useParams } from 'react-router'
import { findPost, posts } from './posts.ts'

const PostBody = lazy(() => import('./PostBody.tsx'))
const Comments = lazy(() => import('./Comments.tsx'))

function Home() {
  return (
    <section>
      <title>heesoo</title>
      {posts.length === 0 ? (
        <p className="empty">아직 작성된 글이 없어요.</p>
      ) : (
        <ul className="post-list">
          {posts.map((post) => (
            <li key={post.slug}>
              <time dateTime={post.date}>{post.date}</time>
              <Link to={`/posts/${post.slug}`}>{post.title}</Link>
              {post.description && <p>{post.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function PostPage() {
  const { slug } = useParams()
  const post = findPost(slug)
  if (!post) return <NotFound />

  return (
    <article>
      <title>{`${post.title} · heesoo`}</title>
      <header className="post-header">
        <time dateTime={post.date}>{post.date}</time>
        <h1>{post.title}</h1>
      </header>
      <div className="post-body">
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
    <section>
      <title>페이지를 찾을 수 없어요 · heesoo</title>
      <h2>페이지를 찾을 수 없어요</h2>
      <p className="empty">
        <Link to="/">처음으로 돌아가기</Link>
      </p>
    </section>
  )
}

function App() {
  return (
    <div className="page">
      <header className="site-header">
        <Link to="/" className="title">
          heesoo
        </Link>
        <p className="tagline">희수의 기록</p>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/posts/:slug" element={<PostPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
