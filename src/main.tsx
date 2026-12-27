import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import App from './App.tsx'
import './styles.css'

const admin = /^\/admin-console\/?$/.test(location.pathname)
const AdminConsole = lazy(() => import('./admin/Console'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {admin
      ? <Suspense fallback={<p role="status">Loading reports…</p>}><AdminConsole/></Suspense>
      : <App />}
  </StrictMode>,
)
