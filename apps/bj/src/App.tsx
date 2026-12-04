import { Link, Route, Routes } from 'react-router'

function Home() {
  return (
    <>
      <p className="tagline">개발하며 배운 것들을 기록합니다.</p>

      <section>
        <h2>최근 글</h2>
        <p className="empty">아직 작성된 글이 없습니다.</p>
      </section>
    </>
  )
}

function NotFound() {
  return (
    <section>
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
        <Route path="*" element={<NotFound />} />
      </Routes>

      <footer>
        <a href="https://github.com/byeongjaeyu/bj-log">GitHub</a>
      </footer>
    </main>
  )
}

export default App
