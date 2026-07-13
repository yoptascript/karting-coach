import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { useSettings } from '@/state/useSettings'
import { HomePage } from '@/pages/HomePage'
import { TrackLabPage } from '@/pages/TrackLabPage'
import { QuizPage } from '@/pages/QuizPage'
import { NotFound } from '@/pages/NotFound'

export default function App() {
  const theme = useSettings((s) => s.theme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/track/:id" element={<TrackLabPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  )
}
