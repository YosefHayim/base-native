import type { Meta, StoryObj } from '@storybook/react-native'
import { Kbd, KbdGroup } from 'base-native/kbd'
import { expect } from 'storybook/test'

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

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheShortcut({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.modifier)).toBeVisible()
  await expect(canvas.getByText(copy.letter)).toBeVisible()
}

export const Shortcut: Story = {
  play: showTheShortcut,
}
