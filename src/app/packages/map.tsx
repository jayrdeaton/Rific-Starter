import { ScrollView, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view'
import { Platform, StyleSheet, View } from 'react-native'
import { Divider, Surface, Text, useTheme } from 'react-native-paper'

import { pageColumn } from '@/utils/layout'
import { safeBack } from '@/utils/navigation'

const FEATURES = ['A flat map or a globe, with space and stars around it. On phones the globe needs a pre-release of MapLibre Native, picked in app.json', 'Shapes keep their true size and outline wherever they’re moved', 'GeoJSON sources and layers from props, or set every frame from a gesture', 'OpenFreeMap’s light and dark styles, trimmed to what you need, with a plain fallback offline', 'Terrain and a sea floor under the map', 'Camera fitting, long flights, and pan and pinch about the fingers', 'The geo math alone at @rific/map/geo, with no React in it']

const PROPS = [
  { name: 'MapSurface', type: 'component', desc: 'The map. Give it a style, a camera (a shared value it jumps to whenever that changes) and sources. Every gesture of the map’s own is off, so the app’s gestures move it.' },
  { name: 'sources', type: 'MapSource[]', desc: 'Each a GeoJSON source with its MapLibre layers: static (data), or set from the UI thread (animatedData).' },
  { name: 'useMapStyle(dark, background)', type: 'style | null', desc: 'Fetches the map’s style. null until it’s in, or until 4 seconds pass and the plain one takes over.' },
  { name: 'useWheel(ref, onWheel)', type: 'hook', desc: 'The scroll wheel and the trackpad’s pinch, on the web.' },
  { name: 'copy-maplibre-worker', type: 'command', desc: 'Copies MapLibre’s web worker into public. Run it in the app’s postinstall, and add the file to .gitignore.' }
]

const USAGE = `import { MapSurface, useMapStyle } from '@rific/map'

const mapStyle = useMapStyle(dark, colors.background)
const camera = useSharedValue(startCamera)

{mapStyle && (
  <MapSurface
    mapStyle={mapStyle}
    camera={camera}
    startCamera={startCamera}
    sources={sources}
    width={width}
    height={height}
  />
)}

// package.json
"postinstall": "copy-maplibre-worker"`

const MapPage = () => {
  const theme = useTheme()

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <ScrollViewProvider>
        <ScrollViewHeader backAction={safeBack} title='@rific/map' />
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant='headlineSmall'>Map</Text>
          <Text variant='bodyMedium' style={[styles.desc, { color: theme.colors.onSurfaceVariant }]}>
            True-size maps on MapLibre for iOS, Android and the web: a flat map or a globe that the app moves itself, with shapes drawn from props or straight from the UI thread, and the geo math under it. Not installed here, since it brings a native map with it.
          </Text>

          <Surface style={[styles.installBox, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            <Text style={[styles.code, { color: theme.colors.onSurfaceVariant }]}>npx expo install @rific/map @maplibre/maplibre-react-native maplibre-gl expo-asset expo-file-system</Text>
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

export default MapPage
