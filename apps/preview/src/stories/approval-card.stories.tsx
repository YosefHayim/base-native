import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { ApprovalCard, type ApprovalValue } from 'touchmade/approval-card'
import { Button } from 'touchmade/button'

import copy from '@/copy/approval-card.json'
import { ApprovalCardPreview } from '@/pages/approval-card-preview'
import { ApprovalCardShowcase } from '@/pages/approval-card-showcase'

const meta = {
  title: 'Approval card',
  component: ApprovalCardShowcase,
} satisfies Meta<typeof ApprovalCardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const HOLD = { name: 'Hold to approve' }
const LONG_WAIT = { timeout: 6000 }
const HALF_OF_LOW_RISK_HOLD = 400
const WHOLE_LOW_RISK_HOLD = 800

function waitMilliseconds(milliseconds: number) {
  return new Promise(function finishLater(finish) {
    setTimeout(finish, milliseconds)
  })
}

async function letGoThenHold({ canvas, userEvent }: PlayStep) {
  const hold = canvas.getByRole('button', HOLD)

  await userEvent.pointer({ target: hold, keys: '[MouseLeft>]' })
  await waitMilliseconds(HALF_OF_LOW_RISK_HOLD)
  await userEvent.pointer({ keys: '[/MouseLeft]' })
  await waitMilliseconds(WHOLE_LOW_RISK_HOLD)
  await expect(canvas.getByText(copy.showcaseOldVisit.time)).toBeVisible()
  await expect(hold).toHaveAccessibleName(HOLD.name)

  await userEvent.pointer({ target: hold, keys: '[MouseLeft>]' })
  await waitFor(function expectMoved() {
    expect(canvas.getByText(copy.showcaseNewVisit.time)).toBeVisible()
  }, LONG_WAIT)
  await userEvent.pointer({ keys: '[/MouseLeft]' })

  await expect(canvas.queryByText(copy.showcaseOldVisit.time)).toBeNull()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )
  await expect(canvas.getByRole('button', HOLD)).toBeVisible()
}

async function holdEnter({ canvas, userEvent }: PlayStep) {
  const hold = canvas.getByRole('button', HOLD)

  hold.focus()
  await userEvent.keyboard('{Enter}')
  await expect(hold).toHaveAccessibleName(HOLD.name)
  await expect(canvas.getByText(copy.showcaseOldVisit.time)).toBeVisible()

  await userEvent.keyboard('{Enter>}')
  await waitFor(function expectMoved() {
    expect(canvas.getByText(copy.showcaseNewVisit.time)).toBeVisible()
  }, LONG_WAIT)
  await userEvent.keyboard('{/Enter}')
}

async function decline({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Decline' }))

  await expect(canvas.getByText(copy.showcaseOldVisit.time)).toBeVisible()
  await expect(canvas.queryByRole('button', HOLD)).toBeNull()
}

async function pressTwiceWithAScreenReader({ canvas }: PlayStep) {
  const hold = canvas.getByRole('button', HOLD)

  // A screen reader presses like this, without a mouse or a finger.
  hold.click()

  await waitFor(function expectQuestion() {
    expect(hold).toHaveAccessibleName('Press again')
  })
  await expect(canvas.getByText(copy.showcaseOldVisit.time)).toBeVisible()

  hold.click()

  await waitFor(function expectMoved() {
    expect(canvas.getByText(copy.showcaseNewVisit.time)).toBeVisible()
  })
}

async function readAnswers({ canvas }: PlayStep) {
  const [approved, declined] = canvas.getAllByText('4 cartons')

  await expect(approved).not.toHaveStyle(CROSSED_OUT)
  await expect(declined).toHaveStyle(CROSSED_OUT)
}

const CROSSED_OUT = { textDecorationLine: 'line-through' }

// An app that changes its mind while a person is still answering.
function RestlessApp() {
  const [answer, setAnswer] = useState<ApprovalValue>('waiting')
  const [changes, setChanges] = useState(copy.showcaseChanges)

  function expire() {
    setAnswer('expired')
  }

  function replaceChanges() {
    setChanges([
      { label: 'Dentist, Dr. Levin', before: 'Thu 11, 14:30', after: 'Never' },
    ])
  }

  function sendSameChangesAgain() {
    setChanges(
      changes.map(function copyChange(change) {
        return { ...change }
      }),
    )
  }

  return (
    <>
      <ApprovalCard
        changes={changes}
        onValueChange={setAnswer}
        title={copy.showcaseTitle}
        value={answer}
      />
      <Button label={EXPIRE.name} onPress={expire} />
      <Button label={REPLACE.name} onPress={replaceChanges} />
      <Button label={SEND_AGAIN.name} onPress={sendSameChangesAgain} />
    </>
  )
}

const EXPIRE = { name: 'Expire' }
const REPLACE = { name: 'Replace the changes' }
const SEND_AGAIN = { name: 'Send the same changes again' }

function showRestlessApp() {
  return <RestlessApp />
}

async function holdHalfway({ canvas, userEvent }: PlayStep) {
  const hold = canvas.getByRole('button', HOLD)

  await userEvent.pointer({ target: hold, keys: '[MouseLeft>]' })
  await waitMilliseconds(HALF_OF_LOW_RISK_HOLD)
}

async function expectNothingTicked(canvasElement: HTMLElement) {
  const tickMarks = canvasElement.querySelectorAll('path[d^="M2.8 6.3"]')

  await expect(tickMarks.length).toBeGreaterThan(0)

  for (const tickMark of tickMarks) {
    const tick = tickMark.closest('div')

    await expect(tick).toHaveStyle({ opacity: '0' })
  }
}

async function expireDuringHold(step: PlayStep) {
  await holdHalfway(step)
  step.canvas.getByRole('button', EXPIRE).click()
  await waitMilliseconds(WHOLE_LOW_RISK_HOLD)

  await expectNothingTicked(step.canvasElement)
}

async function declineDuringHold(step: PlayStep) {
  await holdHalfway(step)
  step.canvas.getByRole('button', { name: 'Decline' }).click()
  await waitMilliseconds(WHOLE_LOW_RISK_HOLD)

  await expectNothingTicked(step.canvasElement)
}

async function replaceDuringHold(step: PlayStep) {
  const { canvas, userEvent } = step

  await holdHalfway(step)
  canvas.getByRole('button', REPLACE).click()
  await waitMilliseconds(WHOLE_LOW_RISK_HOLD)

  await expect(canvas.getByRole('button', HOLD)).toBeVisible()
  await expectNothingTicked(step.canvasElement)
  await userEvent.pointer({ keys: '[/MouseLeft]' })

  await holdHalfway(step)
  await waitFor(function expectApproved() {
    expect(canvas.queryByRole('button', HOLD)).toBeNull()
  }, LONG_WAIT)
}

async function replaceBetweenPresses({ canvas }: PlayStep) {
  const hold = canvas.getByRole('button', HOLD)

  hold.click()
  await waitFor(function expectQuestion() {
    expect(hold).toHaveAccessibleName('Press again')
  })

  canvas.getByRole('button', REPLACE).click()
  await waitFor(function expectFreshStart() {
    expect(hold).toHaveAccessibleName(HOLD.name)
  })

  hold.click()
  await waitFor(function expectQuestionAgain() {
    expect(hold).toHaveAccessibleName('Press again')
  })
}

async function sendAgainDuringHold(step: PlayStep) {
  await holdHalfway(step)
  step.canvas.getByRole('button', SEND_AGAIN).click()

  await waitFor(function expectApproved() {
    expect(step.canvas.queryByRole('button', HOLD)).toBeNull()
  }, LONG_WAIT)
}

// The app refuses every answer, so the card goes on waiting.
function RefusingApp() {
  const [answers, setAnswers] = useState(0)

  function refuse() {
    setAnswers(answers + 1)
  }

  return (
    <>
      <ApprovalCard
        changes={copy.showcaseChanges}
        onValueChange={refuse}
        title={copy.showcaseTitle}
        value="waiting"
      />
      <Text>{`Answers: ${answers}`}</Text>
    </>
  )
}

function showRefusingApp() {
  return <RefusingApp />
}

async function answerOnceForOneQuestion({ canvas }: PlayStep) {
  const hold = canvas.getByRole('button', HOLD)

  hold.click()
  await waitFor(function expectQuestion() {
    expect(hold).toHaveAccessibleName('Press again')
  })
  hold.click()
  await canvas.findByText('Answers: 1')

  // This press asks a new question.
  hold.click()
  await waitFor(function expectNewQuestion() {
    expect(hold).toHaveAccessibleName('Press again')
  })
  await expect(canvas.getByText('Answers: 1')).toBeVisible()
}

// The same question, but the app now does something else with the answer.
function AppThatTakesOver() {
  const [reader, setReader] = useState('Nobody')
  const [approvedBy, setApprovedBy] = useState('')

  function takeOver() {
    setReader('Rosa')
  }

  function approve() {
    setApprovedBy(reader)
  }

  return (
    <>
      <ApprovalCard
        changes={copy.showcaseChanges}
        onValueChange={approve}
        title={copy.showcaseTitle}
        value="waiting"
      />
      <Text>{`Told: ${approvedBy}`}</Text>
      <Button label="Take over" onPress={takeOver} />
    </>
  )
}

function showAppThatTakesOver() {
  return <AppThatTakesOver />
}

async function takeOverDuringHold(step: PlayStep) {
  await holdHalfway(step)
  step.canvas.getByRole('button', { name: 'Take over' }).click()

  await step.canvas.findByText('Told: Rosa', {}, LONG_WAIT)
  await step.userEvent.pointer({ keys: '[/MouseLeft]' })
}

function showPreview() {
  return <ApprovalCardPreview />
}

export const HeldLongEnough: Story = { play: letGoThenHold }

export const HeldWithEnter: Story = { play: holdEnter }

export const Declined: Story = { play: decline }

export const PressedByAScreenReader: Story = {
  play: pressTwiceWithAScreenReader,
}

export const OneAnswerForOneQuestion: Story = {
  render: showRefusingApp,
  play: answerOnceForOneQuestion,
}

export const TheNewestAppIsTold: Story = {
  render: showAppThatTakesOver,
  play: takeOverDuringHold,
}

export const ExpiredDuringHold: Story = {
  render: showRestlessApp,
  play: expireDuringHold,
}

export const DeclinedDuringHold: Story = {
  render: showRestlessApp,
  play: declineDuringHold,
}

export const NewChangesCancelTheHold: Story = {
  render: showRestlessApp,
  play: replaceDuringHold,
}

export const NewChangesCancelTheFirstPress: Story = {
  render: showRestlessApp,
  play: replaceBetweenPresses,
}

export const SameChangesKeepTheHold: Story = {
  render: showRestlessApp,
  play: sendAgainDuringHold,
}

export const WhatIsTrueStaysClear: Story = {
  render: showPreview,
  play: readAnswers,
}
