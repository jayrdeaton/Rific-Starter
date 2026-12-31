import { getColorRoles, readableTone, useThemeSettings } from '@rific/auto-paper'
import { Button, Switch } from '@rific/feedback-press'
import { ScrollView, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view'
import { LEVEL_COLORS, useToast } from '@rific/toaster'
import { useRouter } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Avatar, Divider, Text, useTheme } from 'react-native-paper'

import { PackageApi } from '@/components/PackageApi'
import { ThemedToaster } from '@/components/ThemedToaster'
import { pageColumn } from '@/utils/layout'
import { safeBack } from '@/utils/navigation'

// The stack this screen's second Toaster shows (see A Second Stack below).
const TOP_STACK = 'top'

const ToasterDemo = () => {
  const theme = useTheme()
  // Text on a level's color by the theme's own rule: light while it reads, dark on the pale green
  const onLevel = (color: string) => getColorRoles(color, theme.colors.surface).onColor
  const router = useRouter()
  const toast = useToast()
  const {
    settings: { blur },
    set
  } = useThemeSettings()

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <ScrollViewProvider>
        <ScrollViewHeader backAction={safeBack} title='Toaster' caption='@rific/toaster' />
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant='bodyMedium' style={[styles.desc, { color: theme.colors.onSurfaceVariant }]}>
            Stacking, animated toast notifications with swipe-to-dismiss (sideways, off the edge, or a flick), a capped visible limit, and a history drawer. Toasts are triggered imperatively via a hook from anywhere in your component tree.
          </Text>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Toast Levels
          </Text>
          <View style={styles.row}>
            <Button mode='contained' icon='check-circle' buttonColor={LEVEL_COLORS.success} textColor={onLevel(LEVEL_COLORS.success)} onPress={() => toast.success('Saved successfully')} compact>
              Success
            </Button>
            <Button mode='contained' icon='close-circle' buttonColor={LEVEL_COLORS.error} textColor={onLevel(LEVEL_COLORS.error)} onPress={() => toast.error('Something went wrong')} compact>
              Error
            </Button>
            <Button mode='contained' icon='alert' buttonColor={LEVEL_COLORS.warning} textColor={onLevel(LEVEL_COLORS.warning)} onPress={() => toast.warning('Check your input')} compact>
              Warning
            </Button>
            <Button mode='contained' icon='information' buttonColor={LEVEL_COLORS.info} textColor={onLevel(LEVEL_COLORS.info)} onPress={() => toast.info('Update available')} compact>
              Info
            </Button>
          </View>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            With Caption
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            A second string adds a subtitle line below the title.
          </Text>
          <View style={styles.row}>
            <Button mode='outlined' icon='check-circle' textColor={readableTone(LEVEL_COLORS.success, theme.dark)} onPress={() => toast.success('Record created', 'ID #4821 saved to database')} compact>
              Success + caption
            </Button>
            <Button mode='outlined' icon='close-circle' textColor={readableTone(LEVEL_COLORS.error, theme.dark)} onPress={() => toast.error('Upload failed', 'File exceeds 10 MB limit')} compact>
              Error + caption
            </Button>
            <Button mode='outlined' icon='alert' textColor={readableTone(LEVEL_COLORS.warning, theme.dark)} onPress={() => toast.warning('Session expiring', 'You will be logged out in 5 minutes')} compact>
              Warning + caption
            </Button>
          </View>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Stack Demo
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            Fire multiple toasts quickly to see them stack, up to 3 visible at once (the Toaster&apos;s default limit).
          </Text>
          <Button
            mode='contained'
            icon='bell-ring'
            style={styles.item}
            onPress={() => {
              toast.success('First')
              setTimeout(() => toast.info('Second'), 250)
              setTimeout(() => toast.warning('Third'), 500)
            }}
          >
            Fire 3 Toasts
          </Button>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Variable Height
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            Captions and images make some toasts taller than others, so the stack now measures each card instead of assuming a fixed height, and nothing overlaps.
          </Text>
          <View style={[styles.row, styles.item]}>
            <Button mode='outlined' icon='text' compact onPress={() => toast.info('Sync complete', 'We compared 1,204 records across three data sources and found 12 conflicts, which were resolved automatically using your default merge strategy. A full changelog is available anytime from account settings.')}>
              Long Caption
            </Button>
            <Button mode='outlined' icon='image' compact onPress={() => toast.success('Photo uploaded', 'Compressed and saved to your library', 'https://picsum.photos/200')}>
              With Image
            </Button>
          </View>
          <Button
            mode='outlined'
            icon='layers'
            style={styles.item}
            compact
            onPress={() => {
              toast.warning('Heads up')
              setTimeout(() => toast.info('New message', 'From Sarah'), 250)
              setTimeout(() => toast.success('Backup finished', 'All 48 photos in this album were uploaded and verified against the originals on your device, so nothing was lost in the process.', 'https://picsum.photos/200'), 500)
            }}
          >
            Mixed Stack
          </Button>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Swipe to Dismiss
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            Swipe a toast sideways past 30% of its width, or back down off the bottom edge past half its height. A quick flick dismisses it however short the swipe; anything less springs back.
          </Text>
          <Button mode='outlined' icon='gesture-swipe' style={styles.start} onPress={() => toast.info('Swipe me away', 'Sideways, down, or a quick flick either way')} compact>
            Fire a Toast to Swipe
          </Button>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Tap a Toast
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            onPress in a toast&apos;s overrides makes its card a button: a tap calls it and dismisses the toast, and a swipe never taps it. leading draws a node of your own at the card&apos;s edge, here a Paper Avatar, in place of the level&apos;s icon. This app&apos;s ToastProvider takes feedback-press&apos;s Pressable, so the tap clicks and buzzes like every other button. The toast&apos;s history row is pressable too, which is why this one opens a route rather than acting on this screen&apos;s state.
          </Text>
          <Button
            mode='outlined'
            icon='gesture-tap'
            style={styles.start}
            compact
            onPress={() =>
              toast.info('Sam shared a demo', 'Tap to open Gestures', undefined, {
                leading: <Avatar.Text label='S' size={24} />,
                onPress: () => router.push('/demos/gestures')
              })
            }
          >
            Fire a Pressable Toast
          </Button>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            A Toast That Stays
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            duration in a toast&apos;s overrides gives that toast its own time in place of the Toaster&apos;s 7 seconds. Infinity keeps it up until it&apos;s tapped, swiped away or dismissed, and while it stays it takes one of the Toaster&apos;s three places.
          </Text>
          <View style={styles.row}>
            <Button mode='outlined' icon='pin' compact onPress={() => toast.info('This one stays', 'Tap it or swipe it away', undefined, { duration: Infinity, onPress: () => toast.success('Dismissed with a tap') })}>
              Until Dismissed
            </Button>
            <Button mode='outlined' icon='timer-sand' compact onPress={() => toast.success('Gone in 2 seconds', undefined, undefined, { duration: 2000 })}>
              Two Seconds
            </Button>
          </View>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            A Second Stack
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            stack in a toast&apos;s overrides sends it to a Toaster of its own: this screen mounts a second one at the top, made for a game where each player at the table gets a Toaster turned to face them (through renderFrame). The main Toaster shows only toasts sent to no stack, each Toaster counts its own limit, and every toast still lands in the one history. A stack&apos;s toasts wait while no Toaster for it is mounted, so one fired here and not yet gone waits for this screen to come back.
          </Text>
          <Button mode='outlined' icon='arrow-collapse-up' style={styles.start} compact onPress={() => toast.info('On the top stack', "Shown by this screen's second Toaster", undefined, { stack: TOP_STACK })}>
            Send to the Top Stack
          </Button>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Card and Type
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            This app&apos;s Toaster (ThemedToaster, which Providers.tsx mounts) passes a Card that draws each toast on auto-paper&apos;s BlurView, so toasts frost like Dialog and Menu while the theme&apos;s blur is on, and labelStyle/captionStyle from the theme&apos;s bodyMedium/bodySmall, so a fontFamily set on auto-paper&apos;s Provider reaches toasts too. Toggle blur and fire one over this text to compare.
          </Text>
          <View style={styles.settingRow}>
            <Text variant='bodyMedium'>Blur enabled</Text>
            <Switch accessibilityLabel='Blur enabled' value={blur} onValueChange={(v) => set({ blur: v })} />
          </View>
          <Button mode='outlined' icon='blur' style={styles.start} onPress={() => toast.success(`Blur ${blur ? 'on' : 'off'}`, `This card is drawn ${blur ? 'frosted' : 'solid'}, in the theme's type`)} compact>
            Fire a Toast
          </Button>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            History
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            Every toast is logged to a history stack as it fires (the 100 most recent), accessible via a bottom drawer.
          </Text>
          <View style={styles.row}>
            <Button mode='outlined' icon='history' onPress={toast.openHistory}>
              View History ({toast.history.length})
            </Button>
            <Button mode='outlined' icon='bell-off' onPress={toast.clear}>
              Dismiss All
            </Button>
            <Button mode='outlined' icon='trash-can' onPress={toast.clearHistory}>
              Clear History
            </Button>
          </View>

          <PackageApi name='toaster' />
        </ScrollView>
      </ScrollViewProvider>
      {/* The top stack's Toaster: no clear or history control (the main one has both), and no
          keyboard lift, which only applies to a bottom stack. */}
      <ThemedToaster clearButton={null} historyButton={null} keyboardAware={false} position='top' stack={TOP_STACK} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { ...pageColumn, paddingHorizontal: 16, paddingTop: 16 },
  desc: { marginTop: 0 },
  divider: { marginVertical: 20 },
  fill: { flex: 1 },
  hint: { marginBottom: 12 },
  item: { marginBottom: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sectionLabel: { marginBottom: 8 },
  settingRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  start: { alignSelf: 'flex-start' }
})

export default ToasterDemo
