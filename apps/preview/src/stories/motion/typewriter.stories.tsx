import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { Typewriter } from 'touchmade/typewriter'

import { TypewriterShowcase } from '@/examples/motion/typewriter-showcase'

const meta = {
  title: 'Typewriter',
  component: TypewriterShowcase,
} satisfies Meta<typeof TypewriterShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readWholeAnswerAtOnce({ canvas }: PlayStep) {
  await expect(canvas.getByText(WHOLE_ANSWER)).toBeInTheDocument()

  await expect(
    canvas.getByRole('button', { name: NEXT_QUESTION }),
  ).toBeDisabled()
}

async function askNextQuestion({ canvas, userEvent }: PlayStep) {
  const nextQuestion = canvas.getByRole('button', { name: NEXT_QUESTION })

  await waitForTheLastLetter(nextQuestion)
  await userEvent.click(nextQuestion)

  await expect(canvas.getByText(NEXT_ANSWER)).toBeInTheDocument()
  await expect(canvas.queryByText(WHOLE_ANSWER)).toBeNull()

  // The second answer is typed too, and then the first question comes back.
  const firstQuestion = canvas.getByRole('button', { name: FIRST_QUESTION })

  await expect(firstQuestion).toBeDisabled()
  await waitForTheLastLetter(firstQuestion)
}

async function waitForTheLastLetter(button: HTMLElement) {
  await waitFor(
    async function checkButton() {
      await expect(button).toBeEnabled()
    },
    { timeout: 12000 },
  )
}

const FIRST_QUESTION = 'What should I pack?'
const NEXT_QUESTION = 'Where do we eat on Friday?'

const WHOLE_ANSWER =
  'A light jacket. Evenings by the river drop to 14°. Shoes with grip. The pavements in Alfama are polished stone. A small bag. Tram 28 is always full.'

const NEXT_ANSWER =
  'Taberna Moderna, 20:00. The table for four is under Noa. It is a nine minute walk from the hotel, downhill.'

export const ReadableAtOnce: Story = {
  play: readWholeAnswerAtOnce,
}

export const AskedAgain: Story = {
  play: askNextQuestion,
}

const handleLastLetter = fn()

function showShortLine() {
  return <Typewriter lines={['Hi']} onFinish={handleLastLetter} />
}

async function waitForTheApp() {
  handleLastLetter.mockClear()

  await waitFor(async function lastLetterIsThere() {
    await expect(handleLastLetter).toHaveBeenCalledOnce()
  })
}

export const TellsTheAppAfterTheLastLetter: Story = {
  render: showShortLine,
  play: waitForTheApp,
}
