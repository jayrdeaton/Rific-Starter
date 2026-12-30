import AsyncStorage from '@react-native-async-storage/async-storage'
import { requireOptionalNativeModule } from 'expo'
import Constants from 'expo-constants'
import { Platform } from 'react-native'

import { parseState, type ReviewState, shouldAsk } from './rules'

export interface ReviewPromptOptions {
  // Good moments before the first ask, and again before each later one. 3 by default.
  minMoments?: number
  // Days since the app was first opened before it asks at all. 3 by default.
  minDays?: number
  // Days between one ask and the next, however many versions come out. 120 by default, since the App Store shows at most
  // three prompts in 365 days.
  minDaysBetween?: number
  // Where the count is kept in AsyncStorage.
  storageKey?: string
}

export interface ReviewPrompt {
  // Call it when something has just gone well. Resolves true when the system was asked to show its prompt, which doesn't
  // mean it did: neither store says. Never rejects.
  goodMoment: () => Promise<boolean>
}

// expo-store-review's native half, or null in a build made without it. Not its JavaScript, which throws as it loads
// there: Metro reports that as a fatal error, which no catch around an import() stops.
interface NativeStoreReview {
  isAvailableAsync: () => Promise<boolean>
  requestReview: () => Promise<void>
}
const nativeStoreReview = () => requireOptionalNativeModule<NativeStoreReview>('ExpoStoreReview')

// Create one per app, at module scope, in a file the first screen imports: creating it is what notes the day the app
// was first opened.
export const createReviewPrompt = ({ minMoments = 3, minDays = 3, minDaysBetween = 120, storageKey = '@rific/review-prompt' }: ReviewPromptOptions = {}): ReviewPrompt => {
  // The web has no rating prompt, and a static export runs this on a server, which has no storage.
  if (Platform.OS === 'web') return { goodMoment: () => Promise.resolve(false) }

  const write = (state: ReviewState) => AsyncStorage.setItem(storageKey, JSON.stringify(state))
  const read = async (): Promise<ReviewState> => {
    const stored = parseState(await AsyncStorage.getItem(storageKey))
    if (stored) return stored
    const fresh = { firstOpenedAt: Date.now(), moments: 0 }
    await write(fresh)
    return fresh
  }

  const countAndAsk = async (): Promise<boolean> => {
    const before = await read()
    const state = { ...before, moments: before.moments + 1 }
    await write(state)

    const version = Constants.expoConfig?.version ?? ''
    if (!shouldAsk(state, Date.now(), version, { minMoments, minDays, minDaysBetween })) return false

    const storeReview = nativeStoreReview()
    // Not available in TestFlight.
    if (!storeReview || !(await storeReview.isAvailableAsync())) return false
    await storeReview.requestReview()
    // Only once it went through: one that failed (the app had gone to the background) is made at the next good moment.
    await write({ firstOpenedAt: state.firstOpenedAt, moments: 0, askedVersion: version, askedAt: Date.now() })
    return true
  }

  // One after another, so two moments at once both count, and only one can ask.
  let last: Promise<unknown> = read().catch(() => null)
  const goodMoment = () => {
    const result = last.then(countAndAsk).catch(() => false)
    last = result
    return result
  }

  return { goodMoment }
}
