# TODO

## Expo SDK 58 follow-ups (2026-10-18)

- **Check it on a device.** Verify and `npx expo config --type prebuild` pass, but nothing ran on hardware or a simulator, and the web build wasn't exported: launch (SDK 58's scene life cycle, after `npx expo prebuild --clean`, since the local `ios/` and `android/` are SDK 57 prebuilds), the gestures (drawer edge swipes and drags, toast swipe-to-dismiss, the resizable-input handle, scroll-view's pull-to-search, all on gesture-handler 3's deprecated `Gesture.*` builders inside the `@rific` packages), the scroll-view-chrome demo's tab bar (now `navigateToTab`), and the keyboard (react-native-keyboard-controller 1.22, the scroll-view keyboard demo and focus-chain's Next).
- **React Native 0.88 strict types.** `@infinitetoken/tsconfig` 0.7 still resolves React Native 0.88's legacy types, and React Native drops them after 0.88. Rechecked 2026-12-29 with `customConditions: ["react-native"]` only: the `@rific` packages' own source is clean now, and 4 errors are left here, the three `FocusChainRef` refs on Paper `TextInput`s in `src/app/demos/focus-chain.tsx` (~line 89) and the `MaskedView` passed as auto-paper's `maskedView` in `src/components/Theme.tsx` (~line 46), all from package types.
- **gesture-handler 3's hook API.** `Gesture.Pan()` and the other builders are deprecated in favor of `usePanGesture` and friends. They still work in 3.3; nothing in this app builds a gesture itself, so this lands through the `@rific` packages (`drawer`, `resizable-input`, `scroll-view`, `toaster`). Update `src/__mocks__/react-native-gesture-handler.ts`'s builder double if a test here starts depending on the hooks.

## Not demoed yet (2026-12-29)

- drawer's `peek`, `pressToToggle` and `contentDrag`; auto-paper's `surfaces`, `surfaceOpacity` and `grayFallback`; feedback-press's `useAudioPool` `enabled`.
