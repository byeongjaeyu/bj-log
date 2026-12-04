import { useEffect, useRef } from 'react'

// 화면 뒤에 깔리는 입자 배경.
// 아주 잔 먼지 같은 점들이 깔려 있고, 그 사이로 잔 점들이 모여 만든 길 세 줄이 굽이쳐 지나간다.
// 커서가 지나가면 그 주변 점들이 색을 띠며 밝아지고, 길 위의 점들이 길을 따라 흐른다.
// 커서가 멈추거나 화면을 벗어나면 다시 가라앉는다. 스크롤하면 길 위의 점들이 조금씩 밀린다.

const COLORS = ['57,146,255', '107,217,104', '254,204,27', '216,59,210', '244,66,80']
const REACH = 200 // 커서가 점을 깨우는 거리(px)
const IDLE_MS = 900 // 커서가 이만큼 멈춰 있으면 점이 가라앉기 시작한다
const DRAW_IN_MS = 1800 // 처음 열릴 때 길이 왼쪽에서 오른쪽으로 그려지는 시간
const FLOW_SPEED = 26 // 커서가 움직이는 동안 길 위의 점이 흐르는 속도(px/초)
const MARGIN = 60 // 길은 화면 양옆으로 이만큼 더 나가서 시작하고 끝난다

// 길 하나: color 색, y 화면 높이에서의 기준 위치(0~1),
// waves 굽이 [크기(높이 대비), 화면 너비 안에서 굽이치는 횟수, 시작 위상] 들의 합,
// spread 길의 폭(px), density 화면 너비 1px 당 점 개수.
const PATHS = [
  { color: '244,66,80', y: 0.6, waves: [[0.15, 0.9, 0.4], [0.045, 2.3, 1.7]], spread: 26, density: 3.4 },
  { color: '107,217,104', y: 0.33, waves: [[0.1, 0.7, 2.6], [0.035, 1.9, 0.3]], spread: 18, density: 2.2 },
  { color: '57,146,255', y: 0.86, waves: [[0.06, 1.2, 4.1], [0.025, 3.1, 0]], spread: 14, density: 1.8 },
]

type Path = (typeof PATHS)[number]

// 점 묶음. 값은 점마다 같은 자리에 들어 있다.
type Trail = {
  path: Path
  count: number
  along: Float32Array // 길을 따라 어디쯤인가(0~1)
  across: Float32Array // 길 가운데에서 얼마나 벗어났나(-1~1)
  size: Float32Array
  alpha: Float32Array
  energy: Float32Array
}

function Particles() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    // 먼지는 움직이지 않으므로 한 번만 그려 두고 매번 그 그림을 붙인다.
    const dustImage = document.createElement('canvas')
    let dustX = new Float32Array(0)
    let dustY = new Float32Array(0)
    let dustEnergy = new Float32Array(0)
    let dustColor = new Uint8Array(0)
    let trails: Trail[] = []
    // 길 위의 점을 그릴 때 잠깐 쓰는 자리 값. 길마다 다시 쓴다.
    let trailX = new Float32Array(0)
    let trailY = new Float32Array(0)
    let trailShown = new Float32Array(0)
    let ratio = 1
    let width = 0
    let height = 0
    let frame = 0
    let lastFrame = 0
    let pointerX = -9999
    let pointerY = -9999
    let lastMove = 0
    let presence = 0 // 커서가 움직이고 있는 정도(0~1). 빛과 흐름의 세기가 된다.
    let flow = 0 // 길 위의 점들이 흘러간 거리(px)
    let startedAt = performance.now()

    function pathY(path: Path, u: number) {
      let y = path.y
      for (const [size, turns, phase] of path.waves) y += size * Math.sin(u * Math.PI * 2 * turns + phase)
      return y * height
    }

    function scatter() {
      // 먼지: 아주 작은 점. 드문드문 조금 더 밝은 점이 섞인다.
      const dustCount = Math.round((width * height) / 170)
      dustX = new Float32Array(dustCount)
      dustY = new Float32Array(dustCount)
      dustEnergy = new Float32Array(dustCount)
      dustColor = new Uint8Array(dustCount)

      dustImage.width = Math.round(width * ratio)
      dustImage.height = Math.round(height * ratio)
      const dust = dustImage.getContext('2d')!
      dust.setTransform(ratio, 0, 0, ratio, 0, 0)
      dust.fillStyle = 'rgb(222,226,230)'
      for (let i = 0; i < dustCount; i++) {
        const x = Math.random() * width
        const y = Math.random() * height
        const size = 0.5 + Math.random() ** 4 * 0.9
        dustX[i] = x
        dustY[i] = y
        dustColor[i] = Math.floor(Math.random() * COLORS.length)
        dust.globalAlpha = 0.07 + Math.random() ** 2 * 0.3
        dust.fillRect(x, y, size, size)
      }

      // 길: 가운데에 점이 몰리고 가장자리로 갈수록 성기다.
      trails = PATHS.map((path) => {
        const count = Math.round(width * path.density)
        const trail: Trail = {
          path,
          count,
          along: new Float32Array(count),
          across: new Float32Array(count),
          size: new Float32Array(count),
          alpha: new Float32Array(count),
          energy: new Float32Array(count),
        }
        for (let i = 0; i < count; i++) {
          // 난수 셋을 더하면 가운데에 몰린다.
          const across = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
          const nearness = 1 - Math.abs(across)
          trail.along[i] = Math.random()
          trail.across[i] = across
          trail.size[i] = 0.55 + Math.random() ** 3 * 0.75
          trail.alpha[i] = 0.1 + nearness ** 1.6 * 0.6 * (0.5 + Math.random() * 0.5)
        }
        return trail
      })
    }

    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      const nextWidth = window.innerWidth
      const nextHeight = window.innerHeight
      // 모바일에서 주소창이 접히며 높이만 바뀔 때는 점을 다시 뿌리지 않는다.
      const widthChanged = nextWidth !== width
      const grewTaller = nextHeight > height
      width = nextWidth
      height = widthChanged ? nextHeight : Math.max(height, nextHeight)
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      // 주소창이 다시 나와 화면이 낮아져도 그림이 눌리지 않게 높이를 직접 정한다.
      canvas!.style.height = `${height}px`
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (widthChanged || grewTaller || trails.length === 0) scatter()
      draw(performance.now())
    }

    // 커서와의 거리로 점이 얼마나 깨어나야 하는지(0~1) 구한다.
    function wakeAt(x: number, y: number) {
      const dx = x - pointerX
      if (dx > REACH || dx < -REACH) return 0
      const dy = y - pointerY
      if (dy > REACH || dy < -REACH) return 0
      const distance = Math.hypot(dx, dy)
      return distance < REACH ? (1 - distance / REACH) ** 1.5 : 0
    }

    // 빨리 켜지고 천천히 꺼진다.
    function ease(value: number, target: number) {
      const next = value + (target - value) * (target > value ? 0.28 : 0.05)
      return next < 0.004 ? 0 : next
    }

    // 한 장을 그리고, 아직 움직이는 것이 있으면 true 를 돌려준다.
    function draw(now: number) {
      context!.clearRect(0, 0, width, height)

      const still = reducedMotion.matches
      const pointerActive = !still && now - lastMove < IDLE_MS
      const drawIn = still ? 1 : Math.min(1, (now - startedAt) / DRAW_IN_MS)
      const elapsed = lastFrame ? Math.min(50, now - lastFrame) : 0
      lastFrame = now

      presence += ((pointerActive ? 1 : 0) - presence) * (pointerActive ? 0.12 : 0.05)
      if (presence < 0.01) presence = 0
      flow += presence * FLOW_SPEED * (elapsed / 1000)

      let moving = drawIn < 1 || presence > 0 || pointerActive

      // 커서 자리에 옅은 빛을 깐다.
      if (presence > 0) {
        const glow = context!.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, REACH)
        glow.addColorStop(0, `rgba(120,170,255,${0.07 * presence})`)
        glow.addColorStop(1, 'rgba(120,170,255,0)')
        context!.fillStyle = glow
        context!.fillRect(pointerX - REACH, pointerY - REACH, REACH * 2, REACH * 2)
      }

      // 먼지
      context!.globalAlpha = Math.min(1, drawIn * 2)
      context!.drawImage(dustImage, 0, 0, width, height)
      for (let i = 0; i < dustX.length; i++) {
        const target = pointerActive ? wakeAt(dustX[i], dustY[i]) : 0
        if (target === 0 && dustEnergy[i] === 0) continue
        const energy = ease(dustEnergy[i], target)
        dustEnergy[i] = energy
        if (energy === 0) continue
        moving = true
        const size = 0.9 + energy * 1.1
        context!.globalAlpha = Math.min(1, 0.25 + energy)
        context!.fillStyle = `rgb(${COLORS[dustColor[i]]})`
        context!.fillRect(dustX[i] - size / 2, dustY[i] - size / 2, size, size)
      }

      // 길. 스크롤한 만큼도 점이 길을 따라 밀린다.
      const span = width + MARGIN * 2
      const shift = (flow + window.scrollY * 0.25) / span
      for (const trail of trails) {
        const { path, along, across, size, alpha, energy } = trail
        const { count } = trail

        // 먼저 점마다 자리를 구하고 커서에 깨어난 정도를 갱신한다.
        if (trailX.length < count) {
          trailX = new Float32Array(count)
          trailY = new Float32Array(count)
          trailShown = new Float32Array(count)
        }
        for (let i = 0; i < count; i++) {
          const u = (along[i] + shift) % 1
          // 처음에는 왼쪽부터 길이 그려진다.
          trailShown[i] = drawIn < 1 ? Math.min(1, Math.max(0, (drawIn * 1.2 - u) / 0.2)) : 1
          const x = u * span - MARGIN
          // 길의 폭은 굽이마다 넓어졌다 좁아졌다 한다.
          const spread = path.spread * (0.45 + 0.55 * Math.sin(u * Math.PI * 2 * 1.3 + path.y * 9) ** 2)
          const y = pathY(path, u) + across[i] * spread
          trailX[i] = x
          trailY[i] = y

          const target = pointerActive ? wakeAt(x, y) : 0
          if (target === 0 && energy[i] === 0) continue
          energy[i] = ease(energy[i], target)
          if (energy[i] > 0) moving = true
        }

        // 색 점을 먼저, 밝은 흰 점(길 한가운데나 커서로 깨어난 점)을 그 위에 그린다.
        for (const hot of [false, true]) {
          context!.fillStyle = hot ? 'rgb(255,244,240)' : `rgb(${path.color})`
          for (let i = 0; i < count; i++) {
            const shown = trailShown[i]
            if (shown === 0) continue
            const lit = energy[i]
            const isHot = Math.abs(across[i]) < 0.13 || lit > 0.55
            if (isHot !== hot) continue

            const side = size[i] * (1 + lit * 0.9)
            context!.globalAlpha = Math.min(1, alpha[i] + lit * 0.7) * shown
            context!.fillRect(trailX[i] - side / 2, trailY[i] - side / 2, side, side)
          }
        }
      }
      context!.globalAlpha = 1

      return moving
    }

    function loop(now: number) {
      if (draw(now)) {
        frame = requestAnimationFrame(loop)
      } else {
        frame = 0
        lastFrame = 0
      }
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

    // 스크롤하면 길 위의 점이 밀리므로 다시 그린다.
    function onScroll() {
      if (!frame && !reducedMotion.matches) draw(performance.now())
    }

    startedAt = performance.now()
    resize()
    wake()

    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerGone)
    window.addEventListener('pointercancel', onPointerGone)
    document.documentElement.addEventListener('pointerleave', onPointerGone)
    document.addEventListener('visibilitychange', wake)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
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
