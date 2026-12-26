import type { Meta, StoryObj } from '@storybook/react-native'
import { ShowMore } from 'base-native/show-more'
import { StyleSheet } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/show-more.json'
import { ShowMorePreview } from '@/pages/show-more-preview'

const meta = {
  title: 'Show more',
  component: ShowMorePreview,
} satisfies Meta<typeof ShowMorePreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// Two lines of the control's own text.
const CUT_HEIGHT = 48

const looks = StyleSheet.create({
  phone: {
    width: 340,
  },
})

function showLongText() {
  return (
    <ShowMore entrance="none" lines={2} style={looks.phone}>
      {copy.linesWords}
    </ShowMore>
  )
}

function showShortText() {
  return (
    <ShowMore entrance="none" lines={2} style={looks.phone}>
      {copy.shortWords}
    </ShowMore>
  )
}

function readShownHeight(words: HTMLElement): number {
  const cutWindow = words.parentElement?.parentElement

  if (cutWindow == null) {
    throw new Error('The text has no window around it')
  }

  return cutWindow.getBoundingClientRect().height
}

async function openAndCloseTheRest({ canvas, userEvent }: PlayStep) {
  const words = canvas.getByText(copy.linesWords)
  const button = await canvas.findByRole('button', { name: 'Show more' })

  await expect(readShownHeight(words)).toBe(CUT_HEIGHT)
  await expect(button).toHaveAttribute('aria-expanded', 'false')

  await userEvent.click(button)

  await waitFor(function showsEverything() {
    expect(readShownHeight(words)).toBe(words.getBoundingClientRect().height)
  })
  await expect(button).toHaveAttribute('aria-expanded', 'true')

  await userEvent.click(canvas.getByRole('button', { name: 'Show less' }))

  await waitFor(function isCutAgain() {
    expect(readShownHeight(words)).toBe(CUT_HEIGHT)
  })
}

async function leaveShortTextAlone({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.shortWords)).toBeVisible()
  await expect(canvas.queryByRole('button')).toBeNull()
}

export const Examples: Story = {}

export const LongText: Story = {
  render: showLongText,
  play: openAndCloseTheRest,
}

export const ShortText: Story = {
  render: showShortText,
  play: leaveShortTextAlone,
}
