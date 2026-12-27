import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/map-stops.json'
import { MapStopsShowcase } from '@/pages/map-stops-showcase'

const meta = {
  title: 'Map stops',
  component: MapStopsShowcase,
} satisfies Meta<typeof MapStopsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The browser tells a row its height one frame after it is drawn.
function waitForHeights() {
  return new Promise(function waitTwoFrames(finish) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(finish)
    })
  })
}

async function reachTheMarketInTime({ canvas, userEvent }: PlayStep) {
  await waitForHeights()
  await expect(canvas.getByText('1 stop too late')).toBeVisible()

  const handle = canvas.getByRole('button', { name: 'Fish market, 4 of 5' })

  handle.focus()
  await userEvent.keyboard(' {ArrowUp}')

  // The map already shows the new order while the row is carried.
  await expect(
    canvas.getByRole('button', { name: 'On the map: stop 3, Fish market' }),
  ).toBeInTheDocument()

  await userEvent.keyboard(' ')
  await expect(canvas.queryByText('1 stop too late')).toBeNull()
  await expect(canvas.getByText('Done at 13:42')).toBeVisible()
}

async function chooseOnTheMap({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  await userEvent.click(
    canvas.getByRole('button', { name: 'On the map: stop 3, Clock museum' }),
  )

  const row = canvas.getByRole('button', {
    name: function startsWithMuseum(name) {
      return name.startsWith('3, Clock museum')
    },
  })

  await expect(row).toHaveAttribute('aria-pressed', 'true')

  const close = canvas.getByRole('button', { name: 'Show the map' })

  close.focus()
  await userEvent.keyboard('{Enter}')
  await expect(
    canvas.getByRole('button', { name: 'Show all stops' }),
  ).toHaveAttribute('aria-expanded', 'false')
  await expect(canvas.getByText(copy.showcaseTitle)).toBeVisible()
}

export const ReorderedByKeyboard: Story = { play: reachTheMarketInTime }

export const ChosenOnTheMap: Story = { play: chooseOnTheMap }
