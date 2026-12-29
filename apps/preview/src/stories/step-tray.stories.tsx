import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect, fireEvent, screen, waitFor } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { StepTray } from 'touchmade/step-tray'

import { StepTrayPreview } from '@/pages/step-tray-preview'
import { StepTrayShowcase } from '@/pages/step-tray-showcase'
import { waitMilliseconds } from '@/stories/drag'

const meta = {
  title: 'Step tray',
  component: StepTrayShowcase,
} satisfies Meta<typeof StepTrayShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const calmDesign = createDesign({ motion: { speed: 'off' } })

const steps = [
  { id: 'day', title: 'Pick a day', buttonLabel: 'Next' },
  {
    id: 'check',
    title: 'Thursday at ten',
    description: 'At the harbour, with your own boat',
    buttonLabel: 'Book it',
  },
]

function Booking() {
  const [isBooked, setIsBooked] = useState(false)

  function book() {
    setIsBooked(true)
  }

  return (
    <>
      <StepTray defaultOpen onFinish={book} steps={steps} />
      {isBooked && <Text>Booked</Text>}
    </>
  )
}

function showBooking() {
  return <Booking />
}

function showCalmBooking() {
  return (
    <DesignProvider design={calmDesign}>
      <Booking />
    </DesignProvider>
  )
}

function showExamples() {
  return <StepTrayPreview />
}

async function bookToTheEnd({ canvas, userEvent }: PlayStep) {
  await userEvent.click(await screen.findByRole('button', { name: 'Next' }))
  await userEvent.click(await screen.findByRole('button', { name: 'Book it' }))

  await canvas.findByText('Booked')
  await waitForClosedTray()
}

async function goBackAStep({ userEvent }: PlayStep) {
  await screen.findByRole('button', { name: 'Next' })
  await expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  await userEvent.click(await screen.findByRole('button', { name: 'Back' }))

  await screen.findByRole('button', { name: 'Next' })
}

async function closeWithEscape({ canvas, userEvent }: PlayStep) {
  await screen.findByRole('button', { name: 'Next' })
  await userEvent.keyboard('{Escape}')

  await waitForClosedTray()
  await expect(canvas.queryByText('Booked')).toBeNull()
}

async function pullAway() {
  const place = await screen.findByRole('img', { name: 'Step 1 of 2' })
  const frame = place.getBoundingClientRect()
  const clientX = frame.left + frame.width / 2
  const clientY = frame.top + frame.height / 2

  fireEvent.mouseDown(place, { buttons: 1, clientX, clientY })
  fireEvent.mouseMove(place, { buttons: 1, clientX, clientY: clientY + 80 })
  // React Native ignores a second move within the same millisecond.
  await waitMilliseconds(16)
  fireEvent.mouseMove(place, { buttons: 1, clientX, clientY: clientY + 220 })
  fireEvent.mouseUp(place, { clientX, clientY: clientY + 220 })

  await waitForClosedTray()
}

async function waitForClosedTray() {
  await waitFor(function isGone() {
    expect(screen.queryByRole('img', { name: 'Step 1 of 2' })).toBeNull()
    expect(screen.queryByRole('img', { name: 'Step 2 of 2' })).toBeNull()
  })
}

export const Showcase: Story = {}

export const Examples: Story = { render: showExamples }

export const ToTheEnd: Story = { render: showBooking, play: bookToTheEnd }

export const WithoutMotion: Story = {
  render: showCalmBooking,
  play: bookToTheEnd,
}

export const BackAStep: Story = { render: showBooking, play: goBackAStep }

export const Escape: Story = { render: showBooking, play: closeWithEscape }

export const PulledAway: Story = { render: showBooking, play: pullAway }
