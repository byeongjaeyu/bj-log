import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'

// GitHub Pages는 /heesoo/어떤-글 같은 주소를 새로고침하면 루트 404.html을 내려준다.
// 404.html이 원래 주소를 sessionStorage에 넣고 /heesoo/로 보내면, 여기서 그 주소를 복원한다.
const redirectKey = `spa-redirect:${import.meta.env.BASE_URL}`
const redirected = sessionStorage.getItem(redirectKey)
if (redirected) {
  sessionStorage.removeItem(redirectKey)
  history.replaceState(null, '', redirected)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
