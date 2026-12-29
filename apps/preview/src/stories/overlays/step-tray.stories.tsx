import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect, fireEvent, screen, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { StepTray } from 'touchmade/step-tray'

import { StepTrayExamples } from '@/examples/overlays/step-tray-examples'
import { StepTrayShowcase } from '@/examples/overlays/step-tray-showcase'
import { wait } from '@/stories/steps/wait'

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
  return <StepTrayExamples />
}

// The app keeps it open, whatever the person does.
function showStubbornBooking() {
  return <StepTray open steps={steps} />
}

function CountedBooking() {
  const [finishCount, setFinishCount] = useState(0)
  const [isOpen, setIsOpen] = useState(true)

  function countFinish() {
    setFinishCount(finishCount + 1)
  }

  function openAgain() {
    setIsOpen(true)
  }

  return (
    <>
      <Button entrance="none" label="Open again" onPress={openAgain} />
      <StepTray
        onFinish={countFinish}
        onOpenChange={setIsOpen}
        open={isOpen}
        steps={steps}
      />
      <Text>{`Booked ${finishCount} times`}</Text>
    </>
  )
}

function showCountedBooking() {
  return <CountedBooking />
}

// A press right after another counts as a double tap, so a test that is faster
// than any hand presses until the step has gone.
async function pressBookIt(userEvent: PlayStep['userEvent']) {
  const bookButton = await screen.findByRole('button', { name: 'Book it' })

  await waitFor(async function isBooked() {
    await userEvent.click(bookButton)
    expect(screen.queryByRole('button', { name: 'Book it' })).toBeNull()
  })
}

async function bookToTheEnd({ canvas, userEvent }: PlayStep) {
  await userEvent.click(await screen.findByRole('button', { name: 'Next' }))
  await pressBookIt(userEvent)

  await canvas.findByText('Booked')
  await waitForClosedTray()
}

async function doubleTapThroughTheSteps({ canvas, userEvent }: PlayStep) {
  await userEvent.dblClick(await screen.findByRole('button', { name: 'Next' }))
  await userEvent.click(await screen.findByRole('button', { name: 'Book it' }))
  await expect(canvas.getByText('Booked 0 times')).toBeInTheDocument()

  await pressBookIt(userEvent)
  await waitForClosedTray()
  await expect(canvas.getByText('Booked 1 times')).toBeInTheDocument()

  await userEvent.click(canvas.getByRole('button', { name: 'Open again' }))
  await expect(
    await screen.findByRole('img', { name: 'Step 1 of 2' }),
  ).toBeInTheDocument()
}

async function pullTheStubbornOne() {
  const place = await screen.findByRole('img', { name: 'Step 1 of 2' })

  const closeButton = screen.getByRole('button', { name: 'Close' })

  function readShift() {
    const tray = closeButton.closest<HTMLElement>('[style*="translateY"]')

    return new DOMMatrix(tray?.style.transform).f
  }

  await waitFor(function hasComeUp() {
    expect(readShift()).toBe(0)
  })

  await pullPlaceDown(place)
  await waitFor(function isBack() {
    expect(Math.abs(readShift())).toBeLessThan(1)
  })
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

  await pullPlaceDown(place)
  await waitForClosedTray()
}

async function pullPlaceDown(place: HTMLElement) {
  const frame = place.getBoundingClientRect()
  const clientX = frame.left + frame.width / 2
  const clientY = frame.top + frame.height / 2

  fireEvent.mouseDown(place, { buttons: 1, clientX, clientY })
  fireEvent.mouseMove(place, { buttons: 1, clientX, clientY: clientY + 80 })
  // React Native ignores a second move within the same millisecond.
  await wait(16)
  fireEvent.mouseMove(place, { buttons: 1, clientX, clientY: clientY + 220 })
  fireEvent.mouseUp(place, { clientX, clientY: clientY + 220 })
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

export const DoubleTapped: Story = {
  render: showCountedBooking,
  play: doubleTapThroughTheSteps,
}

export const KeptOpen: Story = {
  render: showStubbornBooking,
  play: pullTheStubbornOne,
}
