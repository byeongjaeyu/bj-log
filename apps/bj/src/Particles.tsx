import { useEffect, useRef } from 'react'

// 화면 뒤에 깔리는 입자 배경.
// 평소에는 희미한 점이고, 커서가 지나가면 그 주변 입자가 색을 띠며 커진다.
// 커서가 멈추거나 화면을 벗어나면 다시 가라앉는다.

const COLORS = ['57,146,255', '107,217,104', '254,204,27', '216,59,210', '244,66,80']
const REACH = 240 // 커서가 입자를 깨우는 거리(px)
const IDLE_MS = 900 // 커서가 이만큼 멈춰 있으면 입자가 가라앉기 시작한다

type Particle = {
  x: number
  y: number
  size: number
  alpha: number
  color: string
  energy: number
}

function Particles() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let particles: Particle[] = []
    let width = 0
    let height = 0
    let frame = 0
    let pointerX = -9999
    let pointerY = -9999
    let lastMove = 0
    let presence = 0 // 커서 주변에 번지는 빛의 세기(0~1)
    // 처음 한 번, 빛이 왼쪽에서 오른쪽으로 훑고 지나간다.
    let sweepStart = reducedMotion.matches ? -1 : performance.now()

    function scatter() {
      const count = Math.round((width * height) / 650)
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 0.6 + Math.random() ** 3 * 1.9,
        alpha: 0.12 + Math.random() * 0.38,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        energy: 0,
      }))
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const nextWidth = window.innerWidth
      const nextHeight = window.innerHeight
      // 모바일에서 주소창이 접히며 높이만 바뀔 때는 입자를 다시 뿌리지 않는다.
      const widthChanged = nextWidth !== width
      const grewTaller = nextHeight > height
      width = nextWidth
      height = Math.max(height, nextHeight)
      canvas!.width = width * ratio
      canvas!.height = height * ratio
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (widthChanged || grewTaller || particles.length === 0) scatter()
      draw(performance.now())
    }

    // 한 장을 그리고, 아직 빛나는 입자가 있으면 true 를 돌려준다.
    function draw(now: number) {
      context!.clearRect(0, 0, width, height)

      const pointerActive = now - lastMove < IDLE_MS
      const sweepX = sweepStart < 0 ? null : ((now - sweepStart) / 1400) * (width + 400) - 200
      if (sweepX !== null && sweepX > width + 200) sweepStart = -1

      let lit = sweepStart >= 0

      // 커서 자리에 옅은 빛을 깐다. 커서가 움직이는 동안 밝아지고 멈추면 사라진다.
      presence += ((pointerActive ? 1 : 0) - presence) * (pointerActive ? 0.12 : 0.05)
      if (presence > 0.01) {
        lit = true
        const glow = context!.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, REACH)
        glow.addColorStop(0, `rgba(120,170,255,${0.13 * presence})`)
        glow.addColorStop(1, 'rgba(120,170,255,0)')
        context!.fillStyle = glow
        context!.fillRect(pointerX - REACH, pointerY - REACH, REACH * 2, REACH * 2)
      }

      for (const particle of particles) {
        let target = 0
        if (pointerActive) {
          const distance = Math.hypot(particle.x - pointerX, particle.y - pointerY)
          if (distance < REACH) target = (1 - distance / REACH) ** 1.5
        }
        if (sweepX !== null) {
          const distance = Math.abs(particle.x - sweepX)
          if (distance < 160) target = Math.max(target, (1 - distance / 160) * 0.8)
        }

        // 빨리 켜지고 천천히 꺼진다.
        particle.energy += (target - particle.energy) * (target > particle.energy ? 0.28 : 0.05)
        if (particle.energy < 0.004) particle.energy = 0
        else lit = true

        const energy = particle.energy
        const radius = particle.size * (1 + energy * 2.2)
        if (energy > 0) {
          // 빛 번짐: 입자보다 큰 옅은 원을 먼저 깐다.
          context!.fillStyle = `rgba(${particle.color},${energy * 0.16})`
          context!.beginPath()
          context!.arc(particle.x, particle.y, radius * 3.2, 0, Math.PI * 2)
          context!.fill()
          context!.fillStyle = `rgba(${particle.color},${Math.min(1, particle.alpha + energy)})`
        } else {
          context!.fillStyle = `rgba(222,226,230,${particle.alpha})`
        }
        context!.beginPath()
        context!.arc(particle.x, particle.y, radius, 0, Math.PI * 2)
        context!.fill()
      }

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

    resize()
    wake()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerGone)
    window.addEventListener('pointercancel', onPointerGone)
    document.documentElement.addEventListener('pointerleave', onPointerGone)
    document.addEventListener('visibilitychange', wake)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerGone)
      window.removeEventListener('pointercancel', onPointerGone)
      document.documentElement.removeEventListener('pointerleave', onPointerGone)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])

  return <canvas ref={ref} className="particles" aria-hidden="true" />
}

export default Particles
