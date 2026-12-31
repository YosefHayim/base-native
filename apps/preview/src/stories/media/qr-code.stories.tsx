import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import { QrCodeExamples } from '@/examples/media/qr-code-examples'
import { QrCodeShowcase } from '@/examples/media/qr-code-showcase'
import { holdMovements } from '@/stories/steps/held-movements'

const meta = {
  title: 'QR code',
  component: QrCodeExamples,
} satisfies Meta<typeof QrCodeExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

export const Hello: Story = {}

function GuestNetworks() {
  return <QrCodeShowcase />
}

// While squares move there are several drawings. At rest there is one.
function readDrawings({ canvasElement }: PlayStep) {
  const paths = Array.from(canvasElement.querySelectorAll('svg path'))

  return paths.map(function readPath(path) {
    return path.getAttribute('d')
  })
}

async function choosePlace(step: PlayStep, place: string) {
  await step.userEvent.click(step.canvas.getByRole('button', { name: place }))
}

export const TheSquaresRestAsOneNewCode: Story = {
  render: GuestNetworks,
  async play(step) {
    const [diningRoom] = readDrawings(step)

    await choosePlace(step, 'Garden')

    await waitFor(function theSquaresRest() {
      const drawings = readDrawings(step)

      expect(drawings).toHaveLength(1)
      expect(drawings[0]).not.toBe(diningRoom)
    })
  },
}

export const TwoQuickPressesBringTheFirstCodeBack: Story = {
  render: GuestNetworks,
  async play(step) {
    const diningRoom = readDrawings(step)
    const movements = holdMovements()

    await choosePlace(step, 'Garden')

    const squaresOnTheirWay = readDrawings(step)

    await expect(squaresOnTheirWay.length).toBeGreaterThan(1)

    // The same squares turn around, so nothing jumps.
    await choosePlace(step, 'Dining room')
    await expect(readDrawings(step)).toEqual(squaresOnTheirWay)
    await movements.endMovements()

    await expect(readDrawings(step)).toEqual(diningRoom)
  },
}
