# TODO

## After the package round: imports, packages and README (Jay, 2026-12-30: yes)

From the 2026-12-30 audit of the `@rific` and `@tastic` packages. `../React-Native-Hud/TODO.md` has the round and its order: this comes once those packages are out, and before the apps, which copy from here.

- **`@rific/dialogs`** (new dependency): a demo at `/demos/dialogs`, with a confirm dialog and the Settings page. Its README links to it as the other packages' do.
- **`@rific/updater/toast`:** `useUpdateErrorToast` comes from there now, in `src/components/Providers.tsx` and `src/app/demos/updater.tsx`. Show `UpdateToast` in the demo.
- **`@rific/core`:** its demo gains the touch check and the size hooks.
- **`@rific/skia-web`:** an info page under Optional Packages, like scanner's, since Skia isn't installed here. Scanner's page says it needs `@rific/timer`.
- **README and `.claude/CLAUDE.md`:** a section for dialogs, the sections for core, toaster and updater (the example at line 216 imports `useUpdateErrorToast` from toaster), and the Optional table (skia-web, scanner).

## Expo SDK 58 follow-ups (2026-10-18)

- **Check it on a device.** Verify and `npx expo config --type prebuild` pass, but nothing ran on hardware or a simulator, and the web build wasn't exported: launch (SDK 58's scene life cycle, after `npx expo prebuild --clean`, since the local `ios/` and `android/` are SDK 57 prebuilds), the gestures (drawer edge swipes and drags, toast swipe-to-dismiss, the resizable-input handle, scroll-view's pull-to-search, all on gesture-handler 3's deprecated `Gesture.*` builders inside the `@rific` packages), the scroll-view-chrome demo's tab bar (now `navigateToTab`), and the keyboard (react-native-keyboard-controller 1.22, the scroll-view keyboard demo and focus-chain's Next).
- **React Native 0.88 strict types.** This app's own code passes them since 2026-12-29 (check by type-checking with `customConditions: ["react-native"]` only). The 4 errors here came from package types, and `@rific/focus-chain` 0.4.10 and `@rific/auto-paper` 0.19.4 cleared them (2026-12-30). What's left for the fleet is in TSConfig's TODO.md.
- **gesture-handler 3's hook API.** `Gesture.Pan()` and the other builders are deprecated in favor of `usePanGesture` and friends. They still work in 3.3; nothing in this app builds a gesture itself, so this lands through the `@rific` packages (`drawer`, `resizable-input`, `scroll-view`, `toaster`). Update `src/__mocks__/react-native-gesture-handler.ts`'s builder double if a test here starts depending on the hooks.

## Not demoed yet (2026-12-29)

- drawer's `peek`, `pressToToggle` and `contentDrag`; auto-paper's `surfaces`, `surfaceOpacity` and `grayFallback`; feedback-press's `useAudioPool` `enabled`.
