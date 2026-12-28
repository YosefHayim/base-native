import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { SwipeAction } from 'touchmade/swipe-action'

import { SwipeActionPreview } from '@/pages/swipe-action-preview'
import { dragSlowly, waitMilliseconds } from '@/stories/drag'

const meta = {
  title: 'Swipe action',
  component: SwipeActionPreview,
} satisfies Meta<typeof SwipeActionPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

function MemoRow() {
  const [pressedName, setPressedName] = useState('nothing')

  return (
    <View>
      <SwipeAction
        description="2:14"
        entrance="none"
        leadingButtons={[{ name: 'pin', label: 'Pin' }]}
        onButtonPress={setPressedName}
        title="Garden ideas"
        trailingButtons={[{ name: 'delete', label: 'Delete' }]}
      />
      <Text>Pressed {pressedName}</Text>
    </View>
  )
}

function showMemoRow() {
  return <MemoRow />
}

function findRow(canvas: Canvas) {
  return canvas.getByRole('button', { name: 'Garden ideas 2:14' })
}

async function deleteWithSinglePresses({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByRole('button', { name: 'Delete' })).toBeNull()

  await userEvent.click(findRow(canvas))
  await userEvent.click(canvas.getByRole('button', { name: 'Delete' }))
  await expect(canvas.getByText('Pressed delete')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Delete' })).toBeNull()

  // The other side opens the next time.
  await userEvent.click(findRow(canvas))
  await expect(canvas.queryByRole('button', { name: 'Delete' })).toBeNull()
  await userEvent.click(canvas.getByRole('button', { name: 'Pin' }))
  await expect(canvas.getByText('Pressed pin')).toBeVisible()
}

async function deleteWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const row = findRow(canvas)

  await userEvent.tab()
  await expect(row).toHaveFocus()

  // The hidden buttons are not on the way.
  await userEvent.tab()
  await expect(document.body).toHaveFocus()

  row.focus()
  await userEvent.keyboard('{Enter}')
  await expect(row).toHaveAttribute('aria-expanded', 'true')

  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Delete' })).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await expect(canvas.getByText('Pressed delete')).toBeVisible()
  await expect(row).toHaveFocus()
}

async function swipeOpen({ canvas, userEvent }: PlayStep) {
  await waitMilliseconds(100)

  const row = findRow(canvas)

  await dragSlowly(row, -200)
  // A browser sends a click after every drag that ends on the same row.
  row.click()
  await expect(canvas.getByRole('button', { name: 'Delete' })).toBeVisible()

  await userEvent.click(row)
  await waitFor(function isShut() {
    expect(row).toHaveAttribute('aria-expanded', 'false')
  })
}

export const Default: Story = {}

export const OpenedWithAPress: Story = {
  render: showMemoRow,
  play: deleteWithSinglePresses,
}

export const OpenedWithTheKeyboard: Story = {
  render: showMemoRow,
  play: deleteWithTheKeyboard,
}

export const OpenedWithASwipe: Story = {
  render: showMemoRow,
  play: swipeOpen,
}
