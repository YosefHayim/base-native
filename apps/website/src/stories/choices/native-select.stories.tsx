import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { NativeSelect, NativeSelectOption } from 'touchmade/native-select'

import { NativeSelectExamples } from '@/examples/choices/native-select-examples'

const meta = {
  title: 'Native select',
  component: NativeSelectExamples,
} satisfies Meta<typeof NativeSelectExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const rooms = Array.from({ length: 60 }, function writeRoom(_, index) {
  return `Room ${index + 1}`
})

function LongListNearTheBottom() {
  return (
    <View style={styles.bottom}>
      <NativeSelect defaultValue="Room 1" label="Meet in">
        {rooms.map(function showRoom(room) {
          return (
            <NativeSelectOption key={room} value={room}>
              {room}
            </NativeSelectOption>
          )
        })}
      </NativeSelect>
    </View>
  )
}

function canBeScrolledByHand(row: Element): boolean {
  const box = row.parentElement

  if (box == null) {
    return false
  }

  const isTallerThanItsBox = box.scrollHeight > box.clientHeight
  const { overflowY } = getComputedStyle(box)

  if (isTallerThanItsBox && ['auto', 'scroll'].includes(overflowY)) {
    return true
  }

  return canBeScrolledByHand(box)
}

async function chooseTheLastRoom({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('combobox', { name: /Room 1/ }))

  const list = await screen.findByRole('listbox', { name: 'Meet in' })

  await waitFor(async function fitsTheWindow() {
    const { top, bottom } = list.getBoundingClientRect()

    await expect(top).toBeGreaterThanOrEqual(0)
    await expect(bottom).toBeLessThanOrEqual(window.innerHeight)
  })

  const lastRoom = screen.getByRole('option', { name: 'Room 60' })

  // Script can also move a list that is only cut off, a finger can't.
  await expect(canBeScrolledByHand(lastRoom)).toBe(true)
  lastRoom.scrollIntoView()

  await waitFor(async function isReached() {
    const { top, bottom } = lastRoom.getBoundingClientRect()

    await expect(top).toBeGreaterThanOrEqual(0)
    await expect(bottom).toBeLessThanOrEqual(window.innerHeight)
  })

  await userEvent.click(lastRoom)
  await expect(
    canvas.getByRole('combobox', { name: 'Meet in, Room 60' }),
  ).toBeInTheDocument()
}

async function chooseWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('combobox', { name: 'Meet in, Room 1' }).focus()
  await userEvent.keyboard('{Enter}')

  await waitFor(async function startsOnTheChosenOne() {
    await expect(screen.getByRole('option', { name: 'Room 1' })).toHaveFocus()
  })

  await userEvent.keyboard('{End}')
  await expect(screen.getByRole('option', { name: 'Room 60' })).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await waitFor(async function isChosenAndClosed() {
    await expect(
      canvas.getByRole('combobox', { name: 'Meet in, Room 60' }),
    ).toHaveFocus()
    await expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
}

export const Default: Story = {}

export const Small: Story = {
  args: {
    size: 'sm',
  },
}

export const Invalid: Story = {
  args: {
    invalid: true,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}

export const ALongListCanBeScrolled: Story = {
  render: LongListNearTheBottom,
  play: chooseTheLastRoom,
}

export const ALongListTakesTheKeyboard: Story = {
  render: LongListNearTheBottom,
  play: chooseWithTheKeyboard,
}

const styles = StyleSheet.create({
  bottom: {
    justifyContent: 'flex-end',
    height: 500,
  },
})
