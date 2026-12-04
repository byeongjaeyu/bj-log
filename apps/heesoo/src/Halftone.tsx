import { useEffect, useRef } from 'react'

// 색 지면 위에 깔리는 망점(인쇄 광고의 하프톤).
// 평소에는 오른쪽 위 모서리에서 굵고 반대쪽으로 갈수록 잘아지는 점들이고,
// 커서가 지나가면 그 주변 점이 부풀어 서로 붙는다. 커서가 멈추거나 떠나면 다시 가라앉는다.
// 부모(.poster)를 꽉 채우며, 점 색(ink)이 바뀌면 물결이 한 번 퍼진다.
// active 가 false 면 아무것도 그리지 않고, true 로 바뀌는 순간 점이 모서리부터 다시 번져 나온다.

const STEP = 11 // 줄 간격(px). 줄마다 반 칸씩 엇갈려 45° 기울어진 격자가 된다
const PITCH = STEP * Math.SQRT2 // 이웃한 점 사이 거리
const MAX_RADIUS = PITCH * 0.7 // 농도 100%일 때 반지름. 이웃 점과 겹쳐 면이 된다
const REACH = 230 // 커서가 점을 키우는 거리(px)
const IDLE_MS = 900 // 커서가 이만큼 멈춰 있으면 점이 가라앉기 시작한다
const INTRO_MS = 1100 // 처음 열릴 때 점이 모서리부터 번져 나오는 시간
const REVEAL_DELAY_MS = 250 // 꺼져 있다가 켜질 때, 지면 색이 먼저 번지도록 잠깐 기다린다
const RIPPLE_MS = 1000 // 색이 바뀔 때 물결이 퍼지는 시간
const RIPPLE_WIDTH = 150 // 물결 띠의 두께(px)

function Halftone({ ink, active = true }: { ink: string; active?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const inkRef = useRef(ink)
  const activeRef = useRef(active)
  const applyInkRef = useRef<() => void>(() => {})
  const applyActiveRef = useRef<() => void>(() => {})

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    // 점마다: 바탕 농도, 오른쪽 위 모서리에서의 거리(0~1), 커서로 얻은 농도
    let base = new Float32Array(0)
    let corner = new Float32Array(0)
    let energy = new Float32Array(0)
    let columns = 0
    let rows = 0
    let width = 0
    let height = 0
    let frame = 0
    let clientX = -9999
    let clientY = -9999
    let lastMove = 0
    let startedAt = performance.now()
    let rippleAt = 0
    let rippleX = 0
    let rippleY = 0
    let currentInk = inkRef.current
    let shown = activeRef.current

    function resize() {
      const rect = canvas!.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)

      columns = Math.ceil(width / (STEP * 2)) + 2
      rows = Math.ceil(height / STEP) + 2
      base = new Float32Array(columns * rows)
      corner = new Float32Array(columns * rows)
      energy = new Float32Array(columns * rows)

      const diagonal = Math.hypot(width, height) || 1
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const index = row * columns + column
          const distance = Math.hypot(width - dotX(row, column), dotY(row)) / diagonal
          corner[index] = distance
          // 모서리에서는 거의 면, 멀어질수록 잔점. 글자가 놓이는 왼쪽 아래는 아주 잘다.
          base[index] = 0.018 + 0.78 * Math.max(0, 1 - distance / 0.62) ** 2
        }
      }
      draw(performance.now())
    }

    function dotX(row: number, column: number) {
      return column * STEP * 2 + (row % 2 ? STEP : 0) - STEP
    }

    function dotY(row: number) {
      return row * STEP - STEP / 2
    }

    // 한 장을 그리고, 아직 움직이는 것이 있으면 true 를 돌려준다.
    function draw(now: number) {
      context!.clearRect(0, 0, width, height)
      if (!shown) return false

      const still = reducedMotion.matches
      const pointerActive = !still && now - lastMove < IDLE_MS
      const intro = still ? 1 : Math.max(0, Math.min(1, (now - startedAt) / INTRO_MS))
      const ripple = !still && rippleAt ? (now - rippleAt) / RIPPLE_MS : 1
      const rippleRadius = ripple * (Math.hypot(width, height) + RIPPLE_WIDTH)

      // 커서 위치는 화면 기준이라, 지면이 스크롤된 만큼 빼서 지면 기준으로 바꾼다.
      const rect = canvas!.getBoundingClientRect()
      const pointerX = clientX - rect.left
      const pointerY = clientY - rect.top

      let moving = intro < 1 || ripple < 1 || pointerActive

      context!.fillStyle = currentInk
      context!.beginPath()

      for (let row = 0; row < rows; row++) {
        const y = dotY(row)
        for (let column = 0; column < columns; column++) {
          const x = dotX(row, column)
          const index = row * columns + column

          let target = 0
          if (pointerActive) {
            const distance = Math.hypot(x - pointerX, y - pointerY)
            if (distance < REACH) target = (1 - distance / REACH) ** 1.5
          }

          // 빨리 부풀고 천천히 가라앉는다.
          let value = energy[index]
          value += (target - value) * (target > value ? 0.3 : 0.07)
          if (value < 0.004) value = 0
          else moving = true
          energy[index] = value

          // 처음에는 오른쪽 위 모서리에서부터 번져 나온다.
          let tone = base[index]
          if (intro < 1) tone *= Math.min(1, Math.max(0, (intro * 1.5 - corner[index]) / 0.5))

          tone += value * 0.9

          if (ripple < 1) {
            const offset = Math.abs(Math.hypot(x - rippleX, y - rippleY) - rippleRadius)
            if (offset < RIPPLE_WIDTH) tone += (1 - offset / RIPPLE_WIDTH) * (1 - ripple) * 0.9
          }

          if (tone < 0.004) continue
          // 망점은 농도가 넓이에 비례하므로 반지름은 제곱근으로 커진다.
          const radius = MAX_RADIUS * Math.sqrt(Math.min(1, tone))
          context!.moveTo(x + radius, y)
          context!.arc(x, y, radius, 0, Math.PI * 2)
        }
      }
      context!.fill()

      return moving
    }

    function loop(now: number) {
      frame = draw(now) ? requestAnimationFrame(loop) : 0
    }

    function wake() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(loop)
    }

    function onPointerMove(event: PointerEvent) {
      clientX = event.clientX
      clientY = event.clientY
      if (reducedMotion.matches) return
      lastMove = performance.now()
      wake()
    }

    // 커서가 화면을 벗어나거나 손가락을 떼면 바로 가라앉힌다. (마우스 클릭은 해당 없음)
    function onPointerGone(event: PointerEvent) {
      if (event.type === 'pointerup' && event.pointerType === 'mouse') return
      lastMove = 0
      wake()
    }

    function onMotionChange() {
      lastMove = 0
      rippleAt = 0
      draw(performance.now())
    }

    // 점 색이 바뀌면 마지막 커서 자리(없으면 지면 가운데)에서 물결이 한 번 퍼진다.
    applyInkRef.current = () => {
      if (inkRef.current === currentInk) return
      currentInk = inkRef.current

      // 꺼져 있을 때는 색만 바꿔 둔다. 켜질 때 번져 나오는 것으로 충분하다.
      if (!shown) return
      if (reducedMotion.matches) {
        draw(performance.now())
        return
      }
      const rect = canvas!.getBoundingClientRect()
      const inside =
        clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
      rippleX = inside ? clientX - rect.left : width / 2
      rippleY = inside ? clientY - rect.top : height / 2
      rippleAt = performance.now()
      wake()
    }

    // 켜지면 점이 모서리부터 다시 번져 나온다.
    applyActiveRef.current = () => {
      if (activeRef.current === shown) return
      shown = activeRef.current
      rippleAt = 0
      if (shown) startedAt = performance.now() + REVEAL_DELAY_MS
      if (shown && !reducedMotion.matches) wake()
      else draw(performance.now())
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    startedAt = performance.now()
    resize()
    wake()

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerGone)
    window.addEventListener('pointercancel', onPointerGone)
    document.documentElement.addEventListener('pointerleave', onPointerGone)
    document.addEventListener('visibilitychange', wake)
    reducedMotion.addEventListener('change', onMotionChange)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      applyInkRef.current = () => {}
      applyActiveRef.current = () => {}
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerGone)
      window.removeEventListener('pointercancel', onPointerGone)
      document.documentElement.removeEventListener('pointerleave', onPointerGone)
      document.removeEventListener('visibilitychange', wake)
      reducedMotion.removeEventListener('change', onMotionChange)
    }
  }, [])

  useEffect(() => {
    inkRef.current = ink
    applyInkRef.current()
  }, [ink])

  useEffect(() => {
    activeRef.current = active
    applyActiveRef.current()
  }, [active])

  return <canvas ref={ref} className="halftone" aria-hidden="true" />
}

export default Halftone
