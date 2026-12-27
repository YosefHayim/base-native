import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { RunSplitsShowcase } from '@/pages/run-splits-showcase'

const meta = {
  title: 'Run splits',
  component: RunSplitsShowcase,
} satisfies Meta<typeof RunSplitsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readKilometresByKeys({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('8.42 km')).toBeVisible()

  const bars = canvas.getByRole('slider', { name: 'Kilometres' })

  bars.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByText('Kilometre 1')).toBeVisible()
  await expect(bars).toHaveAttribute('aria-valuenow', '1')

  await userEvent.keyboard('{End}')
  await expect(canvas.getByText('Kilometre 9')).toBeVisible()

  await userEvent.keyboard('{Escape}')
  await expect(canvas.getByText('8.42 km')).toBeVisible()
}

// The browser tells the bars their width one frame after they are drawn.
function waitForWidth() {
  return new Promise(function waitTwoFrames(finish) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(finish)
    })
  })
}

async function touchAKilometre({ canvas, userEvent }: PlayStep) {
  await waitForWidth()

  const bars = canvas.getByRole('slider', { name: 'Kilometres' })
  const frame = bars.getBoundingClientRect()
  const across = frame.left + frame.width / 2
  const down = frame.top + frame.height / 2
  const spot = {
    clientX: across,
    clientY: down,
    pageX: across + window.scrollX,
    pageY: down + window.scrollY,
  }

  await userEvent.pointer({ keys: '[MouseLeft]', target: bars, coords: spot })
  await expect(canvas.getByText('Kilometre 5')).toBeVisible()

  await userEvent.pointer({ keys: '[MouseLeft]', target: bars, coords: spot })
  await expect(canvas.getByText('8.42 km')).toBeVisible()
}

// A phone cuts a number that is wider than its place. Two digits need 24.
async function readsTheLastNumber({ canvas }: PlayStep) {
  await waitForWidth()

  const lastNumber = canvas.getByText('9')

  expect(lastNumber.getBoundingClientRect().width).toBeGreaterThanOrEqual(24)
}

export const NumbersHaveRoomForTwoDigits: Story = { play: readsTheLastNumber }

export const KilometresByKeyboard: Story = { play: readKilometresByKeys }

export const TouchedKilometre: Story = { play: touchAKilometre }
