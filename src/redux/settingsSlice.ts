import { createSettingsSlice } from '@rific/core'

export type SettingsState = {
  // Tones the theme's palette with auto-paper's getChalkboardColor (Theme.tsx passes it to
  // Provider's paletteTone): marker colors in light mode, chalk in dark. The auto-paper demo's
  // Palette Tone switch sets it.
  chalkboard: boolean
  debug: boolean
}

export const defaultSettingsState: SettingsState = {
  chalkboard: false,
  debug: false
}

// Built the same way as the @rific slices mounted next to it in store.ts: a setX action per field
// (settings/setDebug), initialize(state) to replace the whole slice (initialize(defaultSettingsState)
// to reset), and a REHYDRATE backfill so a field added here later comes back as its default, not
// undefined, for a blob persisted before it existed. That backfill reads the persisted payload's
// `settings` key, so the slice has to stay mounted under `settings` in store.ts.
const slice = createSettingsSlice<SettingsState>('settings', { initialState: defaultSettingsState })

export const settingsActions = slice.actions
export default slice.reducer
