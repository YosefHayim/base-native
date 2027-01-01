import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { InlineCta } from 'touchmade/inline-cta'

import copy from '@/copy/inline-cta.json'
import { InlineCtaExamples } from '@/examples/layout/inline-cta-examples'

// The app holds the answer, and counts what it is told.
function TicketReminder() {
  const [isReminded, setIsReminded] = useState(false)
  const [undoCount, setUndoCount] = useState(0)

  function addReminder() {
    setIsReminded(true)
  }

  function removeReminder() {
    setIsReminded(false)
    setUndoCount(undoCount + 1)
  }

  return (
    <View>
      <InlineCta
        actionLabel={copy.remindAction}
        description={copy.remindDescription}
        done={isReminded}
        doneLabel={copy.remindDone}
        icon="bell"
        onAction={addReminder}
        onUndo={removeReminder}
        title={copy.remindTitle}
      />
      <Text>{`Taken back ${undoCount} times`}</Text>
    </View>
  )
}

function SaturdayOffer() {
  const [isPutAway, setIsPutAway] = useState(false)

  function putAway() {
    setIsPutAway(true)
  }

  if (isPutAway) {
    return <Text>Stays on Friday</Text>
  }

  return (
    <InlineCta
      actionLabel={copy.moveAction}
      doneLabel={copy.moveDone}
      onClose={putAway}
      title={copy.moveTitle}
    />
  )
}

function RightToLeftReminder() {
  return (
    <DirectionProvider direction="rtl">
      <InlineCta
        actionLabel="תזכירו לי"
        description="בשנה שעברה השורות הראשונות נגמרו תוך שעה"
        doneLabel="נזכיר לך ביום שני ב-9:45"
        icon="bell"
        onUndo={forgetReminder}
        title="הכרטיסים נפתחים ביום שני ב-10:00"
        words={{ undo: 'ביטול' }}
      />
    </DirectionProvider>
  )
}

function forgetReminder() {}

const meta = {
  title: 'Inline call to action',
  component: TicketReminder,
} satisfies Meta<typeof TicketReminder>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function askAndTakeBackWithKeys({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: copy.remindAction }).focus()
  await userEvent.keyboard('{Enter}')

  const undo = await canvas.findByRole('button', { name: 'Undo' })

  await expect(undo).toHaveFocus()

  await waitFor(async function seesOnlyTheReceipt() {
    await expect(canvas.queryByText(copy.remindTitle)).toBeNull()
  })

  await userEvent.keyboard('{Enter}')
  await expect(canvas.getByText('Taken back 1 times')).toBeVisible()

  await waitFor(async function seesTheQuestionAgain() {
    await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull()
    await expect(canvas.getByText(copy.remindTitle)).toBeVisible()
  })
}

async function tryAgainAfterAFailure({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.moveAction }))

  const tryAgain = await canvas.findByRole(
    'button',
    { name: 'Try again' },
    LONG_WAIT,
  )

  await expect(canvas.getAllByText("That didn't work")[0]).toBeVisible()
  await expect(canvas.queryByText(copy.moveDone)).toBeNull()

  await userEvent.click(tryAgain)
  await canvas.findAllByText(copy.moveDone, {}, LONG_WAIT)
}

async function nameTheGuestFirst({ canvas, userEvent }: PlayStep) {
  const addGuest = canvas.getByRole('button', { name: copy.guestAction })

  await expect(addGuest).toBeDisabled()

  await userEvent.type(
    canvas.getByRole('textbox', { name: copy.guestField }),
    'Noa Levi',
  )
  await userEvent.click(addGuest)

  await canvas.findAllByText('Noa Levi is on the guest list')
}

async function correctTheAddressAndSend({ canvas, userEvent }: PlayStep) {
  const address = canvas.getByRole('textbox', { name: copy.emailField })

  await userEvent.type(address, 'noa@harbour')
  await userEvent.click(canvas.getByRole('button', { name: copy.emailAction }))

  const tryAgain = await canvas.findByRole('button', { name: 'Try again' })

  await expect(canvas.getAllByText(copy.emailIncomplete)[0]).toBeVisible()
  await expect(address).toBeInvalid()

  await userEvent.type(address, '.com')
  await expect(address).toBeValid()

  await userEvent.click(tryAgain)

  // Nobody can change the address on its way.
  await waitFor(async function seesTheAddressWait() {
    await expect(address).toHaveAttribute('readonly')
  })

  await canvas.findAllByText(
    'The dates are on their way to noa@harbour.com',
    {},
    LONG_WAIT,
  )
}

async function putTheOfferAway({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Not now' }))
  await canvas.findByText('Stays on Friday')
}

const LONG_WAIT = { timeout: 4000 }

export const AskAndTakeBack: Story = { play: askAndTakeBackWithKeys }

export const FailsAndTriesAgain: Story = {
  render: InlineCtaExamples,
  play: tryAgainAfterAFailure,
}

export const NeedsANameFirst: Story = {
  render: InlineCtaExamples,
  play: nameTheGuestFirst,
}

export const WrongAddressThenSent: Story = {
  render: InlineCtaExamples,
  play: correctTheAddressAndSend,
}

export const PutAway: Story = { render: SaturdayOffer, play: putTheOfferAway }

export const RightToLeft: Story = { render: RightToLeftReminder }
