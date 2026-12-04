import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import Halftone from './Halftone.tsx'
import PixelArt from './PixelArt.tsx'
import { BORI_TONGUE, HEESOO } from './pixels.ts'
import { TONES, toneStyle, type Tone } from './tones.ts'

const PLAN_PAPER = '#fbfbfc' // 기획안 단계의 종이 색 (index.css 의 --plan-paper 와 같다)

// 화면 맨 위를 꽉 채우는 색 지면. 사이트 머리말과 망점이 들어 있다.
// size: full = 화면 한 장 높이(첫 화면), banner = 글 제목용으로 낮게.
// plan: true 면 색을 칠하기 전의 기획안(와이어프레임) 종이다. false 로 바뀌면
//       지면 색이 한 점에서부터 번지고 망점이 올라온다. 첫 화면에서만 쓴다.
//       번지기 시작하는 자리는 CSS 변수 --origin-x, --origin-y 로 정한다.
// aside: 지면이 접힐 때 함께 줄어들지 않는 것(첫 화면의 스티커 자리와 커서).
//
// 지면은 화면 맨 위에 고정되어 있고, 스크롤해서 내려가면 아래에서부터 가려져 머리말 한 줄만 남는다.
// 그동안 내용(children)은 머리말 쪽으로 줄어들어, 잘리지 않고 남은 자리에 늘 꼭 맞는다.
// data-fly 가 붙은 것은 머리말의 같은 이름(data-land) 자리로 날아가 붙는다.
// CSS 변수: --collapse 접힌 정도(0~1), --cut 가려진 높이, --bar 머리말 높이. (모양은 index.css)
function Poster({
  tone,
  size,
  plan = false,
  aside,
  children,
}: {
  tone: Tone
  size: 'full' | 'banner'
  plan?: boolean
  aside?: ReactNode
  children: ReactNode
}) {
  const { ground, ink } = TONES[tone]
  const themeColor = plan ? PLAN_PAPER : ground

  // 모바일 브라우저의 주소창 색도 지면 색에 맞춘다.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)
  }, [themeColor])

  const slotRef = useRef<HTMLDivElement>(null)
  const posterRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const zoomRef = useRef<HTMLDivElement>(null)

  // 화면이 그려지기 전에 자리부터 잡아 둔다. (스크롤에 따라 다시 맞춘다)
  useLayoutEffect(() => {
    const slot = slotRef.current
    const poster = posterRef.current
    const inner = innerRef.current
    const header = headerRef.current
    const zoom = zoomRef.current
    if (!slot || !poster || !inner || !header || !zoom) return

    // 변형(transform)을 뺀, 지면 안에서의 원래 자리
    function placeOf(element: HTMLElement) {
      let x = 0
      let y = 0
      let node: HTMLElement | null = element
      while (node && node !== inner) {
        x += node.offsetLeft
        y += node.offsetTop
        node = node.offsetParent as HTMLElement | null
      }
      return { x, y }
    }

    let frame = 0
    function update() {
      frame = 0
      const bar = header!.offsetHeight
      const height = poster!.offsetHeight
      const range = Math.max(1, height - bar)
      // 지면은 화면에 고정되어 있으므로, 글 흐름 속의 제 자리는 빈 칸(slot)이 대신 차지한다.
      slot!.style.height = `${height}px`
      const cut = Math.min(range, Math.max(0, window.scrollY))

      poster!.style.setProperty('--bar', `${bar}px`)
      poster!.style.setProperty('--cut', `${cut}px`)
      poster!.style.setProperty('--collapse', (cut / range).toFixed(4))

      // 내용은 머리말 바로 아래 왼쪽 끝을 중심으로 줄어든다.
      zoom!.style.transformOrigin = `0 ${bar - zoom!.offsetTop}px`

      // 날아갈 것마다, 머리말의 제 자리까지 얼마나 가고 얼마나 작아져야 하는지 알려 준다.
      for (const flyer of poster!.querySelectorAll<HTMLElement>('[data-fly]')) {
        const land = poster!.querySelector<HTMLElement>(`[data-land='${flyer.dataset.fly}']`)
        if (!land || !flyer.offsetParent || !flyer.offsetHeight) continue
        const from = placeOf(flyer)
        const to = placeOf(land)
        flyer.style.setProperty('--fly-x', `${to.x - from.x}px`)
        flyer.style.setProperty('--fly-y', `${to.y - from.y}px`)
        flyer.style.setProperty('--fly-s', (land.offsetHeight / flyer.offsetHeight).toFixed(4))
      }
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    const observer = new ResizeObserver(request)
    observer.observe(poster)
    observer.observe(header)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])

  return (
    <div className="poster-slot" ref={slotRef}>
      <div
        ref={posterRef}
        className={`poster poster-${size}`}
        data-stage={plan ? 'plan' : 'design'}
        style={toneStyle(tone)}
      >
        <Halftone ink={ink} active={!plan} />
        <div className="wrap poster-inner" ref={innerRef}>
          <header className="site-header" ref={headerRef}>
            <div className="brand">
              <Link to="/" className="wordmark">
                heesoo
              </Link>
              {/* 지면이 다 접히면 이름 옆에 붙어 있는 작은 스티커 */}
              <span className="brand-stickers" aria-hidden="true">
                <span className="brand-sticker brand-bori" data-land="bori">
                  <PixelArt rows={BORI_TONGUE} edge={1} />
                </span>
                <span className="brand-sticker brand-hee" data-land="hee">
                  <PixelArt rows={HEESOO} edge={1} />
                </span>
              </span>
            </div>
            <span className="site-role">프로덕트 디자인 노트</span>
          </header>
          <div className="poster-body">
            {aside}
            <div className="poster-zoom" ref={zoomRef}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Poster
