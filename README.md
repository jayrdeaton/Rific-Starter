# Rific Starter

A lean, production-ready Expo starter with file-based routing, Redux, theming, and a curated set of `@rific` packages pre-wired.

**Live demo:** [rific.jaydeaton.com](https://rific.jaydeaton.com), the web build of this app. Each package's demo shows it working and lists everything it exports, and has its own URL, e.g. [rific.jaydeaton.com/demos/toaster](https://rific.jaydeaton.com/demos/toaster). On web, sound and music start off, screens are capped at 640px wide, and controls that need the iOS or Android app (OTA updates, the keyboard inset, `hitSlop`, the rating prompt) are turned off with a note. Haptics work in Chrome on Android and are turned off in other browsers. Pinch-to-zoom needs a touch screen.

## Stack

| Layer | Package |
|---|---|
| Framework | Expo ~58 / React Native ~0.88 |
| Navigation | expo-router ~58 |
| State | Redux Toolkit + redux-persist |
| UI | react-native-paper ~5 |
| Gestures | react-native-gesture-handler ~3.3 |
| Animations | react-native-reanimated ~4.7 |
| OTA | expo-updates ~58 |
| Language | TypeScript ~6 |

---

## Included @rific Packages

### `@rific/core`

The shared foundation: `auto-paper`, `dialogs`, `drawer`, `feedback-press`, `gestures`, `resizable-input`, `scroll-view` and `toaster` all require it as a peer dependency. It has no UI of its own. It holds the `createSettingsContext`/`createSettingsSlice`/`createModuleConfig` factories those packages build their settings Providers, Redux slices, and optional-peer injection on (this app's own [`settingsSlice.ts`](src/redux/settingsSlice.ts) uses `createSettingsSlice` too, so a field added to it later is backfilled with its default on rehydrate instead of coming back `undefined`), plus `safeBack`, an expo-router back-navigation guard that falls back to `/` instead of throwing when there's no back-stack to pop (a screen opened by deep link or browser refresh). Configured once in [`navigation.ts`](src/utils/navigation.ts); every screen's back button goes through it. It also tells a touch device from a computer (`useIsTouchPrimaryDevice`), and gives window and container sizes that hold up on the web, where the first reading can be zero or never come (`useSettledWindowDimensions`, `useSettledLayout`). See [`demos/core.tsx`](src/app/demos/core.tsx) for an isolated, live instance of each factory, and the touch check and sizes at work.

```ts
// utils/navigation.ts
import { configureNavigation, safeBack } from '@rific/core';
import { router } from 'expo-router';

configureNavigation({ router });

export { safeBack };

// any screen
<ScrollViewHeader backAction={safeBack} title="Settings" />
```

---

### `@rific/auto-paper`

Adaptive `react-native-paper` theming. Derives a full triadic Material 3 palette from a single seed color and wires it to system / light / dark appearance automatically. Also carries fixed `success`/`warning`/`danger` semantic color roles (each with `on*`/`*Container` variants) alongside MD3's built-in `error`, and a typed `useAutoPaperTheme()` hook for reading them with full autocomplete. Bridged to Redux in [`Theme.tsx`](src/components/Theme.tsx) for persistence, with `useThemeBridgeProps` building the Provider's `initialValue`/`onChange`/`onReady` props. `expoBlur` injects `expo-blur`, so `BlurView` (and every `blur: true` surface built on it) renders real frosted glass; without it, it silently renders its solid fallback. `paletteTone` tones primary, secondary and tertiary after the harmony, given the appearance: [`Theme.tsx`](src/components/Theme.tsx) passes auto-paper's `readableTone`, since the theme's colors are its text too: a color too pale to read in light mode comes darker, and one too deep in dark mode lighter. While the app's own `chalkboard` setting is on it passes `getChalkboardColor` instead (deeper marker colors in light mode, pastel chalk in dark). What's filled keeps the color as picked: `@rific/dialogs`' `DialogAccentProvider` sees to every dialog's main button, and [`SolidButton`](src/components/SolidButton.tsx), handed to feedback-press in [`Providers.tsx`](src/components/Providers.tsx), to every other solid button. The auto-paper demo's Palette Tone switch sets it and previews the seed's palette each way; the same demo shows `ColorPicker`'s `size={40}` sharing a row with `AppearancePicker`, and `getContrastRatio` under each palette chip.

`statusBar={false}` turns off auto-paper's own React Native `StatusBar`: the status bar is styled per screen instead, by the root Stack's `statusBarStyle` screen option in [`_layout.tsx`](src/app/_layout.tsx), which follows the theme. An app linked against the iOS 27 SDK can't set the status bar app-wide, which is the only thing React Native's `StatusBar` does on iOS, so per-screen options are the way to style it there. They need `UIViewControllerBasedStatusBarAppearance` on (set in [app.json](app.json)), and with that key on, a mounted `StatusBar` logs an error. In a development (dev-client) build on iOS the bar keeps the system's style, since expo-dev-launcher's own view controller sits above react-native-screens' stack; preview and production builds don't have it.

The same Stack is wrapped in a React Navigation `ThemeProvider` built from the theme: `DarkTheme` or `DefaultTheme` to match the app's mode, with `colors.background` swapped for the theme's own. expo-router hands React Navigation no theme otherwise, and native-stack paints `DefaultTheme`'s light grey behind every screen, which showed in a sliding screen's rounded corners on every push and pop.

```ts
import { getChalkboardColor, Provider, readableTone, resolveSeedColor, useAutoPaperTheme, useThemeBridgeProps } from '@rific/auto-paper';
import { DialogAccentProvider } from '@rific/dialogs';
import { Button, Chip, FAB, IconButton, SegmentedButtons, TouchableOpacity, TouchableRipple } from '@rific/feedback-press';
import * as ExpoBlur from 'expo-blur';

// what the Provider draws its own presses with, so its pickers click and buzz too (module level)
const pressables = { Button, Chip, FAB, IconButton, SegmentedButtons, TouchableOpacity, TouchableRipple };

// settings/onChange come from Redux, onReady marks the splash gate
const bridgeProps = useThemeBridgeProps({ initialValue: settings, onChange, onReady });
const chalkboard = useSelector((state: RootState) => state.settings.chalkboard);

// paletteTone must be referentially stable: a module-level function like these two
<Provider expoBlur={ExpoBlur} paletteTone={chalkboard ? getChalkboardColor : readableTone} pressables={pressables} statusBar={false} {...bridgeProps}>
  <DialogAccentProvider color={chalkboard ? undefined : resolveSeedColor(settings.color)}>{children}</DialogAccentProvider>
</Provider>

// _layout.tsx, inside the Provider (DarkTheme, DefaultTheme and ThemeProvider come from expo-router)
const { colors, dark } = useAutoPaperTheme();
const navigationTheme = useMemo(() => {
  const base = dark ? DarkTheme : DefaultTheme;
  return { ...base, colors: { ...base.colors, background: colors.background } };
}, [dark, colors.background]);

<ThemeProvider value={navigationTheme}>
  <Stack screenOptions={{ headerShown: false, statusBarStyle: dark ? 'light' : 'dark' }} />
</ThemeProvider>

// any other component: the semantic roles, typed
const { colors } = useAutoPaperTheme();
<Text style={{ color: colors.warning }}>Check your connection</Text>
```

---

### `@rific/dialogs`

Confirm dialogs, pages and a ready-made Settings screen, all in the theme's colors, with every press through feedback-press. `ConfirmDialog` asks a question with one or two buttons, and works the same on the web, where `Alert.alert` does nothing. `Page` is a whole screen with a back arrow (or an X, with `closeButton`), a title and content that scrolls. `SettingsPage`, from `@rific/dialogs/settings`, has the settings most apps share, each row reading its setting from the package it belongs to (sound, music and haptics from feedback-press, appearance and blur from auto-paper, updates from updater) and showing only where it does something, with room for the app's own. There's nothing to wire: it uses the providers already in [`Providers.tsx`](src/components/Providers.tsx) and [`Theme.tsx`](src/components/Theme.tsx). See [`demos/dialogs.tsx`](src/app/demos/dialogs.tsx) for both kinds of confirm dialog, and the Settings page over this app's real settings, with the app's own Chalkboard setting added.

```tsx
import { ConfirmDialog } from '@rific/dialogs'
import { SettingsPage } from '@rific/dialogs/settings'
import { SettingsSection, SettingsToggle } from '@rific/feedback-press'
import { useUpdateErrorToast } from '@rific/updater/toast'

<ConfirmDialog visible={asking} title='Delete Album?' message='Its 42 photos go with it.' confirmLabel='Delete' cancelLabel='Cancel' destructive onConfirm={remove} onCancel={() => setAsking(false)} />

// over whatever screen it's on, so it needs no route; links are the app's own web pages
<SettingsPage visible={open} onDismiss={() => setOpen(false)} version='1.2.3' links={{ support, privacy }} onUpdateError={useUpdateErrorToast()}>
  <SettingsSection label='This App'>
    <SettingsToggle icon='draw' label='Chalkboard' value={chalkboard} onValueChange={setChalkboard} />
  </SettingsSection>
</SettingsPage>
```

---

### `@rific/drawer`

Sliding drawer/sheet, spring-animated and theme-aware. Slides in from any of the four edges: `left`/`right` for a nav/settings drawer, `top`/`bottom` for a sheet, same mechanism either way, so one package covers both use cases (this is what makes a standalone bottom-sheet dependency unnecessary in this stack). One `createDrawer()` call per instance; `combineDrawerProviders` flattens nesting multiple drawers into a single wrapper. A panel's size is capped at the window's size, and `useDrawerSize()` resolves that same geometry for content sized to the panel. See [`demos/drawer.tsx`](src/app/demos/drawer.tsx) for a left nav drawer, a right settings drawer, a bottom sheet, and an expandable sheet side by side.

```ts
import * as AutoPaper from '@rific/auto-paper';
import { combineDrawerProviders, createDrawer, DrawerProvider } from '@rific/drawer';

const nav = createDrawer({ side: 'left', width: 300 });
const sheet = createDrawer({ side: 'bottom', contentSize: true }); // sizes to its content instead of a fixed height
const settings = createDrawer({ side: 'right', width: 320, blur: true });

const AllDrawersProvider = combineDrawerProviders(
  [nav.DrawerInstanceProvider, { content: <NavDrawerContent /> }],
  [sheet.DrawerInstanceProvider, { content: <SheetContent /> }],
  [settings.DrawerInstanceProvider, { content: <SettingsDrawerContent /> }]
);

// once, near the app root: wires @rific/auto-paper's BlurView into every Drawer with blur: true
<DrawerProvider autoPaper={AutoPaper}>
  <AllDrawersProvider>{children}</AllDrawersProvider>
</DrawerProvider>

// anywhere else:
const { open } = sheet.useDrawer();
```

Each panel comes with a swipe-to-dismiss drag handle and an edge-swipe-to-open gesture built in. `blur: true` renders the panel surface via `@rific/auto-paper`'s `BlurView` instead of a solid fill, but only once `<DrawerProvider autoPaper={AutoPaper}>` is mounted above it; without it, `blur: true` silently falls back to solid. This app mounts it once in [`Providers.tsx`](src/components/Providers.tsx), above every Drawer (the toaster's history sheet opts out with `blur={false}`, since its content paints its own opaque surface).

---

### `@rific/scroll-view`

Blur-chrome scroll system. Drop-in replacements for `ScrollView`, `FlatList`, and `SectionList` with floating headers/footers, pull-to-search, keyboard awareness, and horizontal paging. Bridged to Redux in [`Providers.tsx`](src/components/Providers.tsx). A list given `onRefresh` pulls to refresh in the theme's colors (the arrow and iOS spinner in `primary`, Android's disk a raised surface instead of React Native's white one), with nothing to wire; the same `RefreshControl` is exported for a list the package doesn't wrap, and a list with no `onRefresh` can't be pulled on Android. `ScrollViewChromeProvider`, mounted above a `Tabs` navigator, makes an app's own tab bar and each screen's footer hide and reveal with scroll as one piece: see [`demos/scroll-view-chrome/_layout.tsx`](src/app/demos/scroll-view-chrome/_layout.tsx).

```ts
import { FlatList, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view';

<ScrollViewProvider>
  <ScrollViewHeader title="My Screen" />
  <FlatList data={items} renderItem={renderItem} keyExtractor={keyExtractor} onRefresh={refresh} />
</ScrollViewProvider>

// a list the package doesn't wrap
import { RefreshControl } from '@rific/scroll-view';
<FlashList data={items} renderItem={renderItem} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />} />
```

`FadingScrollView` is the plain one, with no header or footer: its content fades out at an edge while there is more to scroll past it. It has its own entry point, and on iOS needs `@react-native-masked-view/masked-view`, which [`Theme.tsx`](src/components/Theme.tsx) hands it. The scroll-view demo shows it in a dialog.

```tsx
import MaskedView from '@react-native-masked-view/masked-view';
import { FadingScrollConfigProvider, FadingScrollView } from '@rific/scroll-view/fading';

// Once, in Theme.tsx
<FadingScrollConfigProvider maskedView={MaskedView}>{children}</FadingScrollConfigProvider>

<FadingScrollView>{rows}</FadingScrollView>
```

---

### `@rific/feedback-press`

Haptic and sound feedback wrappers for `react-native-paper` and built-in pressable components. Drop-in replacements that fire a `selection` haptic (and, optionally, a sound) on touch-down and `notification` feedback on long press, covering `Button`, `IconButton`, `TouchableRipple`, `Card`, `Chip`, `AppbarBackAction`, `AppbarAction`, `FAB`, `Checkbox`, `Switch`, `SegmentedButtons`, plus the native `Pressable`/`TouchableOpacity`/`TouchableHighlight`. Bridged to Redux in [`Providers.tsx`](src/components/Providers.tsx)'s `FeedbackBridge`, so the haptics, sound and music toggles all persist; the app-wide sound config is [`useProviderSounds()`](src/hooks/sounds/useDefaultSounds.ts) (a click for `selection`, a pop for `notification`). Sound and music default to off in dev builds and on in production (and start off on web). Music is its own setting, apart from Sound: `useMusic` (from `@rific/feedback-press/audio`) loops a track while it's on, fading on every change of volume, so two tracks each at 0 while the other plays crossfade. `paper` makes the wrappers render as real Paper components (here with [`SolidButton`](src/components/SolidButton.tsx) as its `Button`, see auto-paper above); omit it and they render a plain-RN fallback. `hitSlop` works on its `IconButton`, `AppbarAction` and `AppbarBackAction`, where Paper's own clipping Surface swallows it. `SettingsToggle` and `SettingsSection` are ready-made settings rows: a full-width on/off row with an icon that fills while it's on, and a small heading to group rows under. Give their parent at least 12pt of side padding. What it has no wrapper for gets one from `withFeedback`, made once in [`components/pressables.ts`](src/components/pressables.ts): `ListItem`, `MenuItem` and `PressableText`. The lint rule `feedback-press/no-raw-press` reports a Paper control that presses without one, and names the wrapper to write. See [`demos/feedback-press.tsx`](src/app/demos/feedback-press.tsx) for the Paper wrappers in action, the app's haptics, sound and music settings as `SettingsToggle` rows, a sound sampler with a volume and a rate per play (`PlayOptions`), two music tracks to crossfade, and an engine that revs while you hold a button (`useGatedLoopingAudio`). The music and the engine are synthesized by [`scripts/build-loops.mjs`](scripts/build-loops.mjs) (`node scripts/build-loops.mjs`).

```tsx
import { Button, FeedbackPressProvider, useFeedbackBridgeProps } from '@rific/feedback-press';
import { useMusic } from '@rific/feedback-press/audio';
import * as RNPaper from 'react-native-paper';

// once, near the app root: haptic, sound and music each come from their own Redux slice
const bridgeProps = useFeedbackBridgeProps({ initialValue: haptic, onChange, soundInitialValue: sound, onSoundChange, musicInitialValue: music, onMusicChange, sound: soundConfig });

<FeedbackPressProvider paper={RNPaper} {...bridgeProps}>
  {children}
</FeedbackPressProvider>

// anywhere else, same props as Paper's own Button
<Button mode="contained" onPress={handlePress}>Submit</Button>

// a settings screen's row (SettingsSection and SettingsToggle come from '@rific/feedback-press')
<SettingsSection label="Feedback">
  <SettingsToggle label="Sound" caption="Clicks and pops" icon={['volume-high', 'volume-off']} value={enabled} onValueChange={setEnabled} />
</SettingsSection>

// a screen's music: silent while the Music setting is off
useMusic(require('../../assets/sounds/music-calm.wav'), playing ? 0.4 : 0);
```

---

### `@rific/toaster`

Stacking, animated toast notifications with a history stack and swipe-to-dismiss. Includes a provider and a `useToast` hook. `paper` is an optional injection, for Paper components instead of the plain-RN fallback UI. `pressable` draws every press the toaster makes (a pressable toast's card, its history row) through a component of the app's own: this app passes feedback-press's `Pressable`, and puts feedback-press's `Chip` and `IconButton` in the `paper` it injects for the history and clear chips and the history list's buttons, so every toaster press clicks and buzzes and honors the haptics and sound switches. That replaces the toaster's own expo-haptics tick, so there's no `haptics` prop. This app also swaps the history view's default Modal for a `@rific/drawer` bottom sheet (`HistoryDrawerContainer` in [`Providers.tsx`](src/components/Providers.tsx)), and renders a `Portal.Host` just inside `ToastProvider` so dialogs and menus (which render through a portal) can call `useToast()` too. The updater's toasts are `@rific/updater/toast`'s (below). [`ThemedToaster`](src/components/ThemedToaster.tsx) draws each toast on auto-paper's `BlurView` (a custom `Card`), so toasts frost like `Dialog` and `Menu` while the theme's blur is on, and sets `labelStyle`/`captionStyle` from the theme's `bodyMedium`/`bodySmall`, so a `fontFamily` set on auto-paper's `Provider` reaches toasts too. Each toast can carry overrides: `onPress` makes it a button (a tap calls it and dismisses it), `leading` draws a node of your own (an avatar) in place of its icon, `duration` gives it its own time (`Infinity` keeps it until it's dismissed), and `stack` sends it to a second `<Toaster stack>`. The toaster demo shows each, mounting a second `ThemedToaster` at the top for its own stack.

```tsx
import { BlurView, useAutoPaperTheme, useBlur } from '@rific/auto-paper';
import { Chip, IconButton, Pressable } from '@rific/feedback-press';
import { type ToastCardProps, Toaster, type ToasterProps, ToastProvider, useToast } from '@rific/toaster';
import * as RNPaper from 'react-native-paper';

const ToastCard = ({ children, style }: ToastCardProps) => (
  <BlurView blur={useBlur()} elevation={1} style={[style, { overflow: 'hidden' }]}>{children}</BlurView>
);

const ThemedToaster = (props: ToasterProps) => {
  const { fonts } = useAutoPaperTheme();
  return <Toaster Card={ToastCard} captionStyle={fonts.bodySmall} labelStyle={fonts.bodyMedium} {...props} />;
};

// at module level, so ToastProvider gets the same object every render
const toastPaper = { ...RNPaper, Chip, IconButton };

// Wrap your app (inside FeedbackPressProvider, which feedback-press's Pressable reads)
<ToastProvider paper={toastPaper} pressable={Pressable}>
  {children}
  <ThemedToaster />
</ToastProvider>

// Trigger anywhere
const { info, success } = useToast();
success('Saved!');
info('Sam shared a demo', 'Tap to open Gestures', undefined, { leading: <Avatar.Text label="S" size={24} />, onPress: () => router.push('/demos/gestures') });
info('This one stays', 'Tap it or swipe it away', undefined, { duration: Infinity, onPress: dismissNotice });
```

---

### `@rific/updater`

OTA update hook for Expo apps. Checks for updates on launch and on every foreground resume, prompting to restart as soon as one's found: pass `autoPrompt: false` to stage them silently instead. Also exposes a manual `check()`, plus `onConfirm`/`onInfo`/`onError` callbacks to replace the default `Alert.alert` dialogs. This app calls it from a small `UpdateChecker` inside `ToastProvider` in [`Providers.tsx`](src/components/Providers.tsx), so `onError` (in practice a failed confirm/reload during the auto-prompt, since `UpdateChecker` never calls `check()`) shows an error toast instead of an `Alert`. Failed background checks stay silent. That `onError` is `useUpdateErrorToast`, from `@rific/updater/toast`, which also has `UpdateToast`: mounted in place of `UpdateChecker`, it says an update is ready in a toast that restarts on a tap, instead of asking in a dialog, and its `hold` keeps it quiet while something mustn't be interrupted. The updater demo shows a copy of that toast. When the user says yes, the app restarts into the update behind its splash rather than expo-updates' white loading screen: [`_layout.tsx`](src/app/_layout.tsx) hands `setReloadSplash` the same light and dark splash images app.json gives the `expo-splash-screen` plugin, and the updater reads the colors from app.json itself.

```tsx
import { setReloadSplash, useUpdater } from '@rific/updater';
import { useUpdateErrorToast } from '@rific/updater/toast';

// _layout.tsx, at module scope next to SplashScreen.preventAutoHideAsync()
setReloadSplash({ image: require('../../assets/images/splash-light.png'), darkImage: require('../../assets/images/splash-dark.png') });

// background polling is automatic; rendered inside ToastProvider, since useUpdateErrorToast needs its context
const UpdateChecker = () => {
  const onError = useUpdateErrorToast();
  useUpdater({ onError });
  return null;
};

<ToastProvider>
  <UpdateChecker />
  {children}
</ToastProvider>
```

---

### `@rific/focus-chain`

Auto-advancing focus chain for form inputs. Call the hook once, then `register()` once per input in order: it returns `{ ref, props }`, so pass `ref` to the input's `ref` and spread `props` onto it, and pressing Next or Return moves focus to the next field automatically, with no index or ref bookkeeping.

```ts
import { useFocusChain } from '@rific/focus-chain';

const register = useFocusChain();
const first = register();
const second = register();

<TextInput ref={first.ref} {...first.props} returnKeyType="next" />
<TextInput ref={second.ref} {...second.props} returnKeyType="done" onSubmitEditing={handleSubmit} />
```

---

### `@rific/resizable-input`

Auto-growing, drag-resizable multiline text input. Grows with its content as the user types, and a drag handle lets them resize it manually between `minHeight` and `maxHeight`. Renders React Native's own `TextInput` by default; pass `TextInputComponent` per instance, or mount `ResizableInputProvider` once, to swap in `react-native-paper`'s instead. See [`demos/resizable-input.tsx`](src/app/demos/resizable-input.tsx), which mounts the provider around its own screen (harmless here, since no other screen uses `ResizableInput`; the setting it applies is app-wide either way).

```tsx
import { ResizableInput, ResizableInputProvider } from '@rific/resizable-input';
import { TextInput as PaperTextInput } from 'react-native-paper';

// once, near the app root: sets the app-wide default (module-level config, not context), so every ResizableInput uses Paper's TextInput
<ResizableInputProvider TextInputComponent={PaperTextInput}>
  {children}
</ResizableInputProvider>

const [notes, setNotes] = useState<string | null>(null); // onChangeText reports null when empty
<ResizableInput value={notes} onChangeText={setNotes} minHeight={80} maxHeight={300} />
```

---

### `@rific/gestures`

Shared gestures, so every swipe and pinch feels the same. `SwipeToDismiss` is content swiped or flicked away sideways (and with `edge`, off the top or bottom edge too): it follows the finger, fades, springs back when let go short, and calls `onDismiss` once it has flown off. Without an `edge` a drag that starts up or down is left to the scroll view around it, so it fits swipe-to-delete rows, and its ref's `restore()` brings content back when the app declines the dismissal (a confirm cancelled). `PinchZoomView` zooms its content about the point between the fingers and pans it, clamped so the view is never left uncovered; `usePinchZoom` is the same zoom as a gesture and shared values, for content that applies the transform itself (a Skia canvas). There's nothing to wire: it only needs the `GestureHandlerRootView` already at the root of [`Providers.tsx`](src/components/Providers.tsx). See [`demos/gestures.tsx`](src/app/demos/gestures.tsx) for rows swiped away in a scroll view (one asks first and comes back on Cancel), a banner swiped off the bottom edge, and a photo to pinch. On the web a swipe works with a mouse too, but a pinch needs a touch screen.

```tsx
import { PinchZoomView, SwipeToDismiss, type SwipeToDismissHandle } from '@rific/gestures'

// a row in a ScrollView or FlatList; keep a delete button too, since a screen reader can't swipe
<SwipeToDismiss onDismiss={() => remove(item.id)}>
  <Row item={item} />
</SwipeToDismiss>

// asking first: the row flies off, and comes back on Cancel
const swipe = useRef<SwipeToDismissHandle>(null)
<SwipeToDismiss ref={swipe} onDismiss={() => setConfirming(true)}>
  <Row item={item} />
</SwipeToDismiss>
swipe.current?.restore()

// a banner at the bottom of the screen, also pushed down off it
<SwipeToDismiss edge='bottom' onDismiss={hide}>
  <Banner />
</SwipeToDismiss>

<PinchZoomView style={{ height: 240 }}>
  <Image source={{ uri }} style={{ height: '100%', width: '100%' }} />
</PinchZoomView>
```

---

### `@rific/review-prompt`

Asks for a store rating at the right time, through `expo-store-review`. The app reports good moments (a win, a share, a save) and this decides when to bring up the system's own prompt: after three of them, three days after the first open, then never again within 120 days or in the same version. Neither store says whether the prompt appeared. The starter itself never asks: only [`demos/review-prompt.tsx`](src/app/demos/review-prompt.tsx) does, with a button that brings the prompt up right away and the default rules shown counting. It's imported through [`reviewPrompt.ts`](src/utils/reviewPrompt.ts), and does nothing on the web.

```ts
import { createReviewPrompt } from '@rific/review-prompt'

// once, at module scope, in a file the first screen imports
export const reviewPrompt = createReviewPrompt()

// when something has just gone well; never behind a "Rate Us" button
void reviewPrompt.goodMoment()
```

---

### `@rific/splash-gate`

Names every async condition this app's first screen depends on and holds the splash screen up until all of them report ready, instead of hiding it the moment the first one resolves and letting anything else (an icon font, a hydrated preference) pop in a beat later. Wired into [`Theme.tsx`](src/components/Theme.tsx): `theme` (auto-paper's own Provider `onReady`) and `fonts` (the icon font every react-native-paper icon in this app depends on, preloaded via `expo-font`'s `useFonts`). See [`demos/splash-gate.tsx`](src/app/demos/splash-gate.tsx) for an isolated, replayable simulation of the mechanism, plus a live comparison demoing the `Gate` component below. The real splash screen can only ever show once, at cold launch, so it can't be demoed directly from a screen you navigate to.

```ts
import { createGate } from '@rific/splash-gate';

// utils/splashGate.ts, created once, at module scope. ceilingMs: the longest the splash waits for a gate that never reports
export const { markReady: markSplashReady, useReady: useSplashReady, pendingGates: pendingSplashGates, Gate: SplashGate } = createGate(['theme', 'fonts'] as const, { ceilingMs: SPLASH_CEILING_MS });

// Theme.tsx
const [fontsLoaded, fontError] = useFonts(MaterialCommunityIcons.font);
useSplashReady('fonts', fontsLoaded || fontError != null); // a failed load still lifts the splash
const onReady = useCallback(() => markSplashReady('theme'), []); // a one-shot callback, not a boolean, call directly
```

`Gate` (exported here as `SplashGate`, not used yet) is `useReady` plus render-gating in one step: it withholds `children` until `ready` is `true`, instead of just marking the gate. Reach for it over `useReady` when what you're mounting is a component whose own state locks in on first render (a lazy `useState(() => initialProp)` initializer, the same pattern most context providers use): marking the gate ready doesn't help if the child already locked onto a stale placeholder before that:

```tsx
// keyboardLayout: null while loading from storage, the real value once it resolves
<Gate gate="keyboardLayout" ready={layout !== null}>
  <ThirdPartyLayoutProvider initialLayout={layout}>{children}</ThirdPartyLayoutProvider>
</Gate>
```

---

## Optional @rific Packages

These are not included by default but are built to work seamlessly with this stack. Each has an info screen under [`src/app/packages/`](src/app/packages) with its install command and usage.

| Package | Description |
|---|---|
| `@rific/heatmap` | GitHub-style activity heatmap with SVG rendering and customizable cell modes |
| `@rific/map` | True-size maps on MapLibre, flat or on a globe, with shapes drawn from props or the UI thread |
| `@rific/scanner` | Full-screen barcode scanner with animated overlays, pinch zoom, timeout ring, and scan tracking. Needs `@rific/timer` too |
| `@rific/skia` | Loads React Native Skia on the web before anything draws with it (`lazySkia`) |
| `@rific/sync` | Keeps server records in SQLite with `expo-sqlite`: makes the tables, writes and removes records, and remembers where each sync left off |
| `@rific/timer` | Animated SVG progress ring timer |

---

## Getting Started

This repo is a GitHub template: **Use this template** copies it, then change the names under [Configuration](#configuration). For a game, start from [Tastic-Starter](https://github.com/jayrdeaton/Tastic-Starter) instead, built on the `@tastic` packages.

`expo-dev-client` is installed, so the dev server opens a development build of this app, not Expo Go. Build and install one first, and again after any native change:

```bash
npm install
npm run ios          # expo run:ios: build + install a development build on the iOS simulator, then start the dev server
npm run ios:device   # same, on a connected physical iOS device
npm run android      # same, on an Android emulator
```

`ios/` and `android/` are gitignored, generated from [app.json](app.json): `npm run ios`/`npm run android` only generate them when they're missing, so after changing app.json's native config or adding a native module, regenerate them with `npx expo prebuild --clean` first.

After that, day to day:

```bash
npm start            # dev server; opens the installed development build
npm run client       # same, with --dev-client passed explicitly
npm run reset        # same as start, with a cleared Metro cache
```

### Validation

```bash
npm run verify       # lint + test + typecheck
npm run lint
npm run fix          # lint with --fix
npm test
npm run typecheck
npm run doctor       # expo install --fix + expo-doctor
```

### Icons on the Web

The web version draws its icons from a small font of just the ones in use, `assets/fonts/icons.woff2`, made by [`@infinitetoken/metro-config`](https://github.com/infinitetoken/metro-config). iPhone and Android have the full set. When you add an icon, or update a package that did, a test fails until you make the font again:

```bash
npm run icon-font
```

### EAS

`build` and `update` are plain `eas build` and `eas update`, with the build profiles (`development`, `preview`, `production`) in [eas.json](eas.json). Nothing in them runs `npm run verify`, so run it first:

```bash
npm run build -- --profile preview
npm run build -- --profile production
npm run update -- --branch production --environment production --message "..."
npm run submit
```

Before an OTA update, bump `otaVersion` in [`release.ts`](src/constants/release.ts) (the version label shown in the updater demo) and commit it.

### Web

The web build is a single-page app exported with `npx expo export -p web` into `dist/` and hosted on Vercel. [vercel.json](vercel.json) turns off Vercel's own Git deploys and sends every path to `index.html`, so a link straight to a demo route works. [deploy.yml](.github/workflows/deploy.yml) deploys on a `v*` tag: it runs the tests, then `vercel build` and `vercel deploy --prebuilt --prod`, using the `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` repo secrets.

```bash
git tag v1.0.0 && git push origin v1.0.0
```

`npx expo serve` previews `dist/` locally, but it has no `index.html` fallback, so only links from inside the app work there.

---

## Project Structure

```
src/
  app/            # expo-router file-based routes (+not-found.tsx for unmatched URLs)
    demos/        # example screens for each included @rific package
    packages/     # example screens for each optional @rific package
  components/     # shared UI components (Providers, SolidButton, Theme, ThemedToaster, WebNote, pressables.ts, a demo screen shared by two routes)
  constants/      # app-wide constants (incl. release.ts's otaVersion)
  hooks/          # custom hooks, incl. sounds/ packs for @rific/feedback-press
  redux/          # store, slices, persistor
  types/          # shared TypeScript types
  utils/          # splash gate, navigation (safeBack), web haptics check, web width cap, and other helpers
  __tests__/      # Jest test suite
  __mocks__/      # Jest mocks for native/Expo modules, picked up automatically
scripts/
  build-loops.mjs # synthesizes the feedback-press demo's music and engine loops into assets/sounds
```

---

## Configuration

- **App identity**: `name`, `slug`, and `scheme` in [app.json](app.json). `scheme` is the deep-link scheme: make it unique per app (e.g. derived from the slug), since the starter's generic `app` collides with any other app claiming it
- **Bundle identifiers**: `ios.bundleIdentifier` and `android.package` in [app.json](app.json)
- **EAS project**: `extra.eas.projectId` and `updates.url` (`https://u.expo.dev/<projectId>`) in [app.json](app.json) both point at this starter's EAS project. Delete both, then run `eas init` (creates or links your own project and writes `extra.eas.projectId`) and `eas update:configure` (writes the matching `updates.url`)
- **Web deploy**: `.vercel/` is gitignored, so a new app starts unlinked. Create its own Vercel project (`vercel link`), then set the three `VERCEL_*` secrets on its repo; the org and project IDs are in `.vercel/project.json`. Delete [deploy.yml](.github/workflows/deploy.yml) and [vercel.json](vercel.json) if the app has no web build
- **Theme seed color**: defaults to `#6750a4`; override by swapping `themeReducer` for `createThemeReducer({ color: '...' })` from `@rific/auto-paper` in [redux/store.ts](src/redux/store.ts)
- **Hardware features on Google Play**: [plugins/withOptionalFeatures.js](plugins/withOptionalFeatures.js) declares `android.hardware.screen.portrait` not required. Play reads app.json's `"orientation": "portrait"` as a required portrait screen and keeps devices without one (some Chromebooks and desktops, Google Play Games on PC, Android XR) from installing the app, which Play Console flags before review. Add any other feature Play flags to its list. Drop the plugin if the app isn't portrait-locked

## License

MIT, see [LICENSE](LICENSE). It's a template, so start your own projects from it freely.
