import { Platform } from 'react-native'

// The widest a page's content gets, centered: longer lines are hard to read. 640 is the cap Tastic Starter's
// pages and the games' list screens use.
const MAX_WIDTH = 640

// A page's content, on every platform: spread into the style given to its scroll view's
// contentContainerStyle. An iPad's screen is as wide as a browser's window, and the lines of text ran the
// whole way across it. The scroll view itself stays as wide as the screen, so the page scrolls from the
// margins too, and its header and footer still span it. No difference on a phone held upright.
export const pageColumn = { alignSelf: 'center', maxWidth: MAX_WIDTH, width: '100%' } as const

// The web's whole screen, header and footer included, once around the root Stack in _layout.tsx. Native
// has none: a pushed screen there slides across the full width.
export const screenShell = Platform.OS === 'web' ? pageColumn : undefined
