import { Link, useLocation } from 'react-router-dom'
import { ModeToggle } from './ModeToggle'
import { UnitsToggle } from './UnitsToggle'
import { ThemeSwitcher } from './ThemeSwitcher'
import { cn } from '@/components/ui/cn'

const nav = [
  { to: '/', label: 'Tracks' },
  { to: '/quiz', label: 'Quiz' },
]

export function TopBar() {
  const { pathname } = useLocation()
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-lg tracking-widest text-speed">
            KARTING<span className="text-ink">COACH</span>
          </span>
        </Link>
        <nav className="ml-2 flex gap-1">
          {nav.map((n) => {
            const active = n.to === '/' ? pathname === '/' : pathname.startsWith(n.to)
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm transition',
                  active ? 'bg-surface-2 text-ink' : 'text-ink-dim hover:text-ink',
                )}
              >
                {n.label}
              </Link>
            )
          })}
        </nav>
        <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-2">
          <ThemeSwitcher />
          <ModeToggle />
          <UnitsToggle />
        </div>
      </div>
    </header>
  )
}
