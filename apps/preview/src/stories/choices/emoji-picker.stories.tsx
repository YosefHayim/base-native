import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import { EmojiPicker } from 'touchmade/emoji-picker'

import copy from '@/copy/emoji-picker.json'
import { EmojiPickerShowcase } from '@/examples/choices/emoji-picker-showcase'

const meta = {
  title: 'Emoji picker',
  component: EmojiPickerShowcase,
} satisfies Meta<typeof EmojiPickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function reactBySearch({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByLabelText('Search emoji'), 'party pop')
  await userEvent.click(canvas.getByRole('button', { name: 'party popper' }))

  await expect(
    canvas.getByRole('button', { name: `${copy.removeLabel} 🎉` }),
  ).toBeInTheDocument()
}

async function reactInAChosenTone({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Skin tone: Default' }),
  )
  await userEvent.click(canvas.getByRole('radio', { name: 'Medium' }))
  await userEvent.type(canvas.getByLabelText('Search emoji'), 'thumbs up')
  await userEvent.click(canvas.getByRole('button', { name: 'thumbs up' }))

  await expect(
    canvas.getByRole('button', { name: `${copy.removeLabel} 👍🏽` }),
  ).toBeInTheDocument()
}

function renderPickerAlone() {
  return <EmojiPicker />
}

async function rememberTheChoice({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByText('Recently used')).toBeNull()

  const grin = canvas.getByRole('button', { name: 'grinning face' })
  const topBefore = Math.round(grin.getBoundingClientRect().top)

  await userEvent.click(grin)
  await expect(canvas.getByText('Recently used')).toBeInTheDocument()

  const [, grinInItsGroup] = canvas.getAllByRole('button', {
    name: 'grinning face',
  })
  const topAfter = grinInItsGroup?.getBoundingClientRect().top ?? 0

  await expect(Math.round(topAfter)).toBe(topBefore)
}

export const TheGridStaysStillAfterAChoice: Story = {
  render: renderPickerAlone,
  play: rememberTheChoice,
}

export const ReactBySearch: Story = {
  play: reactBySearch,
}

export const ReactInAChosenTone: Story = {
  play: reactInAChosenTone,
}
