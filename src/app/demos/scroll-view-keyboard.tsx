import { Button, Switch } from '@rific/feedback-press'
import { ScrollView, ScrollViewFooter, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view'
import { useCallback, useState } from 'react'
import { Keyboard, Platform, StyleSheet, View } from 'react-native'
import { Text, TextInput, useTheme } from 'react-native-paper'

import { WebNote } from '@/components/WebNote'
import { pageColumn } from '@/utils/layout'
import { safeBack } from '@/utils/navigation'

// react-native-keyboard-controller has no web version, so neither switch does anything there.
const isWeb = Platform.OS === 'web'

const KeyboardDemo = () => {
  const theme = useTheme()
  const [keyboardAware, setKeyboardAware] = useState(true)
  const [footerAboveKeyboard, setFooterAboveKeyboard] = useState(true)
  const handleDismiss = useCallback(() => Keyboard.dismiss(), [])

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <ScrollViewProvider footerAboveKeyboard={footerAboveKeyboard} footerFixed>
        <ScrollViewHeader backAction={safeBack} caption='@rific/scroll-view' title='Keyboard Aware' />
        <ScrollView contentContainerStyle={styles.container} keyboardAware={keyboardAware} keyboardShouldPersistTaps='handled'>
          <Text variant='bodyMedium' style={[styles.desc, { color: theme.colors.onSurfaceVariant }]}>
            When enabled, a focused field the keyboard would cover is scrolled to just above it, and so is the next one with the keyboard already open. The scroll view adds the keyboard height to its bottom content inset, so the end of the form can be scrolled clear of the keyboard too.
          </Text>
          <WebNote style={styles.webNote}>Off on web: react-native-keyboard-controller has no web version, so both switches need the iOS or Android app to move anything.</WebNote>

          <View style={styles.row}>
            <Text variant='bodyMedium'>Keyboard aware</Text>
            <Switch accessibilityLabel='Keyboard aware' value={keyboardAware} onValueChange={setKeyboardAware} disabled={isWeb} />
          </View>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            Off, the scroll view does neither. A floating footer still makes room for the keyboard, though, and iOS then brings the field up by itself, right against the footer.
          </Text>
          <View style={styles.row}>
            <Text variant='bodyMedium'>Footer above keyboard</Text>
            <Switch accessibilityLabel='Footer above keyboard' value={footerAboveKeyboard} onValueChange={setFooterAboveKeyboard} disabled={isWeb} />
          </View>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            The footer below holds Cancel and Done. With this on, the fixed footer floats above the keyboard instead of getting covered by it, so these stay reachable without dismissing the keyboard first. Pressing either one blurs the focused field, so the keyboard animates away.
          </Text>

          <TextInput label='Full name' mode='outlined' style={styles.input} />
          <TextInput label='Email' mode='outlined' keyboardType='email-address' autoCapitalize='none' style={styles.input} />
          <TextInput label='Phone' mode='outlined' keyboardType='phone-pad' style={styles.input} />
          <TextInput label='Address line 1' mode='outlined' style={styles.input} />
          <TextInput label='Address line 2' mode='outlined' style={styles.input} />
          <TextInput label='City' mode='outlined' style={styles.input} />
          <TextInput label='State' mode='outlined' style={styles.input} />
          <TextInput label='ZIP code' mode='outlined' keyboardType='number-pad' style={styles.input} />
          <TextInput label='Notes' mode='outlined' multiline numberOfLines={4} style={styles.input} />
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            Focus the field below. With Keyboard aware on, it scrolls up above the keyboard, or above the footer when that floats. With both switches off, the keyboard covers it.
          </Text>
          <TextInput label='Last field' mode='outlined' style={styles.input} />
        </ScrollView>
        <ScrollViewFooter style={styles.footer}>
          <Button mode='outlined' onPress={handleDismiss}>
            Cancel
          </Button>
          <Button mode='contained' onPress={handleDismiss}>
            Done
          </Button>
        </ScrollViewFooter>
      </ScrollViewProvider>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { ...pageColumn, paddingHorizontal: 16 },
  desc: { marginTop: 16 },
  fill: { flex: 1 },
  footer: { justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8 },
  hint: { marginBottom: 8, marginTop: 4 },
  input: { marginBottom: 12 },
  row: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, marginTop: 12 },
  webNote: { marginTop: 8 }
})

export default KeyboardDemo
