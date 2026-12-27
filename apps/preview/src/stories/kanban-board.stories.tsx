import type { Meta, StoryObj } from '@storybook/react-native'
import { KanbanBoard } from 'base-native/kanban-board'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/kanban-board.json'
import { KanbanBoardPreview } from '@/pages/kanban-board-preview'
import { KanbanBoardShowcase } from '@/pages/kanban-board-showcase'

const meta = {
  title: 'Kanban board',
  component: KanbanBoardShowcase,
} satisfies Meta<typeof KanbanBoardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

// The browser tells a card its height one frame after it is drawn.
function waitForHeights() {
  return new Promise(function waitTwoFrames(finish) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(finish)
    })
  })
}

function findCard(canvas: Canvas, label: string) {
  return canvas.getByRole('button', {
    name: function startsWithLabel(name) {
      return name.startsWith(`${label}, `)
    },
  })
}

function readSpot(card: HTMLElement, movedAcross: number) {
  const frame = card.getBoundingClientRect()
  const across = frame.left + frame.width / 2 + movedAcross
  const down = frame.top + frame.height / 2

  return {
    clientX: across,
    clientY: down,
    pageX: across + window.scrollX,
    pageY: down + window.scrollY,
  }
}

async function boardFollowsToTheLastColumn({ canvas, userEvent }: PlayStep) {
  await waitForHeights()
  await expect(canvas.getByText('1 of 6 things done')).toBeVisible()

  const menu = findCard(canvas, 'Print the menu')
  const start = readSpot(menu, 0)
  const edge = readSpot(menu, 150)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: menu, coords: start },
    { target: menu, coords: edge },
    { target: menu, coords: edge },
  ])

  await waitFor(
    function hangsOverDone() {
      expect(canvas.getByText('Moved to Done, 1 of 2')).toBeInTheDocument()
    },
    { timeout: 4000 },
  )

  await userEvent.pointer({
    keys: '[/MouseLeft]',
    target: menu,
    coords: edge,
  })

  await expect(canvas.getByText('2 of 6 things done')).toBeVisible()
  await expect(findCard(canvas, 'Print the menu')).toHaveAccessibleName(
    'Print the menu, Done, 1 of 2',
  )
}

async function fullColumnIsSteppedOver({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const card = findCard(canvas, 'Export as PDF')

  card.focus()
  await userEvent.keyboard(' ')
  await expect(canvas.getByText('Full')).toBeVisible()

  await userEvent.keyboard('{ArrowRight} ')
  await expect(findCard(canvas, 'Export as PDF')).toHaveAccessibleName(
    'Export as PDF, Live, 1 of 1',
  )
  await expect(findCard(canvas, 'Export as PDF')).toHaveFocus()
}

async function escapeBringsBack({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const card = findCard(canvas, 'Invite by link')

  card.focus()
  await userEvent.keyboard(' {ArrowRight}{Escape}')
  await expect(card).toHaveAccessibleName('Invite by link, In review, 1 of 2')
}

async function cardMovesWithoutDragging({ canvas, userEvent }: PlayStep) {
  await waitForHeights()
  await userEvent.click(
    canvas.getByRole('button', { name: 'Move Export as PDF' }),
  )

  await expect(await screen.findByText('Move up')).toBeInTheDocument()
  await expect(screen.queryByText('Move down')).toBeNull()
  await expect(screen.queryByText('Move to In review')).toBeNull()

  await userEvent.click(screen.getByText('Move to Live'))
  await expect(findCard(canvas, 'Export as PDF')).toHaveAccessibleName(
    'Export as PDF, Live, 1 of 1',
  )
}

function PressableBoard() {
  const [openedId, setOpenedId] = useState('')

  return (
    <View style={styles.wide}>
      <KanbanBoard
        columnWidth={200}
        columns={copy.limitColumns}
        defaultCards={copy.limitCards}
        label={copy.limitLabel}
        onCardPress={setOpenedId}
      />
      <Text>{`Opened: ${openedId}`}</Text>
    </View>
  )
}

function showPressableBoard() {
  return <PressableBoard />
}

async function shortTapOpensTheCard({ canvas, userEvent }: PlayStep) {
  await waitForHeights()
  await userEvent.click(findCard(canvas, 'Export as PDF'))

  await expect(canvas.getByText('Opened: export')).toBeVisible()
  await expect(findCard(canvas, 'Export as PDF')).toHaveAccessibleName(
    'Export as PDF, Ready, 2 of 2',
  )
}

function showExamples() {
  return <KanbanBoardPreview />
}

const styles = StyleSheet.create({
  wide: {
    width: '100%',
  },
})

export const BoardFollowsToTheLastColumn: Story = {
  play: boardFollowsToTheLastColumn,
}

export const FullColumnIsSteppedOver: Story = {
  render: showExamples,
  play: fullColumnIsSteppedOver,
}

export const EscapeBringsBack: Story = {
  render: showExamples,
  play: escapeBringsBack,
}

export const CardMovesWithoutDragging: Story = {
  render: showExamples,
  play: cardMovesWithoutDragging,
}

export const ShortTapOpensTheCard: Story = {
  render: showPressableBoard,
  play: shortTapOpensTheCard,
}
