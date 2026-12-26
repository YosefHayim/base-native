import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/tear-ticket.json'
import { TearTicketPreview } from '@/pages/tear-ticket-preview'
import { TearTicketShowcase } from '@/pages/tear-ticket-showcase'
import { dragSlowly } from '@/stories/drag'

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

function showExamples() {
  return <TearTicketPreview />
}

export const UsedAtTheDoor: Story = { play: useTicketWithTheKeyboard }

export const TornByHand: Story = { render: showExamples, play: tearByHand }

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
