import type { ReactNode } from 'react'
import { TopBar } from './TopBar'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 lg:px-8">{children}</main>
      <footer className="border-t border-line px-4 py-4 text-center text-xs text-ink-faint">
        Karting Coach · illustrative telemetry for training — real track behaviour varies with
        kart, tyres, weather and setup.
      </footer>
    </div>
  )
}
