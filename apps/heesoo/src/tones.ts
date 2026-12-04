import type { CSSProperties } from 'react'

// 지면 색(ground)과 그 위에 찍히는 망점 색(ink)의 짝.
// 글자는 늘 먹색이라, 점이 부풀어 글자 밑을 덮어도 읽힌다. (네 색 모두 먹색과 대비 6:1 이상)
export const TONES = {
  lemon: { ground: '#ffd43b', ink: '#ff6a55' },
  coral: { ground: '#ff6a55', ink: '#ffd43b' },
  mint: { ground: '#5fe0a8', ink: '#b7a2ff' },
  lilac: { ground: '#b7a2ff', ink: '#5fe0a8' },
}

export type Tone = keyof typeof TONES

const TONE_NAMES = Object.keys(TONES) as Tone[]

// 글마다 색을 하나 정한다. 주소(slug)로 정하므로 목록과 글 화면에서 늘 같은 색이 나온다.
export function toneOf(slug: string): Tone {
  let sum = 0
  for (const char of slug) sum += char.codePointAt(0)!
  return TONE_NAMES[sum % TONE_NAMES.length]
}

// 요소에 그 색을 입힌다. CSS 에서는 var(--tone) 으로 쓴다.
export function toneStyle(tone: Tone) {
  return { '--tone': TONES[tone].ground } as CSSProperties
}
