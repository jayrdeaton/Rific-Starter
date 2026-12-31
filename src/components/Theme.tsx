import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import MaskedView from '@react-native-masked-view/masked-view'
import { getChalkboardColor, Provider, readableTone, resolveSeedColor, themeActions, type ThemeSettings, useThemeBridgeProps } from '@rific/auto-paper'
import { DialogAccentProvider } from '@rific/dialogs'
import { Button, Chip, FAB, IconButton, SegmentedButtons, TouchableOpacity, TouchableRipple } from '@rific/feedback-press'
import { FadingScrollConfigProvider } from '@rific/scroll-view/fading'
import * as ExpoBlur from 'expo-blur'
import { useFonts } from 'expo-font'
import { type ReactNode, useCallback } from 'react'
import { shallowEqual, useDispatch, useSelector } from 'react-redux'

import { type RootState } from '@/redux/store'
import { markSplashReady, useSplashReady } from '@/utils/splashGate'

export type ThemeProps = {
  children: ReactNode
}

// What auto-paper draws its own presses with (the pickers, and scroll-view's jump-to-top chip), so they
// click and buzz like every other control. Module level, so its Provider gets the same object every
// render. They read FeedbackPressProvider, which Providers.tsx mounts above this.
const pressables = { Button, Chip, FAB, IconButton, SegmentedButtons, TouchableOpacity, TouchableRipple }

export const Theme = ({ children }: ThemeProps) => {
  const settings = useSelector((state: RootState) => state.theme, shallowEqual)
  const chalkboard = useSelector((state: RootState) => state.settings.chalkboard)
  const dispatch = useDispatch()
  const onChange = useCallback((s: ThemeSettings) => dispatch(themeActions.initialize(s)), [dispatch])
  // A one-shot callback, not a boolean, so there's nothing for useSplashReady to watch. This marks
  // the 'theme' gate (see src/utils/splashGate.ts) directly instead.
  const onReady = useCallback(() => markSplashReady('theme'), [])
  // Any react-native-paper component with a string icon prop (Appbar.Action, Button icon=, etc.,
  // see the demo screens under src/app/demos for examples) renders through this exact font, which
  // @expo/vector-icons doesn't preload: each Icon instance mounts blank and independently kicks
  // off its own Font.loadAsync, swapping in the real glyph only once that resolves. Loading it here
  // and marking the 'fonts' gate ready only once it resolves means every icon this app will ever
  // show is already loaded by the time the splash lifts, instead of popping in a beat later. A
  // failed load leaves fontsLoaded false for good, so an error marks the gate too, rather than
  // stranding the app on the splash screen.
  const [fontsLoaded, fontError] = useFonts(MaterialCommunityIcons.font)
  useSplashReady('fonts', fontsLoaded || fontError != null)

  const bridgeProps = useThemeBridgeProps({ initialValue: settings, onChange, onReady })

  // statusBar={false}: the status bar is styled per screen by the root Stack's screenOptions (see
  // _layout.tsx), never by React Native's StatusBar. An app linked against the iOS 27 SDK can't set
  // the status bar app-wide, which is the only thing that component does on iOS, and with
  // UIViewControllerBasedStatusBarAppearance on (app.json) a mounted StatusBar logs an error.
  // maskedView is what lets scroll-view's FadingScrollView fade its content at the edges on iOS
  // (without it, it just scrolls; Android and web need nothing). paletteTone (a module-level function, so
  // it's referentially stable, as Provider needs) is getChalkboardColor while the app's chalkboard
  // setting is on, and readableTone otherwise: the theme's colors are its text too, and it draws a
  // color too pale to read in light mode darker, or one too deep in dark mode lighter. A dialog's main
  // button has a label of its own and needs neither, so DialogAccentProvider gives it the color as
  // picked, except in chalk, where every button is.
  return (
    <Provider expoBlur={ExpoBlur} paletteTone={chalkboard ? getChalkboardColor : readableTone} pressables={pressables} statusBar={false} {...bridgeProps}>
      <DialogAccentProvider color={chalkboard ? undefined : resolveSeedColor(settings.color)}>
        <FadingScrollConfigProvider maskedView={MaskedView}>{children}</FadingScrollConfigProvider>
      </DialogAccentProvider>
    </Provider>
  )
}
