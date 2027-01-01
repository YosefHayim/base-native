import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, within } from 'storybook/test'
import { Poll } from 'touchmade/poll'

import copy from '@/copy/poll.json'
import { PollExamples } from '@/examples/choices/poll-examples'
import { PollShowcase } from '@/examples/choices/poll-showcase'

const meta = {
  title: 'Poll',
  component: PollShowcase,
} satisfies Meta<typeof PollShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

const handleTimeIsUp = fn()

function findPoll(canvas: Canvas, question: string) {
  return within(canvas.getByLabelText(question))
}

async function voteChangeAndTakeBack({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('6 votes')).toBeVisible()

  await userEvent.click(canvas.getByRole('radio', { name: 'Lisbon' }))
  await expect(
    canvas.getByRole('radio', { name: 'Lisbon, 57 percent, 4 votes' }),
  ).toBeChecked()

  await userEvent.click(
    canvas.getByRole('radio', { name: 'Trieste, 29 percent, 2 votes' }),
  )

  const changedVote = canvas.getByRole('radio', {
    name: 'Trieste, 43 percent, 3 votes',
  })

  await expect(changedVote).toBeChecked()

  await userEvent.click(changedVote)
  await expect(canvas.getByRole('radio', { name: 'Trieste' })).not.toBeChecked()
}

async function sendSeveralAnswers({ canvas, userEvent }: PlayStep) {
  const evenings = findPoll(canvas, copy.severalQuestion)
  const send = canvas.getByRole('button', { name: 'Vote' })
  const friday = evenings.getByRole('checkbox', { name: 'Friday, 9 April' })

  await expect(send).toBeDisabled()

  await userEvent.click(
    evenings.getByRole('checkbox', { name: 'Tuesday, 6 April' }),
  )
  await userEvent.click(friday)

  // No result is told before all answers were sent.
  await expect(friday).toHaveAccessibleName('Friday, 9 April')

  await userEvent.click(send)
  await expect(canvas.getByText('18 votes')).toBeVisible()
  await expect(friday).toHaveAccessibleName(
    'Friday, 9 April, 22 percent, 4 votes',
  )
  await expect(
    canvas.getByRole('button', { name: 'Change my vote' }),
  ).toBeVisible()
}

async function voteStaysForGood({ canvas, userEvent }: PlayStep) {
  const names = findPoll(canvas, copy.onceQuestion)

  await userEvent.click(names.getByRole('radio', { name: 'Otto' }))

  for (const answer of names.getAllByRole('radio')) {
    await expect(answer).toHaveAttribute('aria-disabled', 'true')
  }
}

async function closesByItself({ canvas }: PlayStep) {
  handleTimeIsUp.mockClear()

  const closedWord = await canvas.findByText('Closed', {}, { timeout: 4000 })

  await expect(closedWord).toBeVisible()
  await expect(
    canvas.getByRole('radio', { name: 'Lisbon, 63 percent, 5 votes' }),
  ).toHaveAttribute('aria-disabled', 'true')
  await expect(handleTimeIsUp).toHaveBeenCalledOnce()
}

function showExamples() {
  return <PollExamples />
}

function showLastSecond() {
  return (
    <Poll
      label={copy.sampleQuestion}
      onFinish={handleTimeIsUp}
      options={copy.sampleOptions}
      secondsLeft={1}
    />
  )
}

export const VoteChangeAndTakeBack: Story = { play: voteChangeAndTakeBack }

export const SeveralAnswersSentTogether: Story = {
  render: showExamples,
  play: sendSeveralAnswers,
}

export const VoteStaysForGood: Story = {
  render: showExamples,
  play: voteStaysForGood,
}

export const ClosesWhenTheTimeIsUp: Story = {
  render: showLastSecond,
  play: closesByItself,
}
