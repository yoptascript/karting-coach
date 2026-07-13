import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { useSettings } from '@/state/useSettings'
import { HomePage } from '@/pages/HomePage'

// Split the heavier routes out of the initial bundle: the track lab pulls in
// recharts, the quiz pulls in the full question/track-map stack. The landing
// page stays eager so first paint is immediate.
const TrackLabPage = lazy(() =>
  import('@/pages/TrackLabPage').then((m) => ({ default: m.TrackLabPage })),
)
const QuizPage = lazy(() =>
  import('@/pages/QuizPage').then((m) => ({ default: m.QuizPage })),
)
const NotFound = lazy(() =>
  import('@/pages/NotFound').then((m) => ({ default: m.NotFound })),
)

function RouteFallback() {
  return (
    <div className="grid min-h-[40vh] place-items-center text-sm text-ink-dim">
      Loading…
    </div>
  )
}

export default function App() {
  const theme = useSettings((s) => s.theme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <AppShell>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/track/:id" element={<TrackLabPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </AppShell>
  )
}
