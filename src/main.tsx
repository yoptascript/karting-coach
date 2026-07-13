import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

// Apply the persisted theme before first paint to avoid a flash.
try {
  const raw = localStorage.getItem('karting-coach-settings')
  const theme = raw ? (JSON.parse(raw)?.state?.theme as string | undefined) : undefined
  document.documentElement.dataset.theme = theme ?? 'blueprint'
} catch {
  document.documentElement.dataset.theme = 'blueprint'
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
