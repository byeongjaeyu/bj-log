import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigationType, useParams } from 'react-router'
import PixelArt from './PixelArt.tsx'
import { BORI, BORI_TONGUE, HEESOO, HEESOO_PHONE } from './pixels.ts'
import Poster from './Poster.tsx'
import { findPost, posts } from './posts.ts'
import { toneOf, toneStyle } from './tones.ts'

const PostBody = lazy(() => import('./PostBody.tsx'))
const Comments = lazy(() => import('./Comments.tsx'))

// 첫 화면은 기획안(와이어프레임)으로 열려서, 디자이너가 작업하듯 차례로 완성된다.
// 커서가 제목 → 소개 문구 → 버튼을 하나씩 골라 완성하고, 배경에 색을 칠한 다음,
// 보리와 희수 도트 스티커를 한 장씩 붙이고 끝난다.
type Part = 'headline' | 'pitch' | 'button'
type Spot = Part | 'visual' | 'bori' | 'hee'

const PARTS: Part[] = ['headline', 'pitch', 'button']

// 장면 목록. ms: 이 장면에 머무는 시간, at: 커서가 가 있는 곳, picked: 선택 표시가 된 것,
// built: 완성된 부품 수(PARTS 순서대로), painted: 배경에 색을 칠했는가,
// stuck: 붙인 스티커 수(보리, 희수 순서).
const SCENES: {
  ms: number
  at?: Spot
  picked?: Part
  built: number
  painted?: boolean
  stuck?: number
}[] = [
  { ms: 500, built: 0 },
  { ms: 450, at: 'headline', built: 0 },
  { ms: 220, at: 'headline', picked: 'headline', built: 0 },
  { ms: 300, at: 'headline', built: 1 },
  { ms: 400, at: 'pitch', built: 1 },
  { ms: 200, at: 'pitch', picked: 'pitch', built: 1 },
  { ms: 280, at: 'pitch', built: 2 },
  { ms: 350, at: 'button', built: 2 },
  { ms: 200, at: 'button', picked: 'button', built: 2 },
  { ms: 280, at: 'button', built: 3 },
  { ms: 480, at: 'visual', built: 3 },
  { ms: 800, at: 'visual', built: 3, painted: true },
  { ms: 420, at: 'bori', built: 3, painted: true },
  { ms: 320, at: 'bori', built: 3, painted: true, stuck: 1 },
  { ms: 400, at: 'hee', built: 3, painted: true, stuck: 1 },
  { ms: 450, at: 'hee', built: 3, painted: true, stuck: 2 },
  { ms: 0, built: 3, painted: true, stuck: 2 },
]

const LAST_SCENE = SCENES.length - 1

// 이 장면은 페이지를 열 때 한 번만 나온다. (글을 보고 돌아왔을 때 또 나오면 번거롭다.)
let introPlayed = false

function Home() {
  const [sceneIndex, setSceneIndex] = useState(() =>
    introPlayed || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? LAST_SCENE : 0,
  )
  const cursorRef = useRef<HTMLDivElement>(null)
  const scene = SCENES[sceneIndex]
  const stuck = scene.stuck ?? 0

  useEffect(() => {
    introPlayed = true
  }, [])

  // 다음 장면으로 넘어간다.
  useEffect(() => {
    if (sceneIndex >= LAST_SCENE) return
    const timer = setTimeout(() => setSceneIndex(sceneIndex + 1), scene.ms)
    return () => clearTimeout(timer)
  }, [sceneIndex, scene.ms])

  // 장면이 끝날 때까지는 스크롤을 잠가 둔다. 다 완성된 다음에야 아래로 내려갈 수 있다.
  // 기다리기 싫으면 화면을 누르거나 아무 키나 누르면 바로 완성된 화면이 된다.
  const playing = sceneIndex < LAST_SCENE
  useEffect(() => {
    if (!playing) return
    const root = document.documentElement
    const finish = () => setSceneIndex(LAST_SCENE)
    const block = (event: Event) => event.preventDefault()
    // 새로 고침으로 보던 자리가 되살아났거나 글 목록으로 건너뛰었다면 붙잡아 두지 않는다.
    const onScroll = () => {
      if (window.scrollY > 4) finish()
    }

    root.dataset.intro = ''
    window.addEventListener('click', finish)
    window.addEventListener('keydown', finish)
    window.addEventListener('scroll', onScroll, { passive: true })
    // overflow 만으로 막히지 않는 브라우저(오래된 iOS)를 위해 휠과 손가락 끌기도 막는다.
    window.addEventListener('wheel', block, { passive: false })
    window.addEventListener('touchmove', block, { passive: false })
    onScroll()
    return () => {
      delete root.dataset.intro
      window.removeEventListener('click', finish)
      window.removeEventListener('keydown', finish)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', block)
      window.removeEventListener('touchmove', block)
    }
  }, [playing])

  // 커서를 이번 장면의 자리로 옮긴다. 배경을 칠할 때는 그 자리에서부터 색이 번지게 한다.
  useEffect(() => {
    const cursor = cursorRef.current
    const frame = cursor?.offsetParent
    const poster = cursor?.closest<HTMLElement>('.poster')
    if (!cursor || !frame || !poster) return

    const bounds = frame.getBoundingClientRect()
    const target = scene.at && frame.querySelector(`[data-spot='${scene.at}']`)?.getBoundingClientRect()

    let x = bounds.width * 0.8
    let y = bounds.height * (scene.at ? 0.22 : 0.9)
    if (target && target.width > 0) {
      x = target.left - bounds.left + Math.min(target.width * 0.55, target.width - 14)
      y = target.top - bounds.top + target.height * 0.62
    }
    cursor.style.transform = `translate(${x}px, ${y}px)`

    if (scene.at === 'visual') {
      const area = poster.getBoundingClientRect()
      poster.style.setProperty('--origin-x', `${((bounds.left + x - area.left) / area.width) * 100}%`)
      poster.style.setProperty('--origin-y', `${((bounds.top + y - area.top) / area.height) * 100}%`)
    }
  }, [scene.at])

  // 아직 완성되지 않은 부품에는 data-wire 가, 지금 고른 부품에는 data-picked 가 붙는다.
  function wire(part: Part) {
    return {
      'data-spot': part,
      'data-wire': PARTS.indexOf(part) >= scene.built ? '' : undefined,
      'data-picked': scene.picked === part ? '' : undefined,
    }
  }

  return (
    <main>
      <title>heesoo</title>

      <Poster
        tone="pink"
        size="full"
        plan={!scene.painted}
        aside={
          <>
            {/* data-part: 기획안 단계에서 점선 상자에 붙는 이름표 */}
            <div className="visual-area" aria-hidden="true">
              <div
                className="visual-slot wire"
                data-part="비주얼"
                data-spot="visual"
                data-wire={scene.painted ? undefined : ''}
              />
              {/* 색을 칠한 다음 커서가 붙이는 스티커 */}
              <div className="sticker sticker-bori" data-spot="bori" data-fly="bori" data-stuck={stuck >= 1 ? '' : undefined}>
                <PixelArt rows={BORI_TONGUE} edge={1} />
              </div>
              <div className="sticker sticker-hee" data-spot="hee" data-fly="hee" data-stuck={stuck >= 2 ? '' : undefined}>
                <PixelArt rows={HEESOO} edge={1} />
              </div>
            </div>

            {/* 작업 중인 디자이너의 커서 */}
            <div
              className="designer-cursor"
              ref={cursorRef}
              data-on={scene.at ? '' : undefined}
              aria-hidden="true"
            >
              <svg viewBox="0 0 22 22">
                <path d="M3 2.5 18.5 9l-6.6 2.2-2.4 6.6z" />
              </svg>
              <span>heesoo</span>
            </div>
          </>
        }
      >
        <h1 className="headline">
          <span className="wire" data-part="메인 카피" {...wire('headline')}>
            기획안이
            <br />
            화면이 됩니다.
          </span>
        </h1>

        <div className="pitch">
          <p className="wire" data-part="소개 문구" {...wire('pitch')}>
            <span className="bars">
              UI·UX를 설계하는 프로덕트 디자이너예요. 기획안 한 장이 쓰기 편한 화면이 되기까지
              고민한 것들을 여기에 적어 둡니다.
            </span>
          </p>
          <span className="wire" data-part="버튼" {...wire('button')}>
            <a href="#posts" className="cta">
              글 목록 보기
            </a>
          </span>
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
        {/* 길을 잃어 휴대폰을 들여다보는 희수와, 옆에서 기다리는 보리 */}
        <div className="lost" aria-hidden="true">
          <PixelArt rows={HEESOO_PHONE} edge={1} className="lost-hee" />
          <span className="lost-bori">
            <PixelArt rows={BORI} edge={1} />
            <PixelArt rows={BORI_TONGUE} edge={1} />
          </span>
        </div>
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
