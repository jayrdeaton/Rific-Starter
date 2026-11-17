import settingsReducer, { defaultSettingsState, settingsActions, type SettingsState } from '../../redux/settingsSlice'

describe('settingsSlice', () => {
  describe('initial state', () => {
    it('sets debug to false', () => {
      expect(settingsReducer(undefined, { type: '@@INIT' }).debug).toBe(false)
    })

    it('sets chalkboard to false, so the palette starts untoned', () => {
      expect(settingsReducer(undefined, { type: '@@INIT' }).chalkboard).toBe(false)
    })

    it('matches defaultSettingsState', () => {
      expect(settingsReducer(undefined, { type: '@@INIT' })).toEqual(defaultSettingsState)
    })
  })

  describe('setDebug', () => {
    it('sets debug to true', () => {
      const state = settingsReducer(defaultSettingsState, settingsActions.setDebug(true))
      expect(state.debug).toBe(true)
    })

    it('sets debug back to false', () => {
      const modified: SettingsState = { ...defaultSettingsState, debug: true }
      const state = settingsReducer(modified, settingsActions.setDebug(false))
      expect(state.debug).toBe(false)
    })
  })

  describe('setChalkboard', () => {
    it('turns the chalkboard tone on and leaves debug alone', () => {
      const state = settingsReducer(defaultSettingsState, settingsActions.setChalkboard(true))
      expect(state).toEqual({ ...defaultSettingsState, chalkboard: true })
    })
  })

  describe('initialize', () => {
    it('replaces the whole slice', () => {
      const state = settingsReducer(defaultSettingsState, settingsActions.initialize({ chalkboard: true, debug: true }))
      expect(state).toEqual({ chalkboard: true, debug: true })
    })

    it('resets to defaults when given defaultSettingsState', () => {
      const modified: SettingsState = { chalkboard: true, debug: true }
      const state = settingsReducer(modified, settingsActions.initialize(defaultSettingsState))
      expect(state).toEqual(defaultSettingsState)
    })
  })

  describe('REHYDRATE', () => {
    it('backfills fields missing from an older persisted blob', () => {
      const state = settingsReducer(undefined, { type: 'persist/REHYDRATE', payload: { settings: {} } } as never)
      expect(state).toEqual(defaultSettingsState)
    })

    it('keeps the persisted values it does find', () => {
      const state = settingsReducer(undefined, { type: 'persist/REHYDRATE', payload: { settings: { debug: true } } } as never)
      expect(state.debug).toBe(true)
    })

    // A blob persisted before chalkboard existed comes back with it at its default, not undefined
    it('backfills chalkboard for a blob that only has debug', () => {
      const state = settingsReducer(undefined, { type: 'persist/REHYDRATE', payload: { settings: { debug: true } } } as never)
      expect(state).toEqual({ chalkboard: false, debug: true })
    })

    // redux-persist's default autoMergeLevel1 only hard-replaces a slice the reducer left untouched
    // on REHYDRATE, so returning a new object is what lets the backfill above survive.
    it('returns a new object, so redux-persist keeps the backfilled state', () => {
      const before = settingsReducer(undefined, { type: '@@INIT' })
      const after = settingsReducer(before, { type: 'persist/REHYDRATE', payload: { settings: {} } } as never)
      expect(after).not.toBe(before)
    })
  })

  describe('action creators', () => {
    it('setDebug creates action with correct type and payload', () => {
      const action = settingsActions.setDebug(true)
      expect(action.type).toBe('settings/setDebug')
      expect(action.payload).toBe(true)
    })

    it('initialize creates action with correct type and payload', () => {
      const action = settingsActions.initialize(defaultSettingsState)
      expect(action.type).toBe('settings/initialize')
      expect(action.payload).toEqual(defaultSettingsState)
    })
  })
})
