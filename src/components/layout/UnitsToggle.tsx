import { useSettings } from '@/state/useSettings'
import { Toggle } from '@/components/ui/Toggle'

export function UnitsToggle() {
  const units = useSettings((s) => s.units)
  const setUnits = useSettings((s) => s.setUnits)
  return (
    <Toggle
      options={['km/h', 'mph']}
      value={units === 'mph'}
      onChange={(v) => setUnits(v ? 'mph' : 'kmh')}
    />
  )
}
