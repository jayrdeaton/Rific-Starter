import { BlurView, useAutoPaperTheme, useBlur } from '@rific/auto-paper'
import { type ToastCardProps, Toaster, type ToasterProps } from '@rific/toaster'
import { StyleSheet } from 'react-native'

// Each toast is drawn on auto-paper's BlurView, the surface Dialog and Menu use, so toasts frost
// while the theme's blur setting is on and fall back to the solid surface when it's off (and on
// Android, where expo-blur needs a blurTarget). overflow: 'hidden' so the card's corner radius clips
// the blur.
const ToastCard = ({ children, style }: ToastCardProps) => (
  <BlurView blur={useBlur()} elevation={1} style={[style, styles.toastCard]}>
    {children}
  </BlurView>
)

// A Toaster drawn in the app's theme: the card above, and the title and caption in the theme's own
// type (bodyMedium/bodySmall, the same sizes as the toaster's built-in 14/20 and 12/16), so an app
// that sets auto-paper's fontFamily gets it here too. Providers mounts the main one; the toaster
// demo mounts a second for its own stack. Any prop passed in wins.
export const ThemedToaster = (props: ToasterProps) => {
  const { fonts } = useAutoPaperTheme()
  return <Toaster Card={ToastCard} captionStyle={fonts.bodySmall} labelStyle={fonts.bodyMedium} {...props} />
}

const styles = StyleSheet.create({
  toastCard: { overflow: 'hidden' }
})
