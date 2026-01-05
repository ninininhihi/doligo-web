import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

async function enableMocking() {
  // VITE_ENABLE_MSW가 'false'라고 명시되어 있지 않으면 기본적으로 MSW를 켭니다.
  // 포트폴리오 시연을 위해 기본값을 true로 설정합니다.
  if (import.meta.env.VITE_ENABLE_MSW === 'false') {
    return;
  }

  const { worker } = await import('./mocks/browser');

  // onUnhandledRequest: 'bypass' -> 핸들러에 없는 요청은 그냥 통과시킴 (이미지 등)
  return worker.start({
    onUnhandledRequest: 'bypass',
  });
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
});
