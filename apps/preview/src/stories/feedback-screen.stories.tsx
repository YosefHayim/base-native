import type { Meta, StoryObj } from '@storybook/react-native'
import { FeedbackScreen } from 'base-native/feedback-screen'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/feedback-screen.json'

const meta: Meta<typeof FeedbackScreen> = {
  title: 'Feedback screen',
  component: FeedbackScreen,
  args: {
    onClose: fn(),
    onDone: fn(),
    onReviewInStore: fn(),
    onSend: fn(async function sendToTeam() {}),
  },
}

export default meta

type Story = StoryObj<typeof FeedbackScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const REVIEW_LINK = { name: 'Write a review in the store' }
const SEND_BUTTON = { name: 'Send to the team' }

async function refuse() {
  return { field: 'message', message: copy.problem }
}

async function loseConnection() {
  throw new Error('No connection')
}

async function moveFace({ canvas, userEvent }: PlayStep, key: string) {
  canvas.getByRole('slider').focus()
  await userEvent.keyboard(key)
}

// Apple forbids leading only happy people to the store.
async function treatEveryMoodTheSame(step: PlayStep) {
  const { canvas } = step
  const linkBefore = canvas.getByRole('link', REVIEW_LINK).outerHTML
  const sendBefore = canvas.getByRole('button', SEND_BUTTON).outerHTML

  await moveFace(step, '{Home}')
  await expect(canvas.getByText('What went wrong?')).toBeVisible()
  await expect(canvas.getByRole('link', REVIEW_LINK).outerHTML).toBe(linkBefore)
  await expect(canvas.getByRole('button', SEND_BUTTON).outerHTML).toBe(
    sendBefore,
  )

  await moveFace(step, '{End}')
  await expect(canvas.getByText('What do you like most?')).toBeVisible()
  await expect(canvas.getByRole('link', REVIEW_LINK).outerHTML).toBe(linkBefore)
  await expect(canvas.getByRole('button', SEND_BUTTON).outerHTML).toBe(
    sendBefore,
  )
}

async function sendMoodAndWords(step: PlayStep) {
  const { args, canvas, userEvent } = step

  await moveFace(step, '{Home}')
  await userEvent.type(canvas.getByRole('textbox'), copy.message)
  await userEvent.click(canvas.getByRole('button', SEND_BUTTON))

  await canvas.findByText('Thank you, we got it')
  await expect(args.onSend).toHaveBeenCalledWith({
    mood: 0,
    message: copy.message,
  })
}

async function sendOnlyTheMood(step: PlayStep) {
  const { args, canvas, userEvent } = step

  await moveFace(step, '{End}')
  await userEvent.click(canvas.getByRole('button', SEND_BUTTON))

  await canvas.findByText('Thank you, we got it')
  await expect(args.onSend).toHaveBeenCalledWith({ mood: 100, message: '' })
}

async function askForAnAnswer({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', SEND_BUTTON))

  await canvas.findByText('Move the face or write a few words')
  await expect(args.onSend).not.toHaveBeenCalled()
}

async function keepWords({ canvas, userEvent }: PlayStep, problem: string) {
  await userEvent.click(canvas.getByRole('button', SEND_BUTTON))

  await canvas.findByText(problem)
  await expect(canvas.getByRole('textbox')).toHaveValue(copy.message)
}

async function keepWordsWhenRefused(step: PlayStep) {
  await keepWords(step, copy.problem)
}

async function keepWordsWithoutConnection(step: PlayStep) {
  await keepWords(step, 'It wasn’t sent. Check your connection and try again.')
}

async function refuseTooManyLetters(step: PlayStep) {
  await keepWords(step, 'Make it shorter, up to 10 letters')
  await expect(step.args.onSend).not.toHaveBeenCalled()
}

export const EveryMoodTheSame: Story = { play: treatEveryMoodTheSame }

export const MoodAndWords: Story = { play: sendMoodAndWords }

export const OnlyTheMood: Story = { play: sendOnlyTheMood }

export const NothingYet: Story = { play: askForAnAnswer }

export const TooLong: Story = {
  args: { defaultMessage: copy.message, maxLength: 10 },
  play: refuseTooManyLetters,
}

export const Refused: Story = {
  args: { defaultMessage: copy.message, onSend: fn(refuse) },
  play: keepWordsWhenRefused,
}

export const NoConnection: Story = {
  args: { defaultMessage: copy.message, onSend: fn(loseConnection) },
  play: keepWordsWithoutConnection,
}
