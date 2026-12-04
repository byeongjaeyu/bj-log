import { useEffect, useRef, useState, type ReactNode } from 'react'

// 디자인 툴에서 레이어를 선택했을 때처럼 테두리·모서리 핸들·크기 표시를 두른다.
// 크기 표시는 장식용 숫자가 아니라 이 요소의 실제 화면 크기(px)다. 창 크기를 바꾸면 같이 바뀐다.
function Selected({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [size, setSize] = useState('')

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new ResizeObserver(() => {
      const { width, height } = element.getBoundingClientRect()
      setSize(`${Math.round(width)} × ${Math.round(height)}`)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <span className="selected" ref={ref}>
      {children}
      <span className="selection" aria-hidden="true">
        <span className="handle handle-tl" />
        <span className="handle handle-tr" />
        <span className="handle handle-bl" />
        <span className="handle handle-br" />
        {size && <span className="size-chip">{size}</span>}
      </span>
    </span>
  )
}

export default Selected
