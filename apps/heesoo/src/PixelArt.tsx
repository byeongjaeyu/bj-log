import { PALETTE } from './pixels.ts'

// 도트 그림 한 장을 SVG 로 그린다. 크기는 CSS 로 정한다(가로세로 비율은 그림 그대로).
// edge: 그림 둘레에 두르는 흰 테두리 두께(칸 수). 스티커처럼 보이게 할 때 쓴다.

// 이웃한 칸 사이에 실금이 보이지 않도록 칸을 아주 조금씩 겹쳐 그린다.
const OVERLAP = 0.04

function PixelArt({ rows, edge = 0, className }: { rows: string[]; edge?: number; className?: string }) {
  const width = Math.max(...rows.map((row) => row.length))
  const height = rows.length

  // 같은 색이 가로로 이어진 칸은 한 번에 그린다. 색마다 path 하나.
  const paths = new Map<string, string>()
  let outline = ''
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const char = row[x]
      let end = x + 1
      while (end < row.length && row[end] === char) end++
      if (char !== '.') {
        const run = end - x
        paths.set(char, (paths.get(char) ?? '') + box(x - OVERLAP, y - OVERLAP, run + OVERLAP * 2, 1 + OVERLAP * 2))
        outline += box(x - edge, y - edge, run + edge * 2, 1 + edge * 2)
      }
      x = end
    }
  })

  return (
    <svg
      className={className}
      viewBox={`${-edge} ${-edge} ${width + edge * 2} ${height + edge * 2}`}
      aria-hidden="true"
    >
      {edge > 0 && <path d={outline} fill="#fff" />}
      {[...paths].map(([char, d]) => (
        <path key={char} d={d} fill={PALETTE[char]} />
      ))}
    </svg>
  )
}

function box(x: number, y: number, width: number, height: number) {
  return `M${x} ${y}h${width}v${height}h${-width}z`
}

export default PixelArt
