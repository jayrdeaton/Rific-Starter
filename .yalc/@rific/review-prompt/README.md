# @rific/review-prompt

Ask for a store rating at the right time in an Expo app. The app says when something has just gone well, and this decides whether it's time to show the system's own rating prompt, through [`expo-store-review`](https://docs.expo.dev/versions/latest/sdk/storereview/).

## Why

The App Store and Google Play both limit how often their prompt appears, and never say whether it did. Asking on the first launch wastes one of those chances on someone who hasn't used the app yet. So this waits:

- for **three good moments**: a win, something shared, something saved
- until **three days** after the app was first opened
- then **at least 120 days** before it asks the same person again, and only in a **newer version** of the app, after three more good moments

It keeps the count on the device and sends nothing anywhere.

## Installation

```sh
npm install @rific/review-prompt
npx expo install expo-store-review expo-constants @react-native-async-storage/async-storage
```

`expo-store-review` has native code, so the app needs a new build. In a build made without it, this does nothing.

## Usage

Create one for the whole app, in a file of its own:

```ts
// reviewPrompt.ts
import { createReviewPrompt } from '@rific/review-prompt'

export const reviewPrompt = createReviewPrompt()
```

Then report good moments, once each has finished:

```ts
import { reviewPrompt } from './reviewPrompt'

const onWin = () => {
  showResults()
  void reviewPrompt.goodMoment()
}
```

Import the file somewhere your first screen loads. Creating the prompt is what notes the day the app was first opened, so if it's only imported by a screen people reach later, the three days start there.

### Choosing good moments

- Pick things people do because the app worked for them, and report them when they're done, never in the middle of one.
- **Don't put it behind a "Rate us" button.** The system may show nothing, and the button would look broken. Link to your store page there instead.
- **Don't ask "Do you like this app?" first.** Google Play's rules don't allow a question before the prompt.

## API

### `createReviewPrompt(options?)`

Call it once, at module scope. Every option can be left out:

| Option | Default | What it does |
| --- | --- | --- |
| `minMoments` | `3` | Good moments before the first ask, and again before each later one |
| `minDays` | `3` | Days since the app was first opened before it asks at all |
| `minDaysBetween` | `120` | Days between one ask and the next, however many versions come out. The App Store shows at most three prompts in 365 days |
| `storageKey` | `'@rific/review-prompt'` | Where the count is kept in AsyncStorage |

Returns a `ReviewPrompt`:

- `goodMoment()`: counts a good moment, and asks if it's time. Resolves `true` when the system was asked to show its prompt, which doesn't mean it appeared. Never rejects, so there's nothing to catch.

A good moment that comes too early still counts. An ask that fails, or that comes where the prompt isn't available, doesn't use up the version's one ask: the next good moment tries again.

The types `ReviewPrompt` and `ReviewPromptOptions` are exported too.

## Where the prompt appears

| | |
| --- | --- |
| iOS, from the App Store | At most three times in 365 days for each person, and never for someone who has turned ratings requests off |
| iOS, a development build or the simulator | Every time, but a rating can't be sent |
| iOS, TestFlight | Never |
| Android, installed from Google Play (a testing track counts) | Up to a limit Google sets and doesn't publish |
| Android, installed any other way | Not reliably |
| Web | Never: `goodMoment()` does nothing |

To see it while developing, use `createReviewPrompt({ minMoments: 1, minDays: 0 })`. It still asks once per version and 120 days apart, so delete the app between tries.

---

Made by [Infinite Token](https://www.infinitetoken.com), the team behind [Lumber](https://lumber.infinitetoken.com): end-to-end encrypted logging.
