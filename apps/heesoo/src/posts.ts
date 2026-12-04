export type Post = {
  slug: string
  title: string
  date: string
  description: string
  body: string
}

// vite.config.ts 의 markdownPosts 플러그인이 posts/*.md 를 이 모양으로 바꿔 준다.
type PostFile = { data: Record<string, unknown>; body: string }

// 파일 이름이 곧 글 주소(slug)다.
const files = import.meta.glob<PostFile>('../posts/*.md', { import: 'default', eager: true })

function toPost(path: string, { data, body }: PostFile): Post {
  // macOS는 한글 파일 이름을 자모가 분리된 형태(NFD)로 줄 수 있어서 NFC로 맞춘다.
  const slug = path.split('/').pop()!.replace(/\.md$/, '').normalize('NFC')

  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? '').slice(0, 10),
    description: String(data.description ?? ''),
    body,
  }
}

export const posts: Post[] = Object.entries(files)
  .map(([path, file]) => toPost(path, file))
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))

export function findPost(slug: string | undefined): Post | undefined {
  const wanted = slug?.normalize('NFC')
  return posts.find((post) => post.slug === wanted)
}
