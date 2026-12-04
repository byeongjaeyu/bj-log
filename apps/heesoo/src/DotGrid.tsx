import { useEffect, useRef } from 'react'

// 캔버스(회색 바탕)에 깔리는 점 격자.
// 평소에는 옅은 점이고, 커서가 지나가면 그 주변 점이 파랗게 커진다.
// 커서가 멈추거나 화면을 벗어나면 다시 가라앉는다. 점은 페이지와 함께 스크롤된다.

const GAP = 24 // 점 사이 간격(px)
const REACH = 190 // 커서가 점을 깨우는 거리(px)
const IDLE_MS = 900 // 커서가 이만큼 멈춰 있으면 점이 가라앉기 시작한다

function DotGrid() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const darkScheme = window.matchMedia('(prefers-color-scheme: dark)')
    // 점마다의 밝기(0~1). 열 × 행 순서로 담는다. 화면보다 한 줄씩 넉넉하게 잡는다.
    let energy = new Float32Array(0)
    let columns = 0
    let rows = 0
    let width = 0
    let height = 0
    let frame = 0
    let pointerX = -9999
    let pointerY = -9999
    let lastMove = 0
    let dotColor = ''
    let litColor = ''

    function readColors() {
      const styles = getComputedStyle(document.documentElement)
      dotColor = styles.getPropertyValue('--dot').trim()
      litColor = styles.getPropertyValue('--select').trim()
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas!.width = width * ratio
      canvas!.height = height * ratio
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)
      columns = Math.ceil(width / GAP) + 1
      rows = Math.ceil(height / GAP) + 2
      energy = new Float32Array(columns * rows)
      draw(performance.now())
    }

    // 한 장을 그리고, 아직 켜져 있는 점이 있으면 true 를 돌려준다.
    function draw(now: number) {
      context!.clearRect(0, 0, width, height)

      const pointerActive = now - lastMove < IDLE_MS
      // 점이 페이지와 함께 움직이도록 스크롤한 만큼 위로 민다.
      const offsetY = -(window.scrollY % GAP)
      let lit = false

      for (let row = 0; row < rows; row++) {
        const y = row * GAP + offsetY + GAP / 2
        for (let column = 0; column < columns; column++) {
          const x = column * GAP + GAP / 2
          const index = row * columns + column

          let target = 0
          if (pointerActive) {
            const distance = Math.hypot(x - pointerX, y - pointerY)
            if (distance < REACH) target = (1 - distance / REACH) ** 1.6
          }

          // 빨리 켜지고 천천히 꺼진다.
          let value = energy[index]
          value += (target - value) * (target > value ? 0.3 : 0.07)
          if (value < 0.004) value = 0
          else lit = true
          energy[index] = value

          context!.fillStyle = value > 0 ? litColor : dotColor
          context!.globalAlpha = value > 0 ? 0.35 + value * 0.5 : 1
          context!.beginPath()
          context!.arc(x, y, 1 + value * 1.7, 0, Math.PI * 2)
          context!.fill()
        }
      }
      context!.globalAlpha = 1

      return lit || pointerActive
    }

    function loop(now: number) {
      frame = draw(now) ? requestAnimationFrame(loop) : 0
    }

    function wake() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(loop)
    }

    function onPointerMove(event: PointerEvent) {
      if (reducedMotion.matches) return
      pointerX = event.clientX
      pointerY = event.clientY
      lastMove = performance.now()
      wake()
    }

    // 커서가 화면을 벗어나거나 손가락을 떼면 바로 가라앉힌다. (마우스 클릭은 해당 없음)
    function onPointerGone(event: PointerEvent) {
      if (event.type === 'pointerup' && event.pointerType === 'mouse') return
      lastMove = 0
      wake()
    }

    // 스크롤하면 점의 위치가 바뀌므로 다시 그린다.
    function onScroll() {
      if (!frame) draw(performance.now())
    }

    function onSchemeChange() {
      readColors()
      draw(performance.now())
    }

    readColors()
    resize()

    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerGone)
    window.addEventListener('pointercancel', onPointerGone)
    document.documentElement.addEventListener('pointerleave', onPointerGone)
    document.addEventListener('visibilitychange', wake)
    darkScheme.addEventListener('change', onSchemeChange)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerGone)
      window.removeEventListener('pointercancel', onPointerGone)
      document.documentElement.removeEventListener('pointerleave', onPointerGone)
      document.removeEventListener('visibilitychange', wake)
      darkScheme.removeEventListener('change', onSchemeChange)
    }
  }, [])

  return <canvas ref={ref} className="dot-grid" aria-hidden="true" />
}

export default DotGrid
