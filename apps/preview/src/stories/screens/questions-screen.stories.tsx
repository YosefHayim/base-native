import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import {
  type QuestionAnswers,
  QuestionsScreen,
} from 'touchmade/questions-screen'

import copy from '@/copy/questions-screen.json'
import boardCopy from '@/copy/team-board.json'
import {
  boardQuestions,
  TeamBoard,
} from '@/docs/example-apps/team-board-example'
import { waitForever } from '@/stories/steps/wait'

const boardWords = boardCopy.english

const meta = {
  title: 'Questions screen',
  component: QuestionsScreen,
  args: {
    questions: boardQuestions,
    onAnswer: fn(),
    onDone: fn(),
  },
} satisfies Meta<typeof QuestionsScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const continueButton = { name: 'Continue' }
const ordersChoice = { name: 'Orders, From the first request to the delivery' }

function drawBoard(answers: QuestionAnswers) {
  return <TeamBoard answers={answers} />
}

async function answerAll({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', ordersChoice))
  await canvas.findByText(boardWords.peopleTitle)
  await expect(args.onAnswer).toHaveBeenLastCalledWith({ use: 'orders' })

  await userEvent.click(canvas.getByRole('button', { name: 'One more' }))
  await userEvent.click(canvas.getByRole('button', continueButton))

  await userEvent.type(
    await canvas.findByLabelText(boardWords.teamTitle),
    'Clay & Co{Enter}',
  )

  await userEvent.click(await canvas.findByRole('checkbox', { name: 'Who' }))
  await userEvent.click(canvas.getByRole('button', continueButton))

  await userEvent.click(await canvas.findByRole('radio', { name: '4' }))
  await waitFor(function handsOverEveryAnswer() {
    expect(args.onDone).toHaveBeenCalledExactlyOnceWith({
      use: 'orders',
      people: 2,
      team: 'Clay & Co',
      columns: ['owner'],
      experience: 4,
    })
  })
}

async function workAlone({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', ordersChoice))
  await canvas.findByText(boardWords.peopleTitle)
  await userEvent.click(canvas.getByRole('button', continueButton))

  await expect(await canvas.findByText(boardWords.columnsTitle)).toBeVisible()
  await expect(canvas.queryByText(boardWords.teamTitle)).toBeNull()
}

async function goBackAndForth({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', ordersChoice))
  await canvas.findByText(boardWords.peopleTitle)
  await userEvent.click(canvas.getByRole('button', { name: 'Back' }))

  await expect(await canvas.findByRole('radio', ordersChoice)).toHaveAttribute(
    'aria-checked',
    'true',
  )

  await userEvent.click(canvas.getByRole('button', continueButton))
  await expect(await canvas.findByText(boardWords.peopleTitle)).toBeVisible()
}

async function sendNothing({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', continueButton))
  await expect(canvas.getByText('Type an answer first')).toBeVisible()

  const teamName = canvas.getByLabelText(boardWords.teamTitle)

  await expect(teamName).toHaveFocus()
  await userEvent.type(teamName, 'C')
  await expect(canvas.queryByText('Type an answer first')).toBeNull()
}

async function skipTheLastQuestion({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Skip' }))
  await waitFor(function handsOverTheSkip() {
    expect(args.onDone).toHaveBeenCalledWith({
      use: 'orders',
      people: 1,
      columns: ['owner'],
      experience: null,
    })
  })
}

async function openTheBoard({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Open my board' }))
  await expect(args.onDone).toHaveBeenCalledWith(boardCopy.finishedAnswers)
}

async function loseTheConnection({ canvas, userEvent }: PlayStep) {
  const start = canvas.getByRole('button', { name: 'Open my board' })

  await userEvent.click(start)
  await expect(
    await canvas.findByText(
      "We couldn't save your answers. Check your connection and try again.",
    ),
  ).toBeVisible()
  await expect(start).toBeEnabled()
}

async function pressTwiceWhileWaiting({ canvas, userEvent, args }: PlayStep) {
  const start = canvas.getByRole('button', { name: 'Open my board' })

  await userEvent.click(start)
  await expect(start).toBeDisabled()
  await expect(args.onDone).toHaveBeenCalledTimes(1)
}

export const Answering: Story = {
  play: answerAll,
}

export const WorkingAlone: Story = {
  play: workAlone,
}

export const GoingBack: Story = {
  args: { preview: drawBoard },
  play: goBackAndForth,
}

export const NothingTyped: Story = {
  args: { defaultAnswers: { use: 'orders', people: 2 } },
  play: sendNothing,
}

export const Skipping: Story = {
  args: {
    defaultAnswers: { use: 'orders', people: 1, columns: ['owner'] },
  },
  play: skipTheLastQuestion,
}

export const Ready: Story = {
  args: {
    defaultAnswers: boardCopy.finishedAnswers,
    preview: drawBoard,
    words: copy.boardWords,
  },
  play: openTheBoard,
}

export const NoConnection: Story = {
  args: {
    ...Ready.args,
    onDone: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: loseTheConnection,
}

export const Waiting: Story = {
  args: {
    ...Ready.args,
    onDone: fn(async function neverAnswer() {
      await waitForever()
    }),
  },
  play: pressTwiceWhileWaiting,
}
