import type { Meta, StoryObj } from '@storybook/react-native'
import { ScreenButton } from 'base-native/screen-button'
import { StyleSheet, View } from 'react-native'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/help-screen.json'

const meta = {
  title: 'Screen button',
  component: ScreenButton,
  args: {
    label: copy.german.contact,
    onPress: fn(),
  },
  decorators: [
    function SmallPhone(Story) {
      return (
        <View style={looks.smallPhone}>
          <Story />
        </View>
      )
    },
  ],
} satisfies Meta<typeof ScreenButton>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function keepTheWordsInside({ canvas }: PlayStep) {
  const button = canvas.getByRole('button').getBoundingClientRect()
  const words = canvas.getByText(copy.german.contact).getBoundingClientRect()

  await expect(words.left).toBeGreaterThanOrEqual(button.left + 20)
  await expect(words.right).toBeLessThanOrEqual(button.right - 20)
  await expect(words.height).toBe(40)
}

export const LongGermanWords: Story = {
  play: keepTheWordsInside,
}

const looks = StyleSheet.create({
  smallPhone: {
    width: 280,
  },
})
