import { Menu } from '@rific/auto-paper'
import { withFeedback } from '@rific/feedback-press'
import type { ComponentProps, ComponentType } from 'react'
import { List, Text } from 'react-native-paper'

// What Paper can press and feedback-press has no wrapper for. Each is made once, here, so it clicks and buzzes like every
// other button. The lint rule (feedback-press/no-raw-press) names the wrapper to write when a new one is needed.
export const ListItem = withFeedback(List.Item)
export const MenuItem = withFeedback(Menu.Item, { onPress: 'selection' })
export const PressableText = withFeedback(Text as ComponentType<ComponentProps<typeof Text>>, { onPress: 'selection', onLongPress: 'notification' })
