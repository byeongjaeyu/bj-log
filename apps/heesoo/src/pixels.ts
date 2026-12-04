// 희수와 보리의 도트 그림. 게임 「희수와 보리의 대모험」(heesoo_bori 저장소의 src/draw/sprites.js)에
// 있는 그림을 그대로 옮겨 왔다. 글자 하나가 칸 하나이고, '.' 은 빈칸이다.

// 글자 → 색
export const PALETTE: Record<string, string> = {
  K: '#2b1b24', // 테두리
  C: '#8d939e', // 모자
  c: '#6a707c',
  N: '#2e3a5c',
  H: '#2a1c1c', // 머리카락
  S: '#ffdcc2', // 살
  E: '#1b1418', // 눈
  e: '#ffffff',
  B: '#ff9fa8', // 볼
  M: '#d0606a', // 입
  W: '#f7f3ea', // 옷
  w: '#d8d1c3',
  Z: '#3a3440', // 가방 끈
  G: '#b9c0cc',
  P: '#3b3f58', // 바지
  O: '#ffffff', // 신발
  q: '#f28cc0', // 휴대폰
  j: '#6a6f7c',
  F: '#d9822b', // 보리 털
  f: '#9c5418',
  Y: '#f6e3c4',
  m: '#fbeedd',
  T: '#ff7b8a', // 보리 혀
}

const HEAD = [
  '....KKKKKK....',
  '..KKCCCCCCKK..',
  '.KCCCCCCCCCCK.',
  '.KCCCCNNCCCCK.',
  'KCCCCCCCCCCCCK',
  'KccccccccccccK',
  'KHHSSSSSSSSHHK',
  'KHSSSSSSSSSSHK',
  'KHSSESSSSESSHK',
  'KHSSESSSSESSHK',
  'KHSBSSSSSSBSHK',
  '.KHSSSSMSSSHK.',
]

const LEGS = ['...KPPKKPPK...', '...KPPKKPPK...', '...KOOKKOOK...']

// 희수 얼굴만 (파비콘과 같은 그림)
export const HEESOO_FACE = HEAD

// 서 있는 희수
export const HEESOO = [
  ...HEAD,
  '.KHWWWZZWWWHK.',
  'KHWWWWZZWWGWHK',
  'KHWWWWZWWGWWHK',
  'KHWWWWZWGWWWHK',
  'KSwWWWZGWWWwSK',
  '.KKwwwwwwwwKK.',
  ...LEGS,
]

// 휴대폰을 들여다보는 희수 (길을 잃었을 때)
export const HEESOO_PHONE = [
  ...HEAD,
  '.KHWWWZZWWWHK.',
  'KHWWWqqqqWGWHK',
  'KHWWWqjqqGWWHK',
  'KHWWSqqqqSWWHK',
  'KHwWWWZGWWWwHK',
  '.KKwwwwwwwwKK.',
  ...LEGS,
]

// 앉아 있는 보리
export const BORI = [
  '.KK......KK.',
  'KfFK....KFfK',
  'KFFFKKKKFFFK',
  'KFFFFFFFFFFK',
  'KFeEFFFFeEFK',
  'KFEEFFFFEEFK',
  'KFFFFKKFFFFK',
  '.KFFmmmmFFK.',
  '..KYYYYYYK..',
  '..KYYYYYYK..',
  '..KFK..KFK..',
  '..KKK..KKK..',
]

// 혀를 내민 보리
export const BORI_TONGUE = [
  ...BORI.slice(0, 7),
  '.KFFmTTmFFK.',
  '..KYYTTYYK..',
  ...BORI.slice(9),
]
