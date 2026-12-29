import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/play-button.json'
import { PlayButtonExamples } from '@/examples/media/play-button-examples'

const meta = {
  title: 'Play button',
  component: PlayButtonExamples,
} satisfies Meta<typeof PlayButtonExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressPlay({ canvas, userEvent }: PlayStep) {
  const playButtons = canvas.getAllByRole('button')
  const playButton = playButtons[0]
  const isMissing = playButton == null

  if (isMissing) {
    throw new Error('play button missing')
  }

  await userEvent.click(playButton)

  await expect(canvas.getByText(copy.playing)).toBeVisible()
}

export const Playing: Story = {
  play: pressPlay,
}
