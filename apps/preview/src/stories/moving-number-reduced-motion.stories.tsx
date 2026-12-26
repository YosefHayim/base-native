import type { Meta, StoryObj } from '@storybook/react-native'
import { Dial } from 'base-native/dial'
import { AccessibilityInfo } from 'react-native'
import { expect, spyOn } from 'storybook/test'

const settingArrivesWithin = 100

const meta = {
  title: 'Moving number with reduced motion',
  component: Dial,
  // The controls ask the phone only once, so this story has a file of its own.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof Dial>

export default meta

type Story = StoryObj<typeof meta>

export const ChangesAtOnce: Story = {
  args: { defaultValue: 20, label: 'Volume', numberEffect: 'slide' },
  async play({ canvas, userEvent }) {
    await new Promise(function waitForSetting(resolve) {
      setTimeout(resolve, settingArrivesWithin)
    })

    await userEvent.tab()
    await userEvent.keyboard('{ArrowUp}')

    // Only the plain number is there, and nothing that moves on top of it.
    const volume = canvas.getByText('21')

    await expect(volume).toBeVisible()
    await expect(volume.nextElementSibling).toBeNull()
  },
}
