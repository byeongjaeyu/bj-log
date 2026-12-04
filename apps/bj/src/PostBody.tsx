import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// 마크다운 렌더러는 용량이 커서 글 화면에 들어갈 때만 따로 불러온다 (App.tsx 의 lazy).
// react-markdown은 글 안의 HTML 태그를 실행하지 않고 글자로만 보여준다.
function PostBody({ body }: { body: string }) {
  return <Markdown remarkPlugins={[remarkGfm]}>{body}</Markdown>
}

export default PostBody
