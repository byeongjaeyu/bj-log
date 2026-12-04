import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import Halftone from './Halftone.tsx'
import { TONES, toneStyle, type Tone } from './tones.ts'

const PLAN_PAPER = '#fbfbfc' // 기획안 단계의 종이 색 (index.css 의 --plan-paper 와 같다)

// 화면 맨 위를 꽉 채우는 색 지면. 사이트 머리말과 망점이 들어 있다.
// size: full = 화면 한 장 높이(첫 화면), banner = 글 제목용으로 낮게.
// plan: true 면 색을 칠하기 전의 기획안(와이어프레임) 종이다. false 로 바뀌면
//       지면 색이 한 점에서부터 번지고 망점이 올라온다. 첫 화면에서만 쓴다.
//       번지기 시작하는 자리는 CSS 변수 --origin-x, --origin-y 로 정한다.
function Poster({
  tone,
  size,
  plan = false,
  children,
}: {
  tone: Tone
  size: 'full' | 'banner'
  plan?: boolean
  children: ReactNode
}) {
  const { ground, ink } = TONES[tone]
  const themeColor = plan ? PLAN_PAPER : ground

  // 모바일 브라우저의 주소창 색도 지면 색에 맞춘다.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)
  }, [themeColor])

  return (
    <div
      className={`poster poster-${size}`}
      data-stage={plan ? 'plan' : 'design'}
      style={toneStyle(tone)}
    >
      <Halftone ink={ink} active={!plan} />
      <div className="wrap poster-inner">
        <header className="site-header">
          <Link to="/" className="wordmark">
            heesoo
          </Link>
          <span className="site-role">프로덕트 디자인 노트</span>
        </header>
        <div className="poster-body">{children}</div>
      </div>
    </div>
  )
}

export default Poster
