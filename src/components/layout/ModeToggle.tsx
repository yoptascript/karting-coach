import { useSettings } from '@/state/useSettings'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import type { Mode } from '@/types/domain'

export function ModeToggle() {
  const mode = useSettings((s) => s.mode)
  const setMode = useSettings((s) => s.setMode)
  return (
    <SegmentedControl<Mode>
      options={[
        { value: 'single', label: 'Single-speed' },
        { value: 'shifter', label: 'Shifter' },
      ]}
      value={mode}
      onChange={setMode}
      size="sm"
      ariaLabel="Kart type"
    />
  )
}
