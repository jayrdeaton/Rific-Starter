import { ScrollView, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view'
import { Platform, StyleSheet, View } from 'react-native'
import { Divider, Surface, Text, useTheme } from 'react-native-paper'

import { pageColumn } from '@/utils/layout'
import { safeBack } from '@/utils/navigation'

const FEATURES = ['Makes the SQLite tables from a schema you describe', 'Inserts or replaces a record by its primary key, and removes one', 'Remembers where each table left off, so the next sync fetches only what changed', 'Reshapes API records before they are written, with an optional transform', "Works with expo-sqlite's database as it is, and has no dependencies of its own", "Fetching stays yours: it never touches the network, and doesn't decide when to sync"]

const METHODS = [
  { name: 'new SyncEngine(db)', type: 'SyncEngine', desc: "The engine, on an open database such as expo-sqlite's openDatabaseAsync() gives." },
  { name: 'register(config)', type: 'this', desc: 'Describes a table: its name, schema, primaryKey (id unless given) and an optional transform. Can be chained.' },
  { name: 'init()', type: 'Promise<void>', desc: "Makes the tables that don't exist yet, so it's safe on every launch. It never alters one that does: a changed schema needs a migration of your own." },
  { name: 'push(name, record)', type: 'Promise<void>', desc: 'Inserts the record, or replaces the whole row with the same primary key.' },
  { name: 'remove(name, id)', type: 'Promise<void>', desc: 'Deletes a row by its primary key.' },
  { name: 'getCursor(name)', type: 'Promise<string | null>', desc: 'Where the last sync of this table left off, or null before the first.' },
  { name: 'setCursor(name, cursor)', type: 'Promise<void>', desc: 'Saves where this sync left off, with the time.' }
]

const USAGE = `import { SyncEngine } from '@rific/sync'
import * as SQLite from 'expo-sqlite'

const db = await SQLite.openDatabaseAsync('my.db')
const sync = new SyncEngine(db)

sync.register({
  name: 'products',
  schema: { id: 'TEXT', name: 'TEXT', price: 'REAL' }
})
await sync.init()

// Fetch what changed since last time, then save it
const cursor = await sync.getCursor('products')
const { records, nextCursor } = await fetchProducts({ since: cursor })
for (const record of records) {
  if (record.deleted) await sync.remove('products', record.id)
  else await sync.push('products', record)
}
await sync.setCursor('products', nextCursor)`

const SyncPage = () => {
  const theme = useTheme()

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <ScrollViewProvider>
        <ScrollViewHeader backAction={safeBack} title='@rific/sync' />
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant='headlineSmall'>Sync</Text>
          <Text variant='bodyMedium' style={[styles.desc, { color: theme.colors.onSurfaceVariant }]}>
            Keeps a copy of your server&apos;s records on the device in SQLite. It looks after the tables, the writes and where each sync left off, so an app only has to fetch what changed.
          </Text>

          <Surface style={[styles.installBox, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            <Text style={[styles.code, { color: theme.colors.onSurfaceVariant }]}>npx expo install @rific/sync expo-sqlite</Text>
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
            Methods
          </Text>
          <Surface style={[styles.apiCard, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            {METHODS.map((method, i) => (
              <View key={method.name} style={[styles.apiItem, i === 0 && styles.apiItemFirst]}>
                <View style={styles.propRow}>
                  <Text style={[styles.code, { color: theme.colors.onSurface }]}>{method.name}</Text>
                  <Text style={[styles.code, styles.propType, { color: theme.colors.onSurfaceVariant }]}>{method.type}</Text>
                </View>
                <Text variant='bodySmall' style={[styles.propDesc, { color: theme.colors.onSurfaceVariant }]}>
                  {method.desc}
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

export default SyncPage
