import { Dialog } from '@rific/auto-paper'
import { Button, IconButton } from '@rific/feedback-press'
import { type PinchZoomHandle, PinchZoomView, SwipeToDismiss, type SwipeToDismissHandle } from '@rific/gestures'
import { ScrollView, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view'
import { Stack } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { Image, type LayoutChangeEvent, Platform, StyleSheet, View } from 'react-native'
import { Divider, Icon, List, Surface, Text, useTheme } from 'react-native-paper'
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig, LinearTransition, SlideInDown, SlideOutDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { PackageApi } from '@/components/PackageApi'
import { WebNote } from '@/components/WebNote'
import { pageColumn } from '@/utils/layout'
import { safeBack } from '@/utils/navigation'

// A pinch takes two fingers on a touch screen. A desktop browser has none (a trackpad pinch never
// reaches the page as one), so there the photo can't be zoomed.
const pinchSupported = Platform.OS !== 'web' || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)

type RowItem = { id: string; icon: string; title: string; description: string; askFirst?: boolean }

const ROWS: RowItem[] = [
  { id: 'groceries', icon: 'cart-outline', title: 'Groceries', description: 'Milk, eggs, coffee' },
  { id: 'dentist', icon: 'calendar-outline', title: 'Dentist', description: 'Thursday at 3:00' },
  { id: 'taxes', icon: 'file-document-outline', title: 'Tax return', description: 'Asks before it goes', askFirst: true },
  { id: 'oil', icon: 'car-outline', title: 'Oil change', description: 'Due in 500 miles' },
  { id: 'gift', icon: 'gift-outline', title: 'Birthday gift', description: 'For Sam, by Friday' }
]

const PHOTO = 'https://picsum.photos/id/1018/1200/800'

const PROPS = [
  { name: 'SwipeToDismiss onDismiss', type: '() => void', desc: 'Called once the content has flown off. The swipe is only on while it is passed.' },
  { name: 'SwipeToDismiss edge', type: "'top' | 'bottom'", desc: 'Also dismisses toward this edge, past half its height. Without it the swipe is sideways only, and up and down are left to the scroll view around it.' },
  { name: 'SwipeToDismiss ref', type: 'SwipeToDismissHandle', desc: 'restore() springs dismissed content back, for a dismissal the app declines (a confirm cancelled).' },
  { name: 'PinchZoomView contentWidth/Height', type: 'number', desc: 'The size of content smaller than the view (a fitted image, a board), so the pan stops at its own edges. Leave them out for content that fills the view.' },
  { name: 'PinchZoomView minScale/maxScale', type: 'number', desc: 'How far it zooms out and in: 1 and 5 unless given.' },
  { name: 'PinchZoomView ref', type: 'PinchZoomHandle', desc: 'reset() eases the content back to its own size, centered.' },
  { name: 'usePinchZoom(options)', type: 'PinchZoom', desc: 'The same zoom as a gesture and its scale/translate shared values, for content that applies the transform itself (a Skia canvas).' }
]

const USAGE = `import { PinchZoomView, SwipeToDismiss, type SwipeToDismissHandle } from '@rific/gestures'

// A row in a ScrollView or FlatList: swiped away sideways, scrolling untouched
<SwipeToDismiss onDismiss={() => remove(item.id)}>
  <Row item={item} />
</SwipeToDismiss>

// Asking first: the row flies off, and comes back on Cancel
const swipe = useRef<SwipeToDismissHandle>(null)
<SwipeToDismiss ref={swipe} onDismiss={() => setConfirming(true)}>
  <Row item={item} />
</SwipeToDismiss>
swipe.current?.restore()

// A banner at the bottom of the screen: also pushed down off it
<SwipeToDismiss edge='bottom' onDismiss={hide}>
  <Banner />
</SwipeToDismiss>

// A photo that fills the view, pinched about the fingers
<PinchZoomView style={{ height: 240 }}>
  <Image source={{ uri }} style={{ height: '100%', width: '100%' }} />
</PinchZoomView>`

type SwipeRowProps = {
  row: RowItem
  onAskFirst: (row: RowItem, restore: () => void) => void
  onRemove: (id: string) => void
}

// Every row keeps a delete button: a screen reader can't swipe.
const SwipeRow = ({ row, onAskFirst, onRemove }: SwipeRowProps) => {
  const theme = useTheme()
  const swipe = useRef<SwipeToDismissHandle>(null)
  const handleDelete = useCallback(() => {
    if (row.askFirst) onAskFirst(row, () => swipe.current?.restore())
    else onRemove(row.id)
  }, [onAskFirst, onRemove, row])

  return (
    <Animated.View entering={FadeIn} exiting={FadeOut} layout={LinearTransition}>
      <SwipeToDismiss ref={swipe} onDismiss={handleDelete}>
        <Surface style={[styles.rowCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Item accessible={false} title={row.title} description={row.description} left={(props) => <List.Icon {...props} icon={row.askFirst ? 'lock-outline' : row.icon} />} right={() => <IconButton icon='delete-outline' accessibilityLabel={`Delete ${row.title}`} onPress={handleDelete} />} />
        </Surface>
      </SwipeToDismiss>
    </Animated.View>
  )
}

type BannerProps = { bottom: number; onHide: () => void; onLayout: (e: LayoutChangeEvent) => void }

const Banner = ({ bottom, onHide, onLayout }: BannerProps) => {
  const theme = useTheme()
  return (
    <Animated.View entering={SlideInDown} exiting={SlideOutDown} onLayout={onLayout} style={[styles.banner, { bottom }]}>
      <SwipeToDismiss edge='bottom' onDismiss={onHide}>
        <Surface style={[styles.bannerCard, { backgroundColor: theme.colors.inverseSurface }]} elevation={3}>
          <Icon source='gesture-swipe-down' size={24} color={theme.colors.inverseOnSurface} />
          <Text variant='bodyMedium' style={[styles.fill, { color: theme.colors.inverseOnSurface }]}>
            Swipe me down off the screen, or sideways.
          </Text>
          <IconButton icon='close' iconColor={theme.colors.inverseOnSurface} accessibilityLabel='Close banner' onPress={onHide} />
        </Surface>
      </SwipeToDismiss>
    </Animated.View>
  )
}

const GesturesDemo = () => {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const zoom = useRef<PinchZoomHandle>(null)
  const [rows, setRows] = useState(ROWS)
  const [confirming, setConfirming] = useState<{ row: RowItem; restore: () => void } | null>(null)
  const [bannerVisible, setBannerVisible] = useState(false)
  const [bannerHeight, setBannerHeight] = useState(0)

  const removeRow = useCallback((id: string) => setRows((current) => current.filter((row) => row.id !== id)), [])
  const askFirst = useCallback((row: RowItem, restore: () => void) => setConfirming({ row, restore }), [])
  const cancelDelete = useCallback(() => {
    confirming?.restore()
    setConfirming(null)
  }, [confirming])
  const confirmDelete = useCallback(() => {
    if (confirming) removeRow(confirming.row.id)
    setConfirming(null)
  }, [confirming, removeRow])

  const hideBanner = useCallback(() => setBannerVisible(false), [])
  const handleBannerLayout = useCallback((e: LayoutChangeEvent) => setBannerHeight(e.nativeEvent.layout.height), [])

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      {/* A row swiped right from near the screen's left edge would also start the iOS back swipe. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <ScrollViewProvider>
        <ScrollViewHeader backAction={safeBack} title='Gestures' caption='@rific/gestures' />
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant='bodyMedium' style={[styles.desc, { color: theme.colors.onSurfaceVariant }]}>
            Shared gestures, so every swipe and pinch feels the same: SwipeToDismiss, content swiped or flicked away sideways (or off an edge) that follows the finger, and pinch-to-zoom about the point between the fingers, clamped to the content&apos;s edges. Both are measured in their own coordinates, so they work inside a rotated frame too.
          </Text>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Swipe to Delete
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            Swipe a row sideways past 30% of its width, or flick it, and it flies off. Let go short and it springs back. A drag that starts up or down still scrolls the page. The tax return asks first, and comes back if you cancel (the ref&apos;s restore()). The delete buttons do the same for a screen reader, which can&apos;t swipe.
          </Text>
          <LayoutAnimationConfig skipEntering>
            <View style={styles.rows}>
              {rows.map((row) => (
                <SwipeRow key={row.id} row={row} onAskFirst={askFirst} onRemove={removeRow} />
              ))}
            </View>
          </LayoutAnimationConfig>
          {rows.length === 0 && (
            <Text variant='bodyMedium' style={[styles.empty, { color: theme.colors.onSurfaceVariant }]}>
              All done.
            </Text>
          )}
          <Button mode='outlined' icon='restore' style={styles.start} disabled={rows.length === ROWS.length} onPress={() => setRows(ROWS)} compact>
            Bring Rows Back
          </Button>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Off the Bottom Edge
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            With edge=&apos;bottom&apos;, a banner at the foot of the screen also goes down off it, past half its height, while a drag up only gives a little. Sideways still works too.
          </Text>
          <Button mode='outlined' icon='dock-bottom' style={styles.start} disabled={bannerVisible} onPress={() => setBannerVisible(true)} compact>
            Show Banner
          </Button>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Pinch to Zoom
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            PinchZoomView zooms about the point between your fingers, from 1x to 5x, and pans with one finger once you&apos;re zoomed in. The photo never leaves the frame uncovered. Reset eases it back through the ref&apos;s reset().
          </Text>
          <WebNote visible={!pinchSupported} style={styles.hint}>
            A pinch needs a touch screen: the iOS or Android app, or a phone or tablet browser. With a mouse or trackpad the photo stays at its own size.
          </WebNote>
          <PinchZoomView ref={zoom} style={[styles.photoFrame, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Image source={{ uri: PHOTO }} style={styles.photo} resizeMode='cover' accessibilityLabel='A mountain lake, to pinch and zoom' />
          </PinchZoomView>
          <Button mode='outlined' icon='fit-to-screen-outline' style={styles.start} onPress={() => zoom.current?.reset()} compact>
            Reset Zoom
          </Button>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Key Props
          </Text>
          <Surface style={[styles.apiCard, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            {PROPS.map((prop, i) => (
              <View key={prop.name} style={[styles.apiItem, i === 0 && styles.apiItemFirst]}>
                <View style={styles.propRow}>
                  <Text style={[styles.code, { color: theme.colors.onSurface }]}>{prop.name}</Text>
                  <Text style={[styles.code, styles.propType, { color: theme.colors.onSurfaceVariant }]}>{prop.type}</Text>
                </View>
                <Text variant='bodySmall' style={[styles.propDesc, { color: theme.colors.onSurfaceVariant }]}>
                  {prop.desc}
                </Text>
              </View>
            ))}
          </Surface>

          <PackageApi name='gestures' />

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Usage
          </Text>
          <Surface style={[styles.codeBlock, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            <Text style={[styles.code, { color: theme.colors.onSurfaceVariant }]}>{USAGE}</Text>
          </Surface>
          {/* Room to scroll the page's end clear of the banner while it's up. */}
          {bannerVisible && <View style={{ height: bannerHeight + BANNER_GAP * 2 }} />}
        </ScrollView>
      </ScrollViewProvider>
      {bannerVisible && <Banner bottom={insets.bottom + BANNER_GAP} onHide={hideBanner} onLayout={handleBannerLayout} />}
      <Dialog visible={confirming !== null} onDismiss={cancelDelete}>
        <Dialog.Title>Delete Tax Return?</Dialog.Title>
        <Dialog.Content>
          <Text variant='bodyMedium'>Cancel brings the row back where it was.</Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={cancelDelete}>Cancel</Button>
          <Button onPress={confirmDelete}>Delete</Button>
        </Dialog.Actions>
      </Dialog>
    </View>
  )
}

const BANNER_GAP = 16

const styles = StyleSheet.create({
  apiCard: { borderRadius: 12 },
  apiItem: {
    borderTopColor: 'rgba(128,128,128,0.2)',
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 16
  },
  apiItemFirst: { borderTopWidth: 0 },
  banner: { left: BANNER_GAP, position: 'absolute', right: BANNER_GAP },
  bannerCard: { alignItems: 'center', borderRadius: 12, flexDirection: 'row', gap: 12, paddingLeft: 16, paddingVertical: 4 },
  code: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    lineHeight: 20
  },
  codeBlock: { borderRadius: 12, padding: 16 },
  container: { ...pageColumn, paddingHorizontal: 16, paddingTop: 16 },
  desc: { marginTop: 0 },
  divider: { marginVertical: 20 },
  empty: { marginBottom: 12 },
  fill: { flex: 1 },
  hint: { marginBottom: 12 },
  photo: { height: '100%', width: '100%' },
  photoFrame: { aspectRatio: 3 / 2, borderRadius: 12, marginBottom: 12 },
  propDesc: { marginTop: 2 },
  propRow: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap' },
  propType: { marginLeft: 8 },
  rowCard: { borderRadius: 12 },
  rows: { gap: 8, marginBottom: 12 },
  sectionLabel: { marginBottom: 12 },
  start: { alignSelf: 'flex-start' }
})

export default GesturesDemo
