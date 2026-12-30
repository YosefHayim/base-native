import type { Meta, StoryObj } from '@storybook/react-native'
import { act, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fn, spyOn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { ConfirmButton } from 'touchmade/confirm-button'
import type { ButtonStatus } from 'touchmade/status-button'

import copy from '@/copy/button.json'
import { wait } from '@/stories/steps/wait'

const AFTER_A_DOUBLE_PRESS = 500
const CALM_TIME = 10_000
const TURN_BACK_TIME = { timeout: 4000 }
const recordPress = fn()

const DELETE_WORDS = { yes: copy.deleteYes, no: copy.deleteNo }

const styles = StyleSheet.create({
  stage: {
    gap: 80,
    alignItems: 'flex-start',
  },
})

const meta = {
  title: 'Button that asks',
  component: ConfirmButton,
  args: {
    label: copy.deleteLabel,
    onPress: recordPress,
    question: copy.deleteQuestion,
    words: DELETE_WORDS,
  },
} satisfies Meta<typeof ConfirmButton>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

type Canvas = PlayStep['canvas']

async function expectQuestion(canvas: Canvas) {
  await canvas.findByRole('button', { name: copy.deleteYes })
  await canvas.findByRole('button', { name: copy.deleteNo })
}

async function expectNoQuestion(canvas: Canvas) {
  await waitFor(async function isTakenBack() {
    await expect(
      canvas.queryByRole('button', { name: copy.deleteNo }),
    ).toBeNull()
    await expect(
      canvas.queryByRole('button', { name: copy.deleteYes }),
    ).toBeNull()
  })
}

// After a failure its name is "Try again, Delete photo".
function isNameOfDelete(name: string) {
  return name.endsWith(copy.deleteLabel)
}

async function pressDelete({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: isNameOfDelete }))
}

async function askBeforeTheNextTry(step: PlayStep) {
  const { canvas, userEvent } = step

  await pressDelete(step)
  await expect(recordPress).not.toHaveBeenCalled()
  await expectQuestion(canvas)

  await wait(AFTER_A_DOUBLE_PRESS)
  await userEvent.click(canvas.getByRole('button', { name: copy.deleteYes }))
  await expect(recordPress).toHaveBeenCalledTimes(1)
}

export const AsksAgainWhileTheReasonStandsThere: Story = {
  args: { failedReason: copy.deleteFailedReason, status: 'failed' },
  play: askBeforeTheNextTry,
}

export const AsksAgainRightAfterAFailure: Story = {
  args: { status: 'failed' },
  play: askBeforeTheNextTry,
}

async function askAfterItWasDone(step: PlayStep) {
  const { canvas } = step

  await waitFor(async function turnedBack() {
    await expect(canvas.queryByText(copy.deleteDone)).toBeNull()
  }, TURN_BACK_TIME)
  await askBeforeTheNextTry(step)
}

export const AsksAgainAfterItWasDone: Story = {
  args: {
    status: 'done',
    words: { ...DELETE_WORDS, finished: copy.deleteDone },
  },
  play: askAfterItWasDone,
}

// The app sets the status back while the person still reads the question.
function FailureThatEnds() {
  const [status, setStatus] = useState<ButtonStatus>('failed')

  return (
    <ConfirmButton
      label={copy.deleteLabel}
      onPress={recordPress}
      question={copy.deleteQuestion}
      words={DELETE_WORDS}
      onStatusChange={setStatus}
      status={status}
    />
  )
}

async function keepAskingWhenTheFailureEnds(step: PlayStep) {
  await pressDelete(step)
  await wait(2500)
  await expectQuestion(step.canvas)
}

export const QuestionStaysWhenTheFailureEnds: Story = {
  render: FailureThatEnds,
  play: keepAskingWhenTheFailureEnds,
}

type RowChange = 'none' | 'label' | 'question' | 'disabled' | 'status'

// A list that recycles its rows gives a button on the screen another photo.
function RecycledRow() {
  const [change, setChange] = useState<RowChange>('none')
  const changes: RowChange[] = [
    'none',
    'label',
    'question',
    'disabled',
    'status',
  ]
  let label = copy.deleteLabel
  let status: ButtonStatus = 'idle'
  let question = copy.deleteQuestion

  if (change == 'label') {
    label = copy.sendLabel
  }

  if (change == 'question') {
    question = copy.deleteFailedReason
  }

  if (change == 'status') {
    status = 'loading'
  }

  return (
    <View style={styles.stage}>
      <ConfirmButton
        disabled={change == 'disabled'}
        label={label}
        onPress={recordPress}
        question={question}
        status={status}
        words={DELETE_WORDS}
      />
      {changes.map(function showChange(nextChange) {
        function applyChange() {
          setChange(nextChange)
        }

        return (
          <Button
            key={nextChange}
            label={`Change ${nextChange}`}
            onPress={applyChange}
          />
        )
      })}
    </View>
  )
}

// Without a mouse and without the focus, as when new data arrives.
async function changeRow(canvas: Canvas, change: RowChange) {
  await act(async function applyChange() {
    canvas.getByRole('button', { name: `Change ${change}` }).click()
  })
}

async function changeWhileItAsks(step: PlayStep) {
  const { canvas } = step
  const changes: RowChange[] = ['label', 'question', 'disabled', 'status']

  for (const change of changes) {
    await pressDelete(step)
    await expectQuestion(canvas)
    await changeRow(canvas, change)
    await expectNoQuestion(canvas)

    await changeRow(canvas, 'none')
    await wait(300)
    await expectNoQuestion(canvas)
  }

  await expect(recordPress).not.toHaveBeenCalled()
}

export const QuestionEndsWhenTheButtonDoesSomethingElse: Story = {
  render: RecycledRow,
  play: changeWhileItAsks,
}

function AskBesideOtherThings() {
  return (
    <View style={styles.stage}>
      <ConfirmButton
        label={copy.deleteLabel}
        onPress={recordPress}
        question={copy.deleteQuestion}
        words={DELETE_WORDS}
      />
      <Text>{copy.inboxLabel}</Text>
      <Button label={copy.shareLabel} />
    </View>
  )
}

async function pressElsewhere(step: PlayStep) {
  const { canvas, userEvent } = step

  await pressDelete(step)
  await expectQuestion(canvas)
  await userEvent.click(canvas.getByText(copy.inboxLabel))
  await expectNoQuestion(canvas)
}

export const PressElsewhereTakesTheQuestionBack: Story = {
  render: AskBesideOtherThings,
  play: pressElsewhere,
}

async function goOnWithTheKeyboard(step: PlayStep) {
  const { canvas, userEvent } = step

  await pressDelete(step)
  await expectQuestion(canvas)
  await userEvent.tab()
  await expectNoQuestion(canvas)
  await expect(
    canvas.getByRole('button', { name: copy.shareLabel }),
  ).toHaveFocus()
}

export const FocusElsewhereTakesTheQuestionBack: Story = {
  render: AskBesideOtherThings,
  play: goOnWithTheKeyboard,
}

async function leaveItAlone(step: PlayStep) {
  const { canvas } = step
  const startTimer = spyOn(globalThis, 'setTimeout')

  await pressDelete(step)
  await expectQuestion(canvas)

  const calmTimer = startTimer.mock.calls.find(function isCalmTimer(timer) {
    return timer[1] == CALM_TIME
  })

  startTimer.mockRestore()

  if (calmTimer == null) {
    throw new Error('Nothing takes the question back')
  }

  await act(async function letTimePass() {
    const [endCalmTime] = calmTimer

    endCalmTime()
  })
  await expectNoQuestion(canvas)
  await expect(
    canvas.getByRole('button', { name: copy.deleteLabel }),
  ).toHaveFocus()
}

export const QuestionLeavesAfterACalmTime: Story = {
  play: leaveItAlone,
}

async function pressEnterTwice({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: copy.deleteLabel }).focus()
  await userEvent.keyboard('{Enter}')

  const safeAnswer = await canvas.findByRole('button', { name: copy.deleteNo })
  const heardQuestion = canvas
    .getAllByText(copy.deleteQuestion)
    .filter(function isHeard(words) {
      return words.getAttribute('aria-live') == 'polite'
    })

  await expect(safeAnswer).toHaveFocus()
  await expect(heardQuestion).toHaveLength(1)

  await wait(AFTER_A_DOUBLE_PRESS)
  await userEvent.keyboard('{Enter}')
  await expect(recordPress).not.toHaveBeenCalled()
  await expectNoQuestion(canvas)
}

export const FocusLandsOnTheSafeAnswer: Story = {
  play: pressEnterTwice,
}

async function pressTwiceThenEnter({ canvas, userEvent }: PlayStep) {
  await userEvent.dblClick(
    canvas.getByRole('button', { name: copy.deleteLabel }),
  )
  await expect(
    await canvas.findByRole('button', { name: copy.deleteNo }),
  ).toHaveFocus()

  await wait(AFTER_A_DOUBLE_PRESS)
  await userEvent.keyboard('{Enter}')
  await expect(recordPress).not.toHaveBeenCalled()
}

export const DoublePressLeavesTheFocusOnTheSafeAnswer: Story = {
  play: pressTwiceThenEnter,
}
