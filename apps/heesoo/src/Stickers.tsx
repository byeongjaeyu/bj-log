// 첫 화면에 붙는 스티커 두 장. 흰 테두리를 두른 칼선 스티커처럼 그린다.
// 그림은 120×120 칸에 맞춰 직접 그린 것이다. 색은 지면(파스텔 핑크)에 어울리게 골랐다.

const LINE = '#14151a' // 먹색 선
const BLUSH = '#ffb3cf' // 볼, 귀 안쪽

// 강아지: 처진 귀, 한쪽 눈의 얼룩, 내민 혀.
export function DogSticker() {
  const ear = 'M35 37C18 34 10 56 19 78c4 9 15 6 17-6 2-12 5-24-1-35Z'
  return (
    <svg viewBox="0 0 120 120">
      {/* 흰 테두리 */}
      <g fill="#fff" stroke="#fff" strokeWidth="14" strokeLinejoin="round">
        <path d={ear} />
        <path d={ear} transform="translate(120 0) scale(-1 1)" />
        <ellipse cx="60" cy="64" rx="34" ry="31" />
      </g>

      <g stroke={LINE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="60" cy="64" rx="34" ry="31" fill="#fff6e6" />
        <path d={ear} fill="#d9a066" />
        <path d={ear} fill="#d9a066" transform="translate(120 0) scale(-1 1)" />
      </g>

      <ellipse cx="45" cy="58" rx="11" ry="12" fill="#f2c58f" />
      <ellipse cx="60" cy="77" rx="14" ry="11" fill="#fff" />
      <ellipse cx="37" cy="74" rx="5" ry="3.2" fill={BLUSH} />
      <ellipse cx="83" cy="74" rx="5" ry="3.2" fill={BLUSH} />

      <circle cx="46" cy="60" r="4.2" fill={LINE} />
      <circle cx="74" cy="60" r="4.2" fill={LINE} />
      <circle cx="47.4" cy="58.6" r="1.3" fill="#fff" />
      <circle cx="75.4" cy="58.6" r="1.3" fill="#fff" />

      <path d="M56.5 80.5q3.5 9 7 0Z" fill="#ff8fb0" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="60" cy="70.5" rx="5" ry="3.6" fill={LINE} />
      <path
        d="M60 74v5M60 79c-2 4-8 4-9 0M60 79c2 4 8 4 9 0"
        fill="none"
        stroke={LINE}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

// 토끼: 긴 귀 한쪽이 살짝 기울었다.
export function RabbitSticker() {
  return (
    <svg viewBox="0 0 120 120">
      {/* 흰 테두리 */}
      <g fill="#fff" stroke="#fff" strokeWidth="14" strokeLinejoin="round">
        <ellipse cx="46" cy="36" rx="10" ry="26" transform="rotate(-9 46 36)" />
        <ellipse cx="76" cy="38" rx="10" ry="26" transform="rotate(20 76 38)" />
        <ellipse cx="60" cy="78" rx="32" ry="26" />
      </g>

      <g fill="#fff" stroke={LINE} strokeWidth="3" strokeLinejoin="round">
        <ellipse cx="46" cy="36" rx="10" ry="26" transform="rotate(-9 46 36)" />
        <ellipse cx="76" cy="38" rx="10" ry="26" transform="rotate(20 76 38)" />
      </g>
      <ellipse cx="46" cy="37" rx="4.5" ry="17" fill={BLUSH} transform="rotate(-9 46 36)" />
      <ellipse cx="76" cy="39" rx="4.5" ry="17" fill={BLUSH} transform="rotate(20 76 38)" />
      <ellipse cx="60" cy="78" rx="32" ry="26" fill="#fff" stroke={LINE} strokeWidth="3" />

      <ellipse cx="38" cy="86" rx="6" ry="3.8" fill={BLUSH} />
      <ellipse cx="82" cy="86" rx="6" ry="3.8" fill={BLUSH} />

      <circle cx="47" cy="76" r="4" fill={LINE} />
      <circle cx="73" cy="76" r="4" fill={LINE} />
      <circle cx="48.3" cy="74.7" r="1.2" fill="#fff" />
      <circle cx="74.3" cy="74.7" r="1.2" fill="#fff" />

      <path d="M57 82.5h6l-3 3.4Z" fill="#ff7fa8" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
      <path
        d="M60 86v2.6M60 88.6c-2 3-6 3-7 .4M60 88.6c2 3 6 3 7 .4"
        fill="none"
        stroke={LINE}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}
