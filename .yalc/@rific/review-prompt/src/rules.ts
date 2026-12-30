const DAY_MS = 24 * 60 * 60 * 1000

export interface ReviewRules {
  minMoments: number
  minDays: number
  minDaysBetween: number
}

// What's kept on the device between launches.
export interface ReviewState {
  firstOpenedAt: number
  // Good moments since the last ask, or since the start.
  moments: number
  // The app's version when it last asked.
  askedVersion?: string
  // When it last asked.
  askedAt?: number
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

// The stored state, or null when there's none or it can't be read, which starts it afresh.
export const parseState = (stored: string | null): ReviewState | null => {
  if (!stored) return null
  try {
    const state = JSON.parse(stored) as Partial<ReviewState> | null
    return state && isNumber(state.firstOpenedAt) && isNumber(state.moments) ? (state as ReviewState) : null
  } catch {
    return null
  }
}

export const shouldAsk = (state: ReviewState, now: number, version: string, { minMoments, minDays, minDaysBetween }: ReviewRules): boolean => state.moments >= minMoments && now - state.firstOpenedAt >= minDays * DAY_MS && state.askedVersion !== version && (state.askedAt === undefined || now - state.askedAt >= minDaysBetween * DAY_MS)
