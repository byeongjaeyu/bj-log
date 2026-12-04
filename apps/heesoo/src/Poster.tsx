import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import Halftone from './Halftone.tsx'
import { TONES, toneStyle, type Tone } from './tones.ts'

// 화면 맨 위를 꽉 채우는 색 지면. 사이트 머리말과 망점이 들어 있다.
// size: full = 화면 한 장 높이(첫 화면), banner = 글 제목용으로 낮게.
function Poster({
  tone,
  size,
  children,
}: {
  tone: Tone
  size: 'full' | 'banner'
  children: ReactNode
}) {
  const { ground, ink } = TONES[tone]

  // 모바일 브라우저의 주소창 색도 지면 색에 맞춘다.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ground)
  }, [ground])

  return (
    <div className={`poster poster-${size}`} style={toneStyle(tone)}>
      <Halftone ink={ink} />
      <div className="wrap poster-inner">
        <header className="site-header">
          <Link to="/" className="wordmark">
            heesoo
          </Link>
          <span className="site-role">광고·마케팅 디자인 노트</span>
        </header>
        <div className="poster-body">{children}</div>
      </div>
    </div>
  )
}

export default Poster
