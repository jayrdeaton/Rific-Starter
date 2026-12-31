import AsyncStorage from '@react-native-async-storage/async-storage'
import { Button } from '@rific/feedback-press'
import { ScrollView, ScrollViewHeader, ScrollViewProvider } from '@rific/scroll-view'
import Constants from 'expo-constants'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { Divider, List, Surface, Text, useTheme } from 'react-native-paper'

import { PackageApi } from '@/components/PackageApi'
import { WebNote } from '@/components/WebNote'
import { pageColumn } from '@/utils/layout'
import { safeBack } from '@/utils/navigation'
import { createReviewPrompt } from '@/utils/reviewPrompt'

// The system's rating prompt only exists in the iOS and Android apps, so every control is off on web.
const isWeb = Platform.OS === 'web'

const DAY_MS = 24 * 60 * 60 * 1000
const MIN_MOMENTS = 3
const MIN_DAYS = 3
const MIN_DAYS_BETWEEN = 120
const NOW_KEY = 'demo/review-prompt/now'
const RULES_KEY = 'demo/review-prompt/rules'
const VERSION = Constants.expoConfig?.version ?? ''

const ASKED = 'The system was asked to show its prompt. It never says whether it did.'
const UNAVAILABLE = "The system wasn't asked. The prompt isn't available in this build."

// The package's own defaults, under this demo's own key.
const rulesPrompt = createReviewPrompt({ storageKey: RULES_KEY })

// What the package keeps under its key. It has no API for reading this: the demo looks only to show the rules at work.
type Stored = { firstOpenedAt: number; moments: number; askedVersion?: string; askedAt?: number }

const readRules = async (): Promise<Stored> => {
  const stored = await AsyncStorage.getItem(RULES_KEY)
  return stored ? (JSON.parse(stored) as Stored) : { firstOpenedAt: Date.now(), moments: 0 }
}

const daysSince = (time: number) => Math.floor((Date.now() - time) / DAY_MS)

const INFO_ITEMS = [
  { label: 'createReviewPrompt(options?)', desc: 'Call it once, at module scope, in a file your first screen imports: creating it is what notes the day the app was first opened.' },
  { label: 'goodMoment()', desc: "Counts a good moment, and asks if it's time. Resolves true when the system was asked, which doesn't mean the prompt appeared. Never rejects." },
  { label: 'minMoments / minDays (default: 3 / 3)', desc: 'Good moments before each ask, and days since the first open before it asks at all.' },
  { label: 'minDaysBetween (default: 120)', desc: 'Days between one ask and the next, however many versions come out, so frequent releases never mean frequent asking.' },
  { label: 'storageKey', desc: "Where the count is kept in AsyncStorage. It stays on the device, and nothing's sent anywhere." }
]

const USAGE = `// reviewPrompt.ts
import { createReviewPrompt } from '@rific/review-prompt'

export const reviewPrompt = createReviewPrompt()

// Once something has gone well: a win, a share, a save
void reviewPrompt.goodMoment()`

const ReviewPromptDemo = () => {
  const theme = useTheme()
  const [nowResult, setNowResult] = useState('Not asked yet.')
  const [unavailable, setUnavailable] = useState(false)
  const [stored, setStored] = useState<Stored | null>(null)

  const refresh = useCallback(async () => setStored(await readRules()), [])
  useEffect(() => {
    void readRules().then(setStored)
  }, [])

  // One after another, since each of these reads and writes the same keys. Queued rather than disabling the buttons
  // meanwhile, which made them all flicker on every press.
  const queue = useRef<Promise<void>>(Promise.resolve())
  const run = (action: () => Promise<void>) => {
    queue.current = queue.current.then(action).catch(() => undefined)
  }

  // It asks once per version, so each press starts from nothing.
  const showNow = () =>
    run(async () => {
      await AsyncStorage.removeItem(NOW_KEY)
      const asked = await createReviewPrompt({ minMoments: 1, minDays: 0, storageKey: NOW_KEY }).goodMoment()
      setNowResult(asked ? ASKED : UNAVAILABLE)
    })

  const reportMoment = () =>
    run(async () => {
      const asked = await rulesPrompt.goodMoment()
      const after = await readRules()
      setStored(after)
      setUnavailable(!asked && after.askedVersion !== VERSION && after.moments >= MIN_MOMENTS && daysSince(after.firstOpenedAt) >= MIN_DAYS)
    })

  const skipDays = () =>
    run(async () => {
      const current = await readRules()
      await AsyncStorage.setItem(RULES_KEY, JSON.stringify({ ...current, firstOpenedAt: current.firstOpenedAt - MIN_DAYS * DAY_MS, askedAt: current.askedAt && current.askedAt - MIN_DAYS * DAY_MS }))
      await refresh()
    })

  const startOver = () =>
    run(async () => {
      await AsyncStorage.removeItem(RULES_KEY)
      await refresh()
      setUnavailable(false)
    })

  const moments = stored?.moments ?? 0
  const days = stored ? daysSince(stored.firstOpenedAt) : 0
  const daysSinceAsked = stored?.askedAt === undefined ? null : daysSince(stored.askedAt)
  const askedThisVersion = stored?.askedVersion === VERSION
  const rules = [
    { title: 'On iPhone, iPad or Android', description: isWeb ? 'Not in a browser' : 'This is the app', met: !isWeb },
    { title: 'Three Good Moments', description: `${moments} of ${MIN_MOMENTS}`, met: moments >= MIN_MOMENTS, moments: true },
    { title: 'Three Days Since First Open', description: `${days} of ${MIN_DAYS}`, met: days >= MIN_DAYS },
    { title: 'Once per Version', description: askedThisVersion ? `Already asked in ${VERSION}` : `Not asked in ${VERSION} yet`, met: !askedThisVersion },
    { title: '120 Days Between Asks', description: daysSinceAsked === null ? 'Never asked' : `${daysSinceAsked} of ${MIN_DAYS_BETWEEN}`, met: daysSinceAsked === null || daysSinceAsked >= MIN_DAYS_BETWEEN }
  ]

  // The next good moment counts itself, so it's the one that asks from two on. Without this line, every rule could be
  // checked with nothing on screen, and it looked broken: only a good moment ever brings the prompt up.
  const nextAsks = moments + 1 >= MIN_MOMENTS && rules.every((rule) => rule.met || rule.moments)
  const caption = isWeb ? 'Nothing counts in a browser, so the prompt never comes up.' : unavailable ? UNAVAILABLE : askedThisVersion ? 'Asked. Not again until a newer version, at least 120 days on. Start Over to try again.' : nextAsks ? 'The next good moment brings up the prompt.' : 'The next good moment just counts.'

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      <ScrollViewProvider>
        <ScrollViewHeader backAction={safeBack} title='Review Prompt' caption='@rific/review-prompt' />
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant='bodyMedium' style={{ color: theme.colors.onSurfaceVariant }}>
            Asks for a store rating at the right time. The app reports good moments, and this decides when to bring up the system&apos;s own rating prompt.
          </Text>
          <WebNote style={styles.webNote}>Off on web: the rating prompt belongs to the App Store and Google Play, so it only exists in the iOS and Android apps.</WebNote>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            See It Now
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            Asks on the first good moment, with no wait, and forgets it asked each time you press. A development build on iOS shows the prompt every time, but can&apos;t send a rating. A real app shouldn&apos;t put this behind a button, since the system may show nothing.
          </Text>
          <Button mode='contained' icon='star-outline' disabled={isWeb} onPress={showNow}>
            Show Prompt
          </Button>
          <Text variant='bodySmall' style={[styles.result, { color: theme.colors.onSurfaceVariant }]}>
            {nowResult}
          </Text>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            The Real Rules
          </Text>
          <Text variant='bodySmall' style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            The defaults an app gets, counted from when this demo first loaded. It only ever asks at a good moment, so if the three days pass last, it waits for one more. After it asks, the count starts again, and it waits at least 120 days and for a newer version.
          </Text>
          <Surface style={[styles.card, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            {rules.map((rule) => (
              <List.Item key={rule.title} title={rule.title} description={rule.description} left={(props) => <List.Icon {...props} icon={rule.met ? 'check-circle-outline' : 'circle-outline'} color={rule.met ? theme.colors.primary : theme.colors.onSurfaceVariant} />} />
            ))}
          </Surface>
          <View style={styles.row}>
            <Button mode='outlined' disabled={isWeb} onPress={reportMoment} compact>
              Good Moment
            </Button>
            <Button mode='outlined' disabled={isWeb} onPress={skipDays} compact>
              Skip 3 Days
            </Button>
            <Button mode='text' disabled={isWeb} onPress={startOver} compact>
              Start Over
            </Button>
          </View>
          <Text variant='bodySmall' style={[styles.result, { color: theme.colors.onSurfaceVariant }]}>
            {caption}
          </Text>

          <Divider style={styles.divider} />
          <Text variant='titleMedium' style={styles.sectionLabel}>
            How It Works
          </Text>
          <Surface style={[styles.card, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
            {INFO_ITEMS.map((item, i) => (
              <View key={item.label} style={[styles.infoItem, i === 0 && styles.infoItemFirst]}>
                <Text variant='labelMedium'>{item.label}</Text>
                <Text variant='bodySmall' style={[styles.infoItemDesc, { color: theme.colors.onSurfaceVariant }]}>
                  {item.desc}
                </Text>
              </View>
            ))}
          </Surface>

          <PackageApi name='review-prompt' />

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
  card: { borderRadius: 12 },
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
  infoItem: {
    borderTopColor: 'rgba(128,128,128,0.2)',
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 16
  },
  infoItemDesc: { marginTop: 4 },
  infoItemFirst: { borderTopWidth: 0 },
  result: { marginTop: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  sectionLabel: { marginBottom: 12 },
  webNote: { marginTop: 8 }
})

export default ReviewPromptDemo
