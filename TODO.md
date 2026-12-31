# TODO

## Expo SDK 58 follow-ups (2026-10-18)

- **Check it on a real phone.** On 2026-12-31 every page and button was checked in the iPhone and iPad simulators, the Android emulator and the web's production build: launch, drawers, toasts, the resizable input, pull to search, the keyboard demo and the chrome demo's tab bar. What a simulator can't show is left: haptics, sound, how smooth it is, and swipes under a real finger. An iPad held sideways wasn't tried either.
- **React Native 0.88 strict types.** This app's own code passes them since 2026-12-29 (check by type-checking with `customConditions: ["react-native"]` only). The 4 errors here came from package types, and `@rific/focus-chain` 0.4.10 and `@rific/auto-paper` 0.19.4 cleared them (2026-12-30). What's left for the fleet is in TSConfig's TODO.md.
- **gesture-handler 3's hook API.** `Gesture.Pan()` and the other builders are deprecated in favor of `usePanGesture` and friends. They still work in 3.3; nothing in this app builds a gesture itself, so this lands through the `@rific` packages (`drawer`, `resizable-input`, `scroll-view`, `toaster`). Update `src/__mocks__/react-native-gesture-handler.ts`'s builder double if a test here starts depending on the hooks.

## Not demoed yet (2026-12-29)

- drawer's `peek`, `pressToToggle` and `contentDrag`; auto-paper's `surfaces`, `surfaceOpacity` and `grayFallback`; feedback-press's `useAudioPool` `enabled`.
