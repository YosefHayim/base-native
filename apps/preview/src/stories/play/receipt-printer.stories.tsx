import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { type ReceiptLine, ReceiptPrinter } from 'touchmade/receipt-printer'

import copy from '@/copy/receipt-printer.json'
import { ReceiptPrinterShowcase } from '@/examples/play/receipt-printer-showcase'

const meta = {
  title: 'Receipt printer',
  component: ReceiptPrinterShowcase,
} satisfies Meta<typeof ReceiptPrinterShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function tearAndPrintAgain({ canvas, userEvent }: PlayStep) {
  const tearButton = canvas.getByRole('button', { name: 'Tear off' })

  await userEvent.click(tearButton)

  await expect(canvas.getByText(copy.showcaseSaved)).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Tear off' })).toBeNull()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )

  await expect(canvas.getByText(copy.showcaseWaiting)).toBeVisible()
  await expect(canvas.queryByText('Torn off')).toBeNull()
  await expect(canvas.queryByRole('button', { name: 'Tear off' })).toBeNull()

  await waitFor(
    function findTearButtonAgain() {
      return canvas.getByRole('button', { name: 'Tear off' })
    },
    { timeout: 5000 },
  )
}

const COFFEE = { id: 'coffee', label: 'Coffee', amount: '5.00' }
const BREAD = { id: 'bread', label: 'Bread', amount: '4.20' }

function LoadingReceipt() {
  const [lines, setLines] = useState<ReceiptLine[]>([])
  const [tornCount, setTornCount] = useState(0)

  function showCoffee() {
    setLines([COFFEE])
  }

  function addBread() {
    setLines([COFFEE, BREAD])
  }

  function countTear() {
    // Counts from the latest number, so a second call in one press shows.
    setTornCount(function addTear(count) {
      return count + 1
    })
  }

  return (
    <View>
      <ReceiptPrinter lines={lines} onTear={countTear} speed={50} />
      <Button label="Load" onPress={showCoffee} />
      <Button label="Add" onPress={addBread} />
      <Text>{`torn ${tornCount}`}</Text>
    </View>
  )
}

function showLoadingReceipt() {
  return <LoadingReceipt />
}

async function printWhatArrives({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByRole('button', { name: 'Tear off' })).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Load' }))
  await canvas.findByRole('button', { name: 'Tear off' })

  // Text with no opacity is skipped by a phone's screen reader.
  await expect(canvas.getByText('Receipt. Coffee, 5.00')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Add' }))
  await userEvent.click(await canvas.findByRole('button', { name: 'Tear off' }))

  await expect(
    canvas.getByText('Receipt. Coffee, 5.00. Bread, 4.20'),
  ).toBeVisible()
  await expect(canvas.getByText('torn 1')).toBeVisible()
}

async function pullPaper(step: PlayStep, distance: number) {
  const { canvas, userEvent } = step
  const paper = canvas.getByText('Total')
  const { left, top } = paper.getBoundingClientRect()

  function readSpot(moved: number) {
    const across = left + 5
    const down = top + moved

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: paper, coords: readSpot(0) },
    { target: paper, coords: readSpot(distance / 2) },
    { target: paper, coords: readSpot(distance) },
    { keys: '[/MouseLeft]', target: paper, coords: readSpot(distance) },
  ])
}

async function tearByALongPull(step: PlayStep) {
  const { canvas } = step

  await pullPaper(step, 40)
  await expect(canvas.getByText(copy.showcaseWaiting)).toBeVisible()

  await pullPaper(step, 70)
  await expect(canvas.getByText(copy.showcaseSaved)).toBeVisible()
}

export const LinesThatArriveLater: Story = {
  render: showLoadingReceipt,
  play: printWhatArrives,
}

export const TornByAPull: Story = {
  play: tearByALongPull,
}

export const TornAndPrintedAgain: Story = {
  play: tearAndPrintAgain,
}
