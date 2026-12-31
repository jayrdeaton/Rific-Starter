import { ScrollView, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view'
import { Platform, StyleSheet, View } from 'react-native'
import { Divider, Surface, Text, useTheme } from 'react-native-paper'

import { pageColumn } from '@/utils/layout'
import { safeBack } from '@/utils/navigation'

const FEATURES = ['lazySkia turns a Skia component into one that waits for CanvasKit, and passes its props straight through', 'CanvasKit is loaded once for the whole app, however many components wait for it', 'Finds the file under an Expo base URL, for an app that isn’t served from the root', 'The native file renders the component directly, on the first frame', 'A failed load goes to the nearest error boundary']

const PROPS = [
  { name: 'lazySkia(load)', type: 'ComponentType<P>', desc: 'Call it at module scope, in the .web.tsx half of a pair of host files. load is an import() of the component.' },
  { name: 'loadSkiaWeb()', type: 'Promise<void>', desc: 'Loads CanvasKit on the web, and resolves at once on native. lazySkia calls it for you: use it to start loading early, or to show something meanwhile.' },
  { name: 'locateSkiaWebFile(file)', type: 'string', desc: 'Where the file is served from. loadSkiaWeb uses it for you.' },
  { name: 'setup-skia-web public', type: 'command', desc: 'Skia’s own. Copies canvaskit.wasm into public. Run it in the app’s postinstall, and add the file to .gitignore.' }
]

const USAGE = `// BoardHost.tsx: iOS and Android draw the board directly
import { Board, type BoardProps } from './Board'

export default function BoardHost(props: BoardProps) {
  return <Board {...props} />
}

// BoardHost.web.tsx: the web imports it once CanvasKit has loaded
import { lazySkia } from '@rific/skia'

import type { BoardProps } from './Board'

export default lazySkia<BoardProps>(() =>
  import('./Board').then((m) => ({ default: m.Board }))
)

// package.json
"postinstall": "setup-skia-web public"`

const SkiaPage = () => {
  const theme = useTheme()

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <ScrollViewProvider>
        <ScrollViewHeader backAction={safeBack} title='@rific/skia' />
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant='headlineSmall'>Skia</Text>
          <Text variant='bodyMedium' style={[styles.desc, { color: theme.colors.onSurfaceVariant }]}>
            Loads React Native Skia on the web before anything draws with it. There, Skia draws through CanvasKit, a file fetched while the page runs, and a component that imports Skia can&apos;t even be imported until it has loaded. On iOS and Android there is nothing to wait for. Not installed here, since this app draws nothing with Skia.
          </Text>

          <Surface style={[styles.installBox, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            <Text style={[styles.code, { color: theme.colors.onSurfaceVariant }]}>npx expo install @rific/skia @shopify/react-native-skia</Text>
          </Surface>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Features
          </Text>
          {FEATURES.map((f) => (
            <View key={f} style={styles.bullet}>
              <Text style={{ color: theme.colors.primary }}>•</Text>
              <Text variant='bodyMedium' style={[styles.fill, { color: theme.colors.onSurfaceVariant }]}>
                {f}
              </Text>
            </View>
          ))}

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            API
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

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Usage
          </Text>
          <Surface style={[styles.codeBlock, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            <Text style={[styles.code, { color: theme.colors.onSurfaceVariant }]}>{USAGE}</Text>
          </Surface>
        </ScrollView>
      </ScrollViewProvider>
    </View>
  )
}

const styles = StyleSheet.create({
  apiCard: { borderRadius: 12 },
  apiItem: {
    borderTopColor: 'rgba(128,128,128,0.2)',
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 16
  },
  apiItemFirst: { borderTopWidth: 0 },
  bullet: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  code: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    lineHeight: 20
  },
  codeBlock: { borderRadius: 12, padding: 16 },
  container: { ...pageColumn, paddingHorizontal: 16, paddingTop: 16 },
  desc: { marginTop: 8 },
  divider: { marginVertical: 20 },
  fill: { flex: 1 },
  installBox: { borderRadius: 8, marginTop: 16, padding: 12 },
  propDesc: { marginTop: 2 },
  propRow: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap' },
  propType: { marginLeft: 8 },
  sectionLabel: { marginBottom: 12 }
})

export default SkiaPage
