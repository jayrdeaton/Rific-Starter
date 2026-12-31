import { ConfirmDialog } from '@rific/dialogs'
import { SettingsPage } from '@rific/dialogs/settings'
import { Button, SettingsSection, SettingsToggle } from '@rific/feedback-press'
import { ScrollView, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view'
import { useUpdateErrorToast } from '@rific/updater/toast'
import Constants from 'expo-constants'
import { useState } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { Divider, Surface, Text, useTheme } from 'react-native-paper'
import { useDispatch, useSelector } from 'react-redux'

import { PackageApi } from '@/components/PackageApi'
import { WebNote } from '@/components/WebNote'
import { settingsActions } from '@/redux/settingsSlice'
import type { RootState } from '@/redux/store'
import { pageColumn } from '@/utils/layout'
import { safeBack } from '@/utils/navigation'

const VERSION = Constants.expoConfig?.version ?? ''
const LINKS = { support: 'https://github.com/jayrdeaton/Rific-Starter/issues' }

const INFO_ITEMS = [
  { label: 'ConfirmDialog', desc: 'A question with one or two buttons. It closes only when you set visible to false, and while it is open it takes Android’s back button, so the screen under it never does. destructive draws it in the theme’s danger color. It works the same on the web, where Alert.alert does nothing.' },
  { label: 'OverlayBackdrop, OverlayCard, DialogHeader, SecondaryButton', desc: 'The parts ConfirmDialog is made of, for a card of your own that looks like the rest. Put them in a Portal.' },
  { label: 'Page', desc: 'A whole screen: a back arrow, or an X with closeButton, a title, and content that scrolls and fades out at the bottom. onReset adds a red button at the end that asks first.' },
  { label: 'SettingsPage', desc: 'From @rific/dialogs/settings. Each row reads its setting from the package it belongs to (feedback-press, auto-paper, core, updater), and shows only where it does something. It slides up over the screen it is on and closes with an X, so it needs no route.' },
  { label: 'leading, rowsBefore, rowsAfter, children', desc: 'Where your own settings go on it: above everything, among the shared rows, or in sections of their own after Appearance. Draw them with feedback-press’s SettingsSection and SettingsToggle, and SettingsRow for a row that opens something.' },
  { label: 'DialogAccentProvider, DialogHeaderStyleProvider, DialogSurfaceProvider, LetteringProvider', desc: 'Change every dialog and page at once: the main button’s color, the header’s style, what a card is made of, and the type of titles and headings. Without them, all of it follows the theme.' }
]

const USAGE = `import { ConfirmDialog } from '@rific/dialogs'
import { SettingsPage } from '@rific/dialogs/settings'
import { SettingsSection, SettingsToggle } from '@rific/feedback-press'
import { useUpdateErrorToast } from '@rific/updater/toast'

<ConfirmDialog
  visible={asking}
  title='Delete Album?'
  message='Its 42 photos go with it.'
  confirmLabel='Delete'
  cancelLabel='Cancel'
  destructive
  onConfirm={remove}
  onCancel={() => setAsking(false)}
/>

<SettingsPage
  visible={open}
  onDismiss={() => setOpen(false)}
  version='1.2.3'
  links={{ support, privacy }}
  onUpdateError={useUpdateErrorToast()}
>
  <SettingsSection label='Map'>
    <SettingsToggle icon='label' label='Place Names' value={names} onValueChange={setNames} />
  </SettingsSection>
</SettingsPage>`

const DialogsDemo = () => {
  const theme = useTheme()
  const dispatch = useDispatch()
  const chalkboard = useSelector((state: RootState) => state.settings.chalkboard)
  const [dialog, setDialog] = useState<'delete' | 'notice' | null>(null)
  const [answer, setAnswer] = useState('Nothing answered yet')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const onUpdateError = useUpdateErrorToast()

  const respond = (text: string) => {
    setAnswer(text)
    setDialog(null)
  }

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <ScrollViewProvider>
        <ScrollViewHeader backAction={safeBack} title='Dialogs' caption='@rific/dialogs' />
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant='bodyMedium' style={{ color: theme.colors.onSurfaceVariant }}>
            Confirm dialogs, pages and a ready-made Settings screen. Everything takes its colors from the app&apos;s theme, and every press clicks and buzzes like the rest of the app.
          </Text>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Confirm Dialog
          </Text>
          <View style={styles.row}>
            <Button mode='contained' icon='delete-outline' onPress={() => setDialog('delete')}>
              Delete Album
            </Button>
            <Button mode='outlined' onPress={() => setDialog('notice')}>
              One Button
            </Button>
          </View>
          <Text variant='bodySmall' style={[styles.result, { color: theme.colors.onSurfaceVariant }]}>
            {answer}
          </Text>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Settings Page
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            These are this app&apos;s real settings, so what you change stays changed. Chalkboard is the app&apos;s own, added in a section after Appearance.
          </Text>
          <Button mode='contained' icon='cog-outline' onPress={() => setSettingsOpen(true)}>
            Open Settings
          </Button>
          <WebNote style={styles.result}>Haptics and Check for Updates aren&apos;t on the page here: they only show in the iOS and Android apps.</WebNote>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            How It Works
          </Text>
          <Surface style={[styles.infoCard, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            {INFO_ITEMS.map((item, i) => (
              <View key={item.label} style={[styles.infoItem, i === 0 && styles.infoItemFirst]}>
                <Text variant='labelMedium'>{item.label}</Text>
                <Text variant='bodySmall' style={[styles.infoItemDesc, { color: theme.colors.onSurfaceVariant }]}>
                  {item.desc}
                </Text>
              </View>
            ))}
          </Surface>

          <PackageApi name='dialogs' />

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            Usage
          </Text>
          <Surface style={[styles.codeBlock, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            <Text style={[styles.code, { color: theme.colors.onSurfaceVariant }]}>{USAGE}</Text>
          </Surface>
        </ScrollView>
      </ScrollViewProvider>

      <ConfirmDialog visible={dialog === 'delete'} icon='delete-outline' title='Delete Album?' message='Its 42 photos go with it.' confirmLabel='Delete' cancelLabel='Cancel' destructive onConfirm={() => respond('Deleted')} onCancel={() => respond('Canceled')} />
      <ConfirmDialog visible={dialog === 'notice'} icon='check-circle-outline' title='Backup Finished' message='All 48 photos were saved.' confirmLabel='OK' onConfirm={() => respond('Read')} onCancel={() => respond('Read')} />
      <SettingsPage visible={settingsOpen} onDismiss={() => setSettingsOpen(false)} version={VERSION} showMusic links={LINKS} onUpdateError={onUpdateError}>
        <SettingsSection label='This App'>
          <SettingsToggle icon='draw' label='Chalkboard' caption='Marker and chalk colors' value={chalkboard} onValueChange={(value) => dispatch(settingsActions.setChalkboard(value))} />
        </SettingsSection>
      </SettingsPage>
    </View>
  )
}

const styles = StyleSheet.create({
  code: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    lineHeight: 20
  },
  codeBlock: { borderRadius: 12, padding: 16 },
  container: { ...pageColumn, paddingHorizontal: 16, paddingTop: 16 },
  divider: { marginVertical: 20 },
  fill: { flex: 1 },
  hint: { marginBottom: 12 },
  infoCard: { borderRadius: 12 },
  infoItem: {
    borderTopColor: 'rgba(128,128,128,0.2)',
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 16
  },
  infoItemDesc: { marginTop: 4 },
  infoItemFirst: { borderTopWidth: 0 },
  result: { marginTop: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sectionLabel: { marginBottom: 12 }
})

export default DialogsDemo
