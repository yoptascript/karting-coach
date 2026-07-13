import { useSettings } from '@/state/useSettings'
import type { Theme } from '@/state/useSettings'
import { SegmentedControl } from '@/components/ui/SegmentedControl'

const OPTIONS: { value: Theme; label: string }[] = [
  { value: 'blueprint', label: 'Blueprint' },
  { value: 'swiss', label: 'Swiss' },
  { value: 'heritage', label: 'Heritage' },
  { value: 'fia', label: 'FIA' },
]

export function ThemeSwitcher() {
  const theme = useSettings((s) => s.theme)
  const setTheme = useSettings((s) => s.setTheme)
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-[10px] uppercase tracking-widest text-ink-faint md:inline">
        Look
      </span>
      <SegmentedControl<Theme>
        options={OPTIONS}
        value={theme}
        onChange={setTheme}
        size="sm"
      />
    </div>
  )
}
