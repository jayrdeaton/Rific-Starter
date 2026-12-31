import { Platform, StyleSheet, View } from 'react-native'
import { Divider, Surface, Text, useTheme } from 'react-native-paper'

import { type ApiGroup, PACKAGE_API, type PackageWithApi } from '@/constants/packageApi'

/** The API section of a package's demo: everything it exports, a few that go together at a time */
export function PackageApi({ name }: { name: PackageWithApi }) {
  const { colors } = useTheme()
  const groups: readonly ApiGroup[] = PACKAGE_API[name]
  return (
    <>
      <Divider style={styles.divider} />
      <Text variant='titleMedium'>API</Text>
      <Text variant='bodySmall' style={{ color: colors.onSurfaceVariant }}>
        Everything it exports, from @rific/{name} unless it says otherwise.
      </Text>
      {groups.map(({ title, entry, items }) => (
        <View key={title} style={styles.group}>
          {groups.length > 1 && <Text variant='titleSmall'>{title}</Text>}
          {entry && (
            <Text selectable style={[styles.code, { color: colors.onSurfaceVariant }]}>
              {entry}
            </Text>
          )}
          <Surface style={[styles.card, { backgroundColor: colors.surfaceVariant }]} elevation={0}>
            {items.map(({ names, text }, i) => (
              <View key={names} style={[styles.item, i === 0 && styles.itemFirst]}>
                <Text selectable style={[styles.code, { color: colors.onSurface }]}>
                  {names}
                </Text>
                <Text variant='bodySmall' style={{ color: colors.onSurfaceVariant }}>
                  {text}
                </Text>
              </View>
            ))}
          </Surface>
        </View>
      ))}
    </>
  )
}

const styles = StyleSheet.create({
  card: { borderRadius: 12, marginTop: 8 },
  code: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 12, lineHeight: 20 },
  divider: { marginVertical: 20 },
  group: { marginTop: 16 },
  item: { borderTopColor: 'rgba(128,128,128,0.2)', borderTopWidth: StyleSheet.hairlineWidth, gap: 2, paddingHorizontal: 16, paddingVertical: 12 },
  itemFirst: { borderTopWidth: 0 }
})
