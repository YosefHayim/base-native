import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'

import { FlyingProgressExamples } from '@/examples/feedback/flying-progress-examples'
import { FlyingProgressShowcase } from '@/examples/feedback/flying-progress-showcase'

const meta = {
  title: 'Flying progress',
  component: FlyingProgressShowcase,
} satisfies Meta<typeof FlyingProgressShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const stillDesign = createDesign({ motion: { speed: 'off' } })
const untilFinished = { timeout: 12_000 }

// A test takes no time to move the ring, so it is there for one moment only.
function watchFlights(canvasElement: HTMLElement) {
  const flights = { count: 0 }

  const watcher = new MutationObserver(function countNew(changes) {
    for (const { addedNodes } of changes) {
      for (const added of addedNodes) {
        const isRing =
          added instanceof HTMLElement &&
          added.matches('[data-testid=flying-ring]')

        flights.count += Number(isRing)
      }
    }
  })

  watcher.observe(canvasElement, { childList: true, subtree: true })
  return flights
}

async function fliesAndIsReady({ canvas, canvasElement, userEvent }: PlayStep) {
  const flights = watchFlights(canvasElement)

  await expect(canvas.getByRole('button', { name: 'Downloads' })).toBeVisible()
  expect(canvas.queryByTestId('flying-ring')).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Download Poster' }))
  await waitFor(function hasFlown() {
    expect(flights.count).toBe(1)
  })

  const target = await canvas.findByRole(
    'button',
    { name: 'Downloads, 1 ready' },
    untilFinished,
  )

  expect(canvas.queryByTestId('flying-ring')).toBeNull()
  await expect(canvas.getByText('Poster is ready')).toBeInTheDocument()

  await userEvent.click(target)
  await expect(target).toHaveAccessibleName('Downloads')
}

async function isTriedAgainAtTheTarget({ canvas, userEvent }: PlayStep) {
  const failedTarget = canvas.getByRole('button', {
    name: 'Downloads, 1 failed',
  })

  await userEvent.click(failedTarget)

  // Nobody pressed the first button again, so nothing flies.
  await expect(failedTarget).toHaveAccessibleName(/1 in progress/)
  expect(canvas.queryByTestId('flying-ring')).toBeNull()

  await waitFor(function isReady() {
    expect(failedTarget).toHaveAccessibleName('Downloads, 1 ready')
  }, untilFinished)
}

async function standsAtTheTargetFromTheStart({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: 'Downloads, 1 in progress, 62%' }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Downloads, 3 in progress, 39%' }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Downloads, 1 in progress' }),
  ).toBeVisible()
  expect(canvas.queryByTestId('flying-ring')).toBeNull()
}

async function doesNotFlyWithLessMotion({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Download Poster' }))

  await canvas.findByRole('button', { name: 'Downloads, 1 in progress, 0%' })
  expect(canvas.queryByTestId('flying-ring')).toBeNull()
}

function showPreview() {
  return <FlyingProgressExamples />
}

function showWithoutMotion() {
  return (
    <DesignProvider design={stillDesign}>
      <FlyingProgressShowcase />
    </DesignProvider>
  )
}

export const FliesAndIsReady: Story = {
  play: fliesAndIsReady,
}

export const TriedAgainAtTheTarget: Story = {
  render: showPreview,
  play: isTriedAgainAtTheTarget,
}

export const RunningBeforeTheScreenOpened: Story = {
  render: showPreview,
  play: standsAtTheTargetFromTheStart,
}

export const WithLessMotion: Story = {
  render: showWithoutMotion,
  play: doesNotFlyWithLessMotion,
}
