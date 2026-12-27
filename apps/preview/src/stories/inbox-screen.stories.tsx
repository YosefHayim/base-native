import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { InboxScreen } from 'touchmade/inbox-screen'

import { exampleConversations, InboxExample } from '@/docs/inbox-example'

const meta = {
  title: 'Inbox screen',
  component: InboxScreen,
  args: {
    conversations: exampleConversations,
    onOpen: fn(),
    onReadChange: fn(),
    onPinnedChange: fn(),
    onArchive: fn(),
    onRetry: fn(),
  },
  decorators: [
    function inARoom(ShowStory) {
      return (
        <View style={looks.room} testID="room">
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof InboxScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface Pull {
  row: HTMLElement
  distance: number
}

async function pullRow({ userEvent }: PlayStep, { row, distance }: Pull) {
  const place = row.getBoundingClientRect()
  const middleX = place.left + place.width / 2
  const middleY = place.top + place.height / 2

  function readSpot(movedX: number) {
    const across = middleX + movedX

    return { clientX: across, pageX: across, clientY: middleY, pageY: middleY }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: row, coords: readSpot(0) },
    { target: row, coords: readSpot(Math.sign(distance) * 12) },
    { target: row, coords: readSpot(distance) },
    { keys: '[/MouseLeft]', target: row, coords: readSpot(distance) },
  ])
}

async function openWhoWaitedLongest({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Daniel Roth has waited longest' }),
  )
  await expect(args.onOpen).toHaveBeenCalledExactlyOnceWith('daniel')
}

async function pullToRead(step: PlayStep) {
  const row = step.canvas.getByRole('button', {
    name: 'Omer Katz, 1 unread message, Ten bowls, all the same blue, 08:47',
  })

  await pullRow(step, { row, distance: 130 })
  await expect(step.args.onReadChange).toHaveBeenCalledExactlyOnceWith(
    'omer',
    true,
  )
  await expect(step.args.onOpen).not.toHaveBeenCalled()
}

const OMER = 'Omer Katz, 1 unread message, Ten bowls, all the same blue, 08:47'

// A row is told its width when the browser draws the page. No hand is faster,
// but a test is, and then no way would be the whole way.
async function waitUntilDrawn() {
  await waitForFrame()
  await waitForFrame()
}

async function waitForFrame() {
  await new Promise(function wait(resolve) {
    requestAnimationFrame(resolve)
  })
}

// The whole way, as when somebody throws the row out.
async function pullOut(step: PlayStep) {
  await waitUntilDrawn()

  const row = step.canvas.getByRole('button', { name: OMER })
  const { left } = row.getBoundingClientRect()

  await pullRow(step, { row, distance: -300 })

  return { row, left }
}

async function pinAndStay(step: PlayStep) {
  const { row, left } = await pullOut(step)

  await waitFor(function wasPinned() {
    return expect(step.args.onPinnedChange).toHaveBeenCalledExactlyOnceWith(
      'omer',
      true,
    )
  })
  await waitFor(function standsInPlace() {
    return expect(row.getBoundingClientRect().left).toBe(left)
  })
}

async function comeBackUnarchived(step: PlayStep) {
  const { row, left } = await pullOut(step)

  await waitFor(function wasAsked() {
    return expect(step.args.onArchive).toHaveBeenCalledExactlyOnceWith('omer')
  })
  // The row waits 400 milliseconds before it comes back.
  await waitFor(
    function standsInPlace() {
      return expect(row.getBoundingClientRect().left).toBe(left)
    },
    { timeout: 3000 },
  )
  // Nothing was archived, so nothing says so.
  await expect(step.canvas.queryByText('Omer Katz is archived')).toBeNull()
}

const drawnNames: string[] = []

const countingWords = {
  more: function countRow(name: string) {
    drawnNames.push(name)

    return `More for ${name}`
  },
}

async function typeWithoutDrawing({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('searchbox'), 'o')
  drawnNames.length = 0
  await userEvent.type(canvas.getByRole('searchbox'), 'mer')
  await expect(canvas.getByRole('button', { name: OMER })).toBeVisible()
  await expect(drawnNames).toEqual([])
}

async function archiveAndUndo({ canvas, userEvent }: PlayStep) {
  const moreForLena = { name: 'More for Lena Brandt' }

  canvas.getByRole('button', moreForLena).focus()
  await userEvent.keyboard('{Enter}')
  await userEvent.click(await canvas.findByRole('button', { name: 'Archive' }))
  await waitFor(function isArchived() {
    return expect(canvas.queryByRole('button', moreForLena)).toBeNull()
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
  await expect(
    await canvas.findByRole('button', moreForLena),
  ).toBeInTheDocument()
}

function isUnreadFilter(name: string) {
  return name.startsWith('Unread')
}

// The way back stands over the button, and never covers it or the words.
async function catchUpAndStillUndo({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: isUnreadFilter }))

  for (const name of [
    'Studio friends',
    'Noa Levi',
    'Omer Katz',
    'Daniel Roth',
  ]) {
    canvas.getByRole('button', { name: `More for ${name}` }).focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Archive' }),
    )
    await waitFor(function isArchived() {
      return expect(
        canvas.queryByRole('button', { name: `More for ${name}` }),
      ).toBeNull()
    })
  }

  const line = await canvas.findByText('Nobody is waiting for an answer.')
  const undo = canvas.getByRole('button', { name: 'Undo' })
  const showEverything = canvas.getByRole('button', { name: 'Show everything' })
  const undoPlace = undo.getBoundingClientRect()

  expect(undoPlace.top).toBeGreaterThan(line.getBoundingClientRect().bottom)
  expect(undoPlace.bottom).toBeLessThan(
    showEverything.getBoundingClientRect().top,
  )

  await userEvent.click(undo)
  await expect(
    await canvas.findByRole('button', { name: 'More for Daniel Roth' }),
  ).toBeInTheDocument()
}

async function archiveNoa({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'More for Noa Levi' }).focus()
  await userEvent.keyboard('{Enter}')
  await userEvent.click(await canvas.findByRole('button', { name: 'Archive' }))

  return canvas.findByRole('button', { name: 'Undo' })
}

// Large letters make the button higher, as these many words do.
async function stayOverAHighButton(step: PlayStep) {
  const undo = await archiveNoa(step)
  // The pen at the top has the same name.
  const [, button = undo] = step.canvas.getAllByRole('button', {
    name: MANY_WORDS,
  })
  const buttonPlace = button.getBoundingClientRect()

  expect(buttonPlace.height).toBeGreaterThan(100)
  expect(undo.getBoundingClientRect().bottom).toBeLessThan(buttonPlace.top)
}

// Without a button, nothing keeps Undo away from the edge.
async function standAtTheBottom(step: PlayStep) {
  const undo = await archiveNoa(step)
  const line = await step.canvas.findByText(
    'Write to someone and it starts here.',
  )
  const room = step.canvas.getByTestId('room').getBoundingClientRect()
  const undoPlace = undo.getBoundingClientRect()

  expect(room.bottom - undoPlace.bottom).toBeLessThan(24)
  expect(undoPlace.top).toBeGreaterThan(line.getBoundingClientRect().bottom)
}

function InboxWithNoa(ownProps: Partial<ComponentProps<typeof InboxScreen>>) {
  const [conversations, setConversations] = useState(
    exampleConversations.filter(function isNoa({ id }) {
      return id == 'noa'
    }),
  )

  return (
    <InboxScreen
      conversations={conversations}
      onArchive={function archive() {
        setConversations([])
      }}
      onOpen={fn()}
      onUndoArchive={fn()}
      {...ownProps}
    />
  )
}

const MANY_WORDS = 'Write to somebody you know, or to somebody new. '
  .repeat(5)
  .trim()

async function searchNothing({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('searchbox'), 'parking')
  await expect(canvas.getByText('Nothing about “parking”')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
  await expect(
    canvas.getByRole('button', { name: 'More for Noa Levi' }),
  ).toBeInTheDocument()
}

async function tryAgain({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(args.onRetry).toHaveBeenCalledOnce()
}

export const WhoWaited: Story = {
  play: openWhoWaitedLongest,
}

export const PullingToRead: Story = {
  play: pullToRead,
}

export const PullingToPin: Story = {
  render: function showWithoutArchive(args) {
    return <InboxScreen {...args} onArchive={undefined} />
  },
  play: pinAndStay,
}

export const ArchiveFails: Story = {
  args: { onUndoArchive: fn() },
  play: comeBackUnarchived,
}

export const Searching: Story = {
  args: { words: countingWords },
  play: typeWithoutDrawing,
}

export const Archiving: Story = {
  render: function showExample() {
    return <InboxExample />
  },
  play: archiveAndUndo,
}

export const AllCaughtUp: Story = {
  render: function showExample() {
    return <InboxExample />
  },
  play: catchUpAndStillUndo,
}

export const UndoOverAHighButton: Story = {
  render: function showHighButton() {
    return <InboxWithNoa words={{ compose: MANY_WORDS }} onCompose={fn()} />
  },
  play: stayOverAHighButton,
}

export const UndoWithoutAButton: Story = {
  render: function showNoButton() {
    return <InboxWithNoa />
  },
  play: standAtTheBottom,
}

export const NothingFound: Story = {
  play: searchNothing,
}

export const Failed: Story = {
  args: { status: 'failed', conversations: [] },
  play: tryAgain,
}

export const Empty: Story = {
  args: { conversations: [] },
}

export const RightToLeft: Story = {
  render: function showRightToLeft(args) {
    return (
      <DirectionProvider direction="rtl">
        <InboxScreen {...args} />
      </DirectionProvider>
    )
  },
}

const looks = StyleSheet.create({
  room: {
    width: 360,
    height: 720,
  },
})
