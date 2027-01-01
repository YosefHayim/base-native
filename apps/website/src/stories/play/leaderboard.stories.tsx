import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/leaderboard.json'
import { LeaderboardShowcase } from '@/examples/play/leaderboard-showcase'

const meta = {
  title: 'Leaderboard',
  component: LeaderboardShowcase,
} satisfies Meta<typeof LeaderboardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

function findRow(canvas: Canvas, words: string) {
  return canvas.getByLabelText(words)
}

async function ownRowStaysInSight({ canvas }: PlayStep) {
  const list = canvas.getByRole('list', { name: copy.showcaseTitle })
  const ownRow = findRow(canvas, '9, Dana Lind, 70 points, up 3')

  await waitFor(function isInsideTheList() {
    const listEdges = list.getBoundingClientRect()
    const rowEdges = ownRow.getBoundingClientRect()

    expect(rowEdges.height).toBeGreaterThan(40)
    expect(rowEdges.bottom).toBeLessThanOrEqual(listEdges.bottom)
    expect(rowEdges.top).toBeGreaterThan(listEdges.top)
  })
}

async function climbToTheTop({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: `${copy.showcaseAdd}, 22 km` }),
  )
  await expect(
    findRow(canvas, '6, Dana Lind, 92 points, up 3'),
  ).toBeInTheDocument()

  for (const ride of copy.showcaseRides.slice(1)) {
    await userEvent.click(
      canvas.getByRole('button', { name: `${copy.showcaseAdd}, ${ride} km` }),
    )
  }

  await expect(
    findRow(canvas, '1, Dana Lind, 154 points, up 3'),
  ).toBeInTheDocument()
  await expect(
    findRow(canvas, '4, Aya Mori, 119 points, down 1'),
  ).toBeInTheDocument()
}

export const OwnRowStaysInSight: Story = { play: ownRowStaysInSight }

export const ClimbToTheTop: Story = { play: climbToTheTop }
