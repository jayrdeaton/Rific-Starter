import { useDialogAccent } from '@rific/dialogs'
import { Button, Card } from '@rific/feedback-press'
import { ScrollView, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view'
import { useRouter } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Avatar, Divider, Text, useTheme } from 'react-native-paper'

import { pageColumn } from '@/utils/layout'

type PackageEntry = {
  name: string
  label: string
  icon: string
  description: string
  route: string
}

// @rific/core leads the list, ahead of the alphabetical order everything else follows: most of
// the installed packages below (plus the optional scanner) require it as a peer, so it reads as the
// baseline rather than one more entry.
const INSTALLED: PackageEntry[] = [
  {
    name: 'core',
    label: '@rific/core',
    icon: 'cube-outline',
    description: 'The shared foundation: config factories, safeBack, touch and size hooks',
    route: '/demos/core'
  },
  {
    name: 'auto-paper',
    label: '@rific/auto-paper',
    icon: 'palette-outline',
    description: 'Adaptive Material 3 theming from a seed color',
    route: '/demos/auto-paper'
  },
  {
    name: 'dialogs',
    label: '@rific/dialogs',
    icon: 'card-text-outline',
    description: 'Confirm dialogs, pages and a ready-made Settings screen',
    route: '/demos/dialogs'
  },
  {
    name: 'drawer',
    label: '@rific/drawer',
    icon: 'dock-left',
    description: 'Drawer & bottom sheet, any of the 4 edges, edge-swipe gestures',
    route: '/demos/drawer'
  },
  {
    name: 'feedback-press',
    label: '@rific/feedback-press',
    icon: 'gesture-tap',
    description: 'Haptic + sound feedback wrappers for Paper components',
    route: '/demos/feedback-press'
  },
  {
    name: 'focus-chain',
    label: '@rific/focus-chain',
    icon: 'link-variant',
    description: 'Auto-advancing focus chain for form inputs',
    route: '/demos/focus-chain'
  },
  {
    name: 'gestures',
    label: '@rific/gestures',
    icon: 'gesture-swipe',
    description: 'Swipe to dismiss sideways or off an edge, and pinch to zoom',
    route: '/demos/gestures'
  },
  {
    name: 'resizable-input',
    label: '@rific/resizable-input',
    icon: 'resize',
    description: 'Auto-growing, drag-resizable text input',
    route: '/demos/resizable-input'
  },
  {
    name: 'review-prompt',
    label: '@rific/review-prompt',
    icon: 'star-outline',
    description: 'Asks for a store rating after a few good moments',
    route: '/demos/review-prompt'
  },
  {
    name: 'scroll-view',
    label: '@rific/scroll-view',
    icon: 'layers-outline',
    description: 'Floating blur headers, footers, and keyboard-aware scroll',
    route: '/demos/scroll-view'
  },
  {
    name: 'splash-gate',
    label: '@rific/splash-gate',
    icon: 'rocket-launch-outline',
    description: 'Named-condition splash screen gating for Expo apps',
    route: '/demos/splash-gate'
  },
  {
    name: 'toaster',
    label: '@rific/toaster',
    icon: 'bell-outline',
    description: 'Stacking animated toast notifications with history',
    route: '/demos/toaster'
  },
  {
    name: 'updater',
    label: '@rific/updater',
    icon: 'refresh',
    description: 'OTA update hook: checks on launch & resume, confirms before reloading',
    route: '/demos/updater'
  }
]

const OPTIONAL: PackageEntry[] = [
  {
    name: 'heatmap',
    label: '@rific/heatmap',
    icon: 'calendar-month-outline',
    description: 'GitHub-style activity heatmap with SVG rendering',
    route: '/packages/heatmap'
  },
  {
    name: 'map',
    label: '@rific/map',
    icon: 'earth',
    description: 'True-size maps and a globe, on MapLibre',
    route: '/packages/map'
  },
  {
    name: 'scanner',
    label: '@rific/scanner',
    icon: 'barcode-scan',
    description: 'Full-screen barcode scanner with animated overlays',
    route: '/packages/scanner'
  },
  {
    name: 'skia',
    label: '@rific/skia',
    icon: 'drawing',
    description: 'Loads React Native Skia on the web before anything draws with it',
    route: '/packages/skia'
  },
  {
    name: 'sync',
    label: '@rific/sync',
    icon: 'database-sync-outline',
    description: 'Keeps server records in SQLite, and where each sync left off',
    route: '/packages/sync'
  },
  {
    name: 'timer',
    label: '@rific/timer',
    icon: 'timer-outline',
    description: 'Animated SVG progress ring timer',
    route: '/packages/timer'
  }
]

type PackageCardProps = { pkg: PackageEntry; cta: string }

// Paper's Card.Title centers its 30pt title box and the subtitle in a 72pt minimum with no padding
// of its own, so a one-line description (50pt of text) gets 11pt above the name and a two-line one
// (70pt) gets 1pt. Padding by that same 11pt keeps one-line cards exactly as they were and gives
// two-line cards the same gap, however the window wraps them.
const CARD_TITLE_GAP = (72 - (30 + 20)) / 2

const PackageCard = ({ pkg, cta }: PackageCardProps) => {
  const router = useRouter()
  // The icon's circle is filled, so it's the color as picked rather than the theme's shade for text
  // (Theme.tsx)
  const { fill, onFill } = useDialogAccent()
  return (
    <Card mode='elevated' style={styles.card} onPress={() => router.push(pkg.route)}>
      <Card.Title style={styles.cardTitle} title={pkg.label} titleVariant='labelLarge' subtitle={pkg.description} subtitleNumberOfLines={3} left={(props) => <Avatar.Icon {...props} icon={pkg.icon} size={40} color={onFill} style={{ backgroundColor: fill }} />} />
      <Card.Actions>
        <Button compact onPress={() => router.push(pkg.route)}>
          {cta}
        </Button>
      </Card.Actions>
    </Card>
  )
}

const HomeScreen = () => {
  const theme = useTheme()
  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <ScrollViewProvider>
        <ScrollViewHeader title='Rific Starter' />
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant='bodyLarge' style={[styles.intro, { color: theme.colors.onSurfaceVariant }]}>
            A lean, production-ready template with file-based routing, Redux, adaptive theming, and a curated set of @rific packages pre-wired.
          </Text>

          <Text variant='titleMedium' style={styles.sectionTitle}>
            Included Packages
          </Text>
          {INSTALLED.map((pkg) => (
            <PackageCard key={pkg.name} pkg={pkg} cta='View Demo' />
          ))}

          <Divider style={styles.divider} />

          <View style={styles.optionalHeader}>
            <Text variant='titleMedium'>Optional Packages</Text>
            <Text variant='bodySmall' style={[styles.optionalSubtitle, { color: theme.colors.onSurfaceVariant }]}>
              Not installed by default. Add as needed.
            </Text>
          </View>
          {OPTIONAL.map((pkg) => (
            <PackageCard key={pkg.name} pkg={pkg} cta='Learn More' />
          ))}
        </ScrollView>
      </ScrollViewProvider>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  cardTitle: { paddingVertical: CARD_TITLE_GAP },
  container: { ...pageColumn, paddingHorizontal: 16, paddingTop: 16 },
  divider: { marginVertical: 24 },
  fill: { flex: 1 },
  intro: { marginBottom: 24 },
  optionalHeader: { marginBottom: 12 },
  optionalSubtitle: { marginTop: 4 },
  sectionTitle: { marginBottom: 12 }
})

export default HomeScreen
