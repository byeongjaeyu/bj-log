import { Link, Route, Routes } from 'react-router'

function Home() {
  return (
    <section>
      <h2>글 목록</h2>
      <p className="empty">아직 작성된 글이 없어요.</p>
    </section>
  )
}

function NotFound() {
  return (
    <section>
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
      <header>
        <Link to="/" className="title">
          heesoo
        </Link>
        <p className="tagline">희수의 기록</p>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
