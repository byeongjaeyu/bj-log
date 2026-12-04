import { lazy, Suspense } from 'react'
import { Link, Route, Routes, useParams } from 'react-router'
import { findPost, posts } from './posts.ts'

const PostBody = lazy(() => import('./PostBody.tsx'))
const Comments = lazy(() => import('./Comments.tsx'))

function Home() {
  return (
    <>
      <title>bj-log</title>
      <p className="tagline">개발하며 배운 것들을 기록합니다.</p>

      <section>
        <h2>최근 글</h2>
        {posts.length === 0 ? (
          <p className="empty">아직 작성된 글이 없습니다.</p>
        ) : (
          <ul className="post-list">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link to={`/posts/${post.slug}`}>{post.title}</Link>
                <time dateTime={post.date}>{post.date}</time>
                {post.description && <p>{post.description}</p>}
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
    <article>
      <title>{`${post.title} · bj-log`}</title>
      <h2 className="post-title">{post.title}</h2>
      <time dateTime={post.date}>{post.date}</time>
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
      <title>페이지를 찾을 수 없습니다 · bj-log</title>
      <h2>페이지를 찾을 수 없습니다</h2>
      <p className="empty">
        <Link to="/">처음으로 돌아가기</Link>
      </p>
    </section>
  )
}

function App() {
  return (
    <main>
      <h1>
        <Link to="/">bj-log</Link>
      </h1>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/posts/:slug" element={<PostPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <footer>
        <a href="https://github.com/byeongjaeyu/bj-log">GitHub</a>
      </footer>
    </main>
  )
}

export default App
