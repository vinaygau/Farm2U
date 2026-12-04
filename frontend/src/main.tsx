import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './mobile.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<div role="status" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, color: '#166534', fontWeight: 700 }}>Loading Farm Fresh Direct…</div>}>
      <App />
    </Suspense>
  </StrictMode>,
)
