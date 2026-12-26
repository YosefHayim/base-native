import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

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

function showPreview() {
  return <ApprovalCardPreview />
}

export const HeldLongEnough: Story = { play: letGoThenHold }

export const HeldWithEnter: Story = { play: holdEnter }

export const Declined: Story = { play: decline }

export const PressedByAScreenReader: Story = {
  play: pressTwiceWithAScreenReader,
}

export const WhatIsTrueStaysClear: Story = {
  render: showPreview,
  play: readAnswers,
}
