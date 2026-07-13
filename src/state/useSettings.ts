import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Mode, Units } from '@/types/domain'

export type Theme = 'blueprint' | 'swiss' | 'heritage' | 'fia'

interface SettingsState {
  mode: Mode
  units: Units
  theme: Theme
  setMode: (m: Mode) => void
  setUnits: (u: Units) => void
  setTheme: (t: Theme) => void
  toggleMode: () => void
}

/** Global state: kart mode, display units, visual theme. Read via selectors. */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      mode: 'single',
      units: 'kmh',
      theme: 'blueprint',
      setMode: (mode) => set({ mode }),
      setUnits: (units) => set({ units }),
      setTheme: (theme) => set({ theme }),
      toggleMode: () => set((s) => ({ mode: s.mode === 'single' ? 'shifter' : 'single' })),
    }),
    { name: 'karting-coach-settings' },
  ),
)
