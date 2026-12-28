import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { RotatingWords } from 'touchmade/rotating-words'

import copy from '@/copy/rotating-words.json'
import { RotatingWordsShowcase } from '@/pages/rotating-words-showcase'

const meta = {
  title: 'Rotating words',
  component: RotatingWordsShowcase,
} satisfies Meta<typeof RotatingWordsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function hearTheSentenceOnce({ canvas }: PlayStep) {
  const sentence = canvas.getByText(WHOLE_SENTENCE)

  await expect(sentence.closest('[aria-hidden]')).toBeNull()

  // Everything that moves is only for the eye.
  for (const word of canvas.getAllByText('table')) {
    await expect(word.closest('[aria-hidden="true"]')).not.toBeNull()
  }
}

async function followTheWord({ canvas }: PlayStep) {
  await expect(canvas.getByText('Taverna Lume, 19:30')).toBeVisible()

  // The next word comes after two seconds.
  await canvas.findByText('Oma Jans, 18:00', {}, { timeout: 6000 })
}

async function stopAtTheWord({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseStop }))

  // A little longer than a word stays.
  await new Promise<void>(function waitAWhile(resolve) {
    setTimeout(resolve, 2600)
  })

  await expect(canvas.getByText('Taverna Lume, 19:30')).toBeVisible()
  await expect(canvas.queryByText('Oma Jans, 18:00')).toBeNull()
}

const GUESTS = ['two', 'the family']
const WHOLE_SENTENCE = 'A table for two, the family, a birthday, one tonight'

export const HeardOnce: Story = {
  play: hearTheSentenceOnce,
}

export const NextWord: Story = {
  play: followTheWord,
}

export const EnglishInHebrewApp: Story = {
  render: function showInHebrewApp() {
    return (
      <DirectionProvider direction="rtl">
        <RotatingWords paused sentence="A table for {word}" words={GUESTS} />
      </DirectionProvider>
    )
  },
  play: async function readFromTheLeft({ canvas }: PlayStep) {
    const table = canvas.getAllByText('table').at(-1)
    const guests = canvas.getAllByText('two').at(-1)

    await waitFor(function checkOrder() {
      const tablePlace = table?.getBoundingClientRect().left
      const guestsPlace = guests?.getBoundingClientRect().left

      expect(tablePlace).toBeLessThan(Number(guestsPlace))
    })
  },
}

export const Stopped: Story = {
  play: stopAtTheWord,
}
