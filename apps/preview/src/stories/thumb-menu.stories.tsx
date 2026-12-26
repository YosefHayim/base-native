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
    setPresses(presses + 1)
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
