# TODO

## Expo SDK 58 follow-ups (2026-10-18)

- **Check it on a device.** Verify and `npx expo config --type prebuild` pass, but nothing ran on hardware or a simulator, and the web build wasn't exported: launch (SDK 58's scene life cycle, after `npx expo prebuild --clean`, since the local `ios/` and `android/` are SDK 57 prebuilds), the gestures (drawer edge swipes and drags, toast swipe-to-dismiss, the resizable-input handle, scroll-view's pull-to-search, all on gesture-handler 3's deprecated `Gesture.*` builders inside the `@rific` packages), the scroll-view-chrome demo's tab bar (now `navigateToTab`), and the keyboard (react-native-keyboard-controller 1.22, the scroll-view keyboard demo and focus-chain's Next).
- **React Native 0.88 strict types.** This app's own code passes them since 2026-12-29 (check by type-checking with `customConditions: ["react-native"]` only). The 4 errors here (three `FocusChainRef` refs, the `MaskedView`) came from package types, fixed the same day in `@rific/focus-chain` and `@rific/auto-paper` and waiting on their releases. What's left for the fleet is in TSConfig's TODO.md.
- **gesture-handler 3's hook API.** `Gesture.Pan()` and the other builders are deprecated in favor of `usePanGesture` and friends. They still work in 3.3; nothing in this app builds a gesture itself, so this lands through the `@rific` packages (`drawer`, `resizable-input`, `scroll-view`, `toaster`). Update `src/__mocks__/react-native-gesture-handler.ts`'s builder double if a test here starts depending on the hooks.

## Not demoed yet (2026-12-29)

- drawer's `peek`, `pressToToggle` and `contentDrag`; auto-paper's `surfaces`, `surfaceOpacity` and `grayFallback`; feedback-press's `useAudioPool` `enabled`.
