import { render } from '@testing-library/react-native'
import * as SplashScreen from 'expo-splash-screen'

import RootLayout from '../../app/_layout'

const mockStackProps: any[] = []
const mockNavigationThemes: any[] = []
jest.mock('expo-router', () => ({
  DarkTheme: { dark: true, colors: { background: 'dark grey', card: 'dark card' } },
  DefaultTheme: { dark: false, colors: { background: 'light grey', card: 'light card' } },
  Stack: Object.assign(
    (props: any) => {
      mockStackProps.push(props)
      return props.children
    },
    { Screen: () => null }
  ),
  ThemeProvider: (props: any) => {
    mockNavigationThemes.push(props.value)
    return props.children
  }
}))

jest.mock('../../components/Providers', () => ({
  Providers: (props: any) => props.children
}))

const mockUseAutoPaperTheme = jest.fn(() => ({ colors: { background: '#FFFFFF' }, dark: false }))
jest.mock('@rific/auto-paper', () => ({
  useAutoPaperTheme: () => mockUseAutoPaperTheme()
}))

beforeEach(() => {
  mockStackProps.length = 0
  mockNavigationThemes.length = 0
  mockUseAutoPaperTheme.mockReturnValue({ colors: { background: '#FFFFFF' }, dark: false })
})

describe('RootLayout', () => {
  it('calls SplashScreen.preventAutoHideAsync on module load', () => {
    expect(SplashScreen.preventAutoHideAsync).toHaveBeenCalled()
  })

  it('calls SplashScreen.setOptions with fade animation on module load', () => {
    expect(SplashScreen.setOptions).toHaveBeenCalledWith({ duration: 500, fade: true })
  })

  it('renders without crashing', async () => {
    await expect(render(<RootLayout />)).resolves.toBeDefined()
  })

  // The status bar is set per screen, not by a React Native StatusBar (auto-paper's Provider gets
  // statusBar={false}), and follows the app's own theme rather than 'auto' (the system's).
  it('styles the status bar dark on a light theme', async () => {
    await render(<RootLayout />)
    expect(mockStackProps.at(-1).screenOptions).toEqual(expect.objectContaining({ statusBarStyle: 'dark' }))
  })

  it('styles the status bar light on a dark theme', async () => {
    mockUseAutoPaperTheme.mockReturnValue({ colors: { background: '#000000' }, dark: true })
    await render(<RootLayout />)
    expect(mockStackProps.at(-1).screenOptions).toEqual(expect.objectContaining({ statusBarStyle: 'light' }))
  })

  // The navigation theme's background is what native-stack paints around every screen, so it's the
  // app's own, not DefaultTheme's light grey (which showed in a sliding screen's corners).
  it('gives the stack a light navigation theme with the app background on a light theme', async () => {
    await render(<RootLayout />)
    expect(mockNavigationThemes.at(-1)).toEqual({ dark: false, colors: { background: '#FFFFFF', card: 'light card' } })
  })

  it('gives the stack a dark navigation theme with the app background on a dark theme', async () => {
    mockUseAutoPaperTheme.mockReturnValue({ colors: { background: '#000000' }, dark: true })
    await render(<RootLayout />)
    expect(mockNavigationThemes.at(-1)).toEqual({ dark: true, colors: { background: '#000000', card: 'dark card' } })
  })
})
