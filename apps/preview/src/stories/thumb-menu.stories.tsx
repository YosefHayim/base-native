import type { Meta, StoryObj } from '@storybook/react-native'
import { ThumbMenu } from 'base-native/thumb-menu'
import { useEffect, useState } from 'react'
import { Pressable, Text } from 'react-native'
import { expect, fireEvent, screen, waitFor } from 'storybook/test'

import copy from '@/copy/thumb-menu.json'
import { ThumbMenuShowcase } from '@/pages/thumb-menu-showcase'

const meta = {
  title: 'Thumb menu',
  component: ThumbMenuShowcase,
} satisfies Meta<typeof ThumbMenuShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function deleteByKeyboard({ canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: `Actions, ${copy.tram}` })

  button.focus()
  await userEvent.keyboard('{Enter}')

  const remove = await screen.findByRole('menuitem', { name: copy.delete })

  await userEvent.click(remove)

  await expect(canvas.getByText(`${copy.deleted} ${copy.tram}`)).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: `Actions, ${copy.tram}` }),
  ).toBeNull()
}

async function keepByRightClick({ canvas }: PlayStep) {
  const picture = canvas.getByLabelText(copy.river, { exact: true })

  fireEvent.contextMenu(picture, { clientX: 150, clientY: 250 })

  const keep = await screen.findByRole('menuitem', { name: copy.keep })

  fireEvent.click(keep)

  await expect(canvas.getByText(`${copy.kept} ${copy.river}`)).toBeVisible()
  await waitFor(function menuIsGone() {
    return expect(screen.queryByRole('menuitem')).toBeNull()
  })
}

const FIRST_ACTIONS = [
  { id: 'reply', label: copy.reply },
  { id: 'copy', label: copy.copy },
  { id: 'forward', label: copy.forward },
]

const SWAP_EVENT = 'swap-actions'

function PressableMessage() {
  const [actions, setActions] = useState(FIRST_ACTIONS)
  const [presses, setPresses] = useState(0)

  useEffect(function swapWhenAsked() {
    function swap() {
      setActions(FIRST_ACTIONS.slice(1))
    }

    window.addEventListener(SWAP_EVENT, swap)

    return function stopListening() {
      window.removeEventListener(SWAP_EVENT, swap)
    }
  }, [])

  function countPress() {
    setPresses(function addPress(earlier) {
      return earlier + 1
    })
  }

  return (
    <ThumbMenu actions={actions} label={copy.message} onAction={countPress}>
      <Pressable accessibilityRole="button" onPress={countPress}>
        <Text>{`${copy.picked} ${presses}`}</Text>
      </Pressable>
    </ThumbMenu>
  )
}

function showPressable() {
  return <PressableMessage />
}

async function tapThenHold({ canvas, userEvent }: PlayStep) {
  const card = canvas.getByText(`${copy.picked} 0`)

  await userEvent.click(card)
  await expect(canvas.getByText(`${copy.picked} 1`)).toBeVisible()

  await userEvent.pointer({ keys: '[MouseLeft>]', target: card })
  await screen.findByRole('menuitem', { name: copy.reply })
  await userEvent.pointer({ keys: '[/MouseLeft]', target: card })

  await waitFor(function menuIsGone() {
    return expect(screen.queryByRole('menuitem')).toBeNull()
  })
  await expect(canvas.getByText(`${copy.picked} 1`)).toBeVisible()
}

async function changeWhileOpen({ canvas }: PlayStep) {
  const card = canvas.getByText(`${copy.picked} 0`)

  fireEvent.contextMenu(card, { clientX: 150, clientY: 250 })
  await screen.findByRole('menuitem', { name: copy.reply })
  window.dispatchEvent(new Event(SWAP_EVENT))

  await waitFor(function menuIsGone() {
    return expect(screen.queryByRole('menuitem')).toBeNull()
  })
  await expect(canvas.getByText(`${copy.picked} 0`)).toBeVisible()
}

function waitMilliseconds(milliseconds: number) {
  return new Promise(function afterWaiting(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

const HOLD_MILLISECONDS = 350

async function dragOutOfTheCard({ canvas, userEvent }: PlayStep) {
  const card = canvas.getByText(`${copy.picked} 0`)

  await userEvent.pointer({ keys: '[MouseLeft>]', target: card })
  await userEvent.pointer({ target: document.body })
  await userEvent.pointer({ keys: '[/MouseLeft]', target: document.body })
  await waitMilliseconds(HOLD_MILLISECONDS + 100)

  await expect(screen.queryByRole('menuitem')).toBeNull()
}

// The menu measures its place just before it opens. This lets go in between.
async function letGoWhileOpening({ canvas }: PlayStep) {
  const card = canvas.getByText(`${copy.picked} 0`)

  fireEvent.mouseDown(card, { button: 0 })
  await waitMilliseconds(HOLD_MILLISECONDS)
  fireEvent.pointerUp(card)
  await waitMilliseconds(100)

  await expect(screen.queryByRole('menuitem')).toBeNull()
}

async function slideAndLetGo({ canvas }: PlayStep, wantsToPick: boolean) {
  const card = canvas.getByText(`${copy.picked} 0`)
  const start = { clientX: 300, clientY: 300, button: 0, bubbles: true }

  fireEvent.mouseDown(card, start)

  const reply = await screen.findByRole('menuitem', { name: copy.reply })

  // Past the end of the spring that brings the actions out.
  await waitMilliseconds(600)

  const place = reply.getBoundingClientRect()
  const onReply = {
    clientX: place.left + place.width / 2,
    clientY: place.top + place.height / 2,
  }

  fireEvent.pointerMove(card, onReply)
  await expect(await screen.findByText(copy.reply)).toBeVisible()

  if (wantsToPick) {
    fireEvent.pointerUp(card, onReply)
    return
  }

  fireEvent.pointerMove(card, start)
  fireEvent.pointerUp(card, start)
}

async function slideToReply(step: PlayStep) {
  await slideAndLetGo(step, true)

  await expect(await step.canvas.findByText(`${copy.picked} 1`)).toBeVisible()
  await expect(screen.queryByRole('menuitem')).toBeNull()
}

async function slideBack(step: PlayStep) {
  await slideAndLetGo(step, false)

  await waitFor(function menuIsGone() {
    return expect(screen.queryByRole('menuitem')).toBeNull()
  })
  await expect(step.canvas.getByText(`${copy.picked} 0`)).toBeVisible()
}

function showTurnedOff() {
  return (
    <ThumbMenu
      actions={FIRST_ACTIONS}
      disabled
      label={copy.message}
      onAction={function runNothing() {}}
    >
      <Text>{copy.off}</Text>
    </ThumbMenu>
  )
}

async function holdWhatIsOff({ canvas }: PlayStep) {
  const card = canvas.getByText(copy.off)

  fireEvent.mouseDown(card, { button: 0 })
  await waitMilliseconds(HOLD_MILLISECONDS + 100)
  fireEvent.contextMenu(card, { clientX: 150, clientY: 250 })
  await waitMilliseconds(100)

  await expect(screen.queryByRole('menuitem')).toBeNull()
}

export const SlidingToAnActionRunsIt: Story = {
  render: showPressable,
  play: slideToReply,
}

export const SlidingBackRunsNothing: Story = {
  render: showPressable,
  play: slideBack,
}

export const TurnedOffOpensNothing: Story = {
  render: showTurnedOff,
  play: holdWhatIsOff,
}

// A busy phone hands over two waiting presses before it draws the first one.
async function pickTwiceInOneMoment({ canvas }: PlayStep) {
  const card = canvas.getByText(`${copy.picked} 0`)

  fireEvent.contextMenu(card, { clientX: 150, clientY: 250 })

  const reply = await screen.findByRole('menuitem', { name: copy.reply })

  reply.click()
  reply.click()

  await expect(await canvas.findByText(`${copy.picked} 1`)).toBeVisible()
}

export const AnActionRunsOnce: Story = {
  render: showPressable,
  play: pickTwiceInOneMoment,
}

export const DraggingAwayOpensNothing: Story = {
  render: showPressable,
  play: dragOutOfTheCard,
}

export const LettingGoWhileItOpensClosesIt: Story = {
  render: showPressable,
  play: letGoWhileOpening,
}

export const TapPressesHoldDoesNot: Story = {
  render: showPressable,
  play: tapThenHold,
}

export const ClosesWhenActionsChange: Story = {
  render: showPressable,
  play: changeWhileOpen,
}

export const DeletedByKeyboard: Story = {
  play: deleteByKeyboard,
}

export const KeptByRightClick: Story = {
  play: keepByRightClick,
}
