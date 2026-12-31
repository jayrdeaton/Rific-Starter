import { DialogAccentProvider } from '@rific/dialogs'
import { render, screen } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { type ButtonProps, PaperProvider } from 'react-native-paper'

import { SolidButton } from '../../components/SolidButton'

const YELLOW = '#fdd835'

const colorsOf = async (props: Partial<ButtonProps>) => {
  await render(
    <PaperProvider>
      <DialogAccentProvider color={YELLOW}>
        <SolidButton testID='button' {...props}>
          Save
        </SolidButton>
      </DialogAccentProvider>
    </PaperProvider>
  )
  return {
    fill: StyleSheet.flatten(screen.getByTestId('button-container').props.style).backgroundColor,
    text: StyleSheet.flatten(screen.getByText('Save').props.style).color
  }
}

describe('SolidButton', () => {
  it('fills a solid button with the color as picked, with a label that reads on it', async () => {
    const { fill, text } = await colorsOf({ mode: 'contained' })
    expect(fill).toBe(YELLOW)
    expect(text).not.toBe('#ffffff')
  })

  it('leaves an outlined button to the theme', async () => {
    const { fill, text } = await colorsOf({ mode: 'outlined' })
    expect(fill).toBe('transparent')
    expect(text).not.toBe(YELLOW)
  })

  it('keeps the colors a button names', async () => {
    expect(await colorsOf({ mode: 'contained', buttonColor: '#123456', textColor: '#abcdef' })).toEqual({ fill: '#123456', text: '#abcdef' })
  })
})
