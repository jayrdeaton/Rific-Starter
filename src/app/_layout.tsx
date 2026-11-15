import { useAutoPaperTheme } from '@rific/auto-paper'
import { setReloadSplash } from '@rific/updater'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useMemo } from 'react'
import { Platform, StyleSheet, View } from 'react-native'

import { Providers } from '@/components/Providers'
import { screenShell } from '@/utils/webLayout'

SplashScreen.preventAutoHideAsync()
SplashScreen.setOptions({ duration: 500, fade: true })
// An OTA update restarts the app behind its splash (app.json's splash images), not expo-updates' white loading
// screen. @rific/updater takes the colors from app.json itself.
setReloadSplash({ image: require('../../assets/images/splash-light.png'), darkImage: require('../../assets/images/splash-dark.png') })

// The status bar is styled here, per screen, rather than by a React Native StatusBar (auto-paper's
// Provider gets statusBar={false}, see Theme.tsx): an app linked against the iOS 27 SDK can't set it
// app-wide. react-native-screens sets it per view controller, which needs
// UIViewControllerBasedStatusBarAppearance on (app.json). The style comes from the theme, not
// 'auto', because 'auto' follows the system appearance and the app's own Appearance setting can
// differ from it. Not in a dev-client build on iOS: expo-dev-launcher's own view controller sits
// above react-native-screens' stack there, so the bar keeps the system's style. Release builds
// (preview, production) don't have it.
//
// expo-router hands React Navigation no theme, so it used DefaultTheme, and native-stack paints that
// theme's background (a light grey) on the layer around every screen: on iOS it showed in a sliding
// screen's rounded corners on every push and pop. So the stack gets a navigation theme in the app's own
// mode, with the app's own background. Built as the stack renders, never at import, where a test may
// stand in for expo-router without its themes.
//
// On web, screens sit in a centered column (screenShell) over the theme's background, so a wide
// window doesn't stretch them. Dialogs, toasts and drawers render above this, so they still use the
// whole window, the same as in the games.
const RootNavigator = () => {
  const { colors, dark } = useAutoPaperTheme()
  const navigationTheme = useMemo(() => {
    const base = dark ? DarkTheme : DefaultTheme
    return { ...base, colors: { ...base.colors, background: colors.background } }
  }, [dark, colors.background])
  const stack = (
    <ThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShown: false, statusBarStyle: dark ? 'light' : 'dark' }}>
        <Stack.Screen name='index' />
        <Stack.Screen name='(tabs)' />
      </Stack>
    </ThemeProvider>
  )
  if (Platform.OS !== 'web') return stack
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <View style={[styles.fill, screenShell]}>{stack}</View>
    </View>
  )
}

const RootLayout = () => {
  return (
    <Providers>
      <RootNavigator />
    </Providers>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 }
})

export default RootLayout
