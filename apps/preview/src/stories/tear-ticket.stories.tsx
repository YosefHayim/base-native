import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Button, StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { TearTicket } from 'touchmade/tear-ticket'

import copy from '@/copy/tear-ticket.json'
import { TearTicketPreview } from '@/pages/tear-ticket-preview'
import { TearTicketShowcase } from '@/pages/tear-ticket-showcase'
import { dragSlowly, waitMilliseconds } from '@/stories/drag'

const meta = {
  title: 'Tear ticket',
  component: TearTicketShowcase,
} satisfies Meta<typeof TearTicketShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function useTicketWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const stub = canvas.getByRole('button', { name: copy.showcase.tear })

  stub.focus()
  await userEvent.keyboard('{Enter}')

  await waitFor(function expectStamp() {
    expect(canvas.getByText(copy.showcase.stamp)).toBeVisible()
  })
  await expect(
    canvas.queryByRole('button', { name: copy.showcase.tear }),
  ).toBeNull()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcase.again }),
  )
  await expect(canvas.queryByText(copy.showcase.stamp)).toBeNull()
  await expect(
    canvas.getByRole('button', { name: copy.showcase.tear }),
  ).toBeInTheDocument()
}

async function tearByHand({ canvas, userEvent }: PlayStep) {
  const stub = canvas.getByRole('button', { name: copy.coatTear })

  stub.scrollIntoView({ block: 'center' })

  await userEvent.click(stub)
  await expect(canvas.queryByText(copy.coatStamp)).toBeNull()

  await dragSlowly(stub, 40)
  await expect(canvas.queryByText(copy.coatStamp)).toBeNull()

  await dragSlowly(stub, -200)
  await expect(canvas.queryByText(copy.coatStamp)).toBeNull()

  await dragSlowly(stub, 90)
  await expect(await canvas.findByText(copy.coatStamp)).toBeInTheDocument()
}

// The way for a hand that cannot drag.
async function tearByHolding({ canvas, userEvent }: PlayStep) {
  const stub = canvas.getByRole('button', { name: copy.coatTear })

  stub.scrollIntoView({ block: 'center' })

  await userEvent.pointer({ target: stub, keys: '[MouseLeft>]' })
  await waitFor(
    function expectStamp() {
      expect(canvas.getByText(copy.coatStamp)).toBeVisible()
    },
    { timeout: 4000 },
  )
  await userEvent.pointer({ target: stub, keys: '[/MouseLeft]' })

  // It stays torn after the finger is gone.
  await waitMilliseconds(600)
  await expect(canvas.getByText(copy.coatStamp)).toBeVisible()
  await expect(canvas.queryByRole('button', { name: copy.coatTear })).toBeNull()
}

// Somebody who pulls a little and waits hasn't decided yet.
async function waitHalfway({ canvas, userEvent }: PlayStep) {
  const stub = canvas.getByRole('button', { name: copy.coatTear })
  const start = { clientX: 100, clientY: 100, pageX: 100, pageY: 100 }
  const aLittleFurther = { ...start, clientX: 120, pageX: 120 }

  await userEvent.pointer([
    { target: stub, keys: '[MouseLeft>]', coords: start },
    { target: stub, coords: aLittleFurther },
  ])
  await waitMilliseconds(1500)
  await expect(canvas.queryByText(copy.coatStamp)).toBeNull()
  await userEvent.pointer({
    target: stub,
    keys: '[/MouseLeft]',
    coords: aLittleFurther,
  })
}

async function tearWithAScreenReader({ canvas }: PlayStep) {
  // A screen reader presses like this, without a mouse or a finger.
  canvas.getByRole('button', { name: copy.ferryTear }).click()

  await expect(await canvas.findByText(copy.ferryStamp)).toBeInTheDocument()
}

async function keepLockedTicketWhole({ canvas, userEvent }: PlayStep) {
  const lockedStub = canvas
    .getAllByRole('button', { name: 'Tear off the stub' })
    .find(function isLocked(stub) {
      return stub.getAttribute('aria-disabled') == 'true'
    })

  if (lockedStub == null) {
    throw new Error('The locked ticket is missing.')
  }

  lockedStub.focus()
  await userEvent.keyboard('{Enter}')
  await dragSlowly(lockedStub, 140)

  await expect(canvas.queryByText('Used')).toBeNull()
}

async function followTheApp({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.appUse }))
  await expect(await canvas.findByText(copy.appStamp)).toBeInTheDocument()

  await userEvent.click(canvas.getByRole('button', { name: copy.appBack }))
  await expect(canvas.queryByText(copy.appStamp)).toBeNull()
}

// The door refuses the ticket, so it never becomes torn.
function RefusedTicket() {
  const [tries, setTries] = useState(0)

  function askAtTheDoor() {
    setTries(tries + 1)
  }

  return (
    <View style={looks.door}>
      <TearTicket
        stub={<Text>Row 4</Text>}
        torn={false}
        onTornChange={askAtTheDoor}
      >
        <Text>Harbour concert</Text>
      </TearTicket>
      <Text>{`Asked at the door: ${tries}`}</Text>
    </View>
  )
}

function showRefusedTicket() {
  return <RefusedTicket />
}

async function askOnceForOneHold({ canvas, userEvent }: PlayStep) {
  const stub = canvas.getByRole('button')
  const box = stub.getBoundingClientRect()
  const clientX = box.left + 4
  const clientY = box.top + 4
  const pulled = { buttons: 1, clientX: clientX + 300, clientY: clientY + 300 }

  fireEvent.mouseDown(stub, { buttons: 1, clientX, clientY })
  await canvas.findByText('Asked at the door: 1', {}, { timeout: 4000 })

  // The finger is still down, and now it pulls as well.
  fireEvent.mouseMove(stub, { ...pulled, clientX: clientX + 60, clientY })
  await waitMilliseconds(100)
  fireEvent.mouseMove(stub, { ...pulled, clientY })
  await waitMilliseconds(100)
  fireEvent.mouseUp(stub, pulled)
  await waitMilliseconds(100)
  await expect(canvas.getByText('Asked at the door: 1')).toBeVisible()

  stub.focus()
  await userEvent.keyboard('{Enter>5/}')
  await expect(canvas.getByText('Asked at the door: 2')).toBeVisible()
}

function LockedTicket() {
  const [isLocked, setIsLocked] = useState(false)

  function lock() {
    setIsLocked(true)
  }

  return (
    <View style={looks.door}>
      <TearTicket
        disabled={isLocked}
        words={{ used: 'Used', tearOffStub: 'Tear off row 4' }}
        stub={<Text>Row 4</Text>}
      >
        <Text>Harbour concert</Text>
      </TearTicket>
      <Button onPress={lock} title="Lock the ticket" />
    </View>
  )
}

function showLockedTicket() {
  return <LockedTicket />
}

async function lockDuringTheHold({ canvas, userEvent }: PlayStep) {
  const stub = canvas.getByRole('button', { name: 'Tear off row 4' })

  await userEvent.pointer({ target: stub, keys: '[MouseLeft>]' })
  await waitMilliseconds(500)
  canvas.getByRole('button', { name: 'Lock the ticket' }).click()
  await waitMilliseconds(1200)
  await expect(canvas.queryByText('Used')).toBeNull()
  await userEvent.pointer({ target: stub, keys: '[/MouseLeft]' })
  await expect(stub).toBeInTheDocument()
}

const looks = StyleSheet.create({
  door: { width: 360, gap: 16, padding: 24 },
})

function showExamples() {
  return <TearTicketPreview />
}

export const UsedAtTheDoor: Story = { play: useTicketWithTheKeyboard }

export const TornByHand: Story = { render: showExamples, play: tearByHand }

export const TornByHolding: Story = {
  render: showExamples,
  play: tearByHolding,
}

export const LockedDuringTheHold: Story = {
  render: showLockedTicket,
  play: lockDuringTheHold,
}

export const OneTryForOneHold: Story = {
  render: showRefusedTicket,
  play: askOnceForOneHold,
}

export const WholeWhilePulledALittle: Story = {
  render: showExamples,
  play: waitHalfway,
}

export const TornWithAScreenReader: Story = {
  render: showExamples,
  play: tearWithAScreenReader,
}

export const NotOpenYet: Story = {
  render: showExamples,
  play: keepLockedTicketWhole,
}

export const TornByTheApp: Story = {
  render: showExamples,
  play: followTheApp,
}
