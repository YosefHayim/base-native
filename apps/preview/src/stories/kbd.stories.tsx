import type { Meta, StoryObj } from '@storybook/react-native'
import { Kbd, KbdGroup } from 'base-native/kbd'

import copy from '@/copy/kbd.json'

function KbdStory() {
  return (
    <KbdGroup>
      <Kbd>{copy.modifier}</Kbd>
      <Kbd>{copy.letter}</Kbd>
    </KbdGroup>
  )
}

const meta = {
  title: 'Kbd',
  component: KbdStory,
} satisfies Meta<typeof KbdStory>

export default meta

type Story = StoryObj<typeof meta>

export const Shortcut: Story = {}
