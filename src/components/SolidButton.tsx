import { useDialogAccent } from '@rific/dialogs'
// eslint-disable-next-line feedback-press/no-raw-press -- this is the Button feedback-press draws with
import { Button, type ButtonProps } from 'react-native-paper'

// Paper's Button, with a solid one in the color as picked, as a dialog's main button is, where Paper
// would fill it with the theme's shade for text (see Theme.tsx: a yellow one came out brown). It has a
// label of its own, so the color needs no shade. One that names its own colors keeps them. Providers.tsx
// hands it to feedback-press, so every Button in the app is this one.
export const SolidButton = ({ buttonColor, textColor, ...props }: ButtonProps) => {
  const { fill, onFill } = useDialogAccent()
  const picked = props.mode === 'contained' && buttonColor === undefined
  return <Button {...props} buttonColor={picked ? fill : buttonColor} textColor={textColor ?? (picked ? onFill : undefined)} />
}
