import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, screen } from 'storybook/test'
import { Button } from 'touchmade/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from 'touchmade/combobox'
import { type Direction, DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/combobox.json'
import { ComboboxExamples } from '@/examples/choices/combobox-examples'
import { ComboboxShowcase } from '@/examples/choices/combobox-showcase'

const meta = {
  title: 'Combobox',
  component: ComboboxExamples,
} satisfies Meta<typeof ComboboxExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function namesThePlaceholder(accessibleName: string) {
  return accessibleName.includes(copy.placeholder)
}

function namesTheApple(accessibleName: string) {
  return accessibleName.includes(copy.apple)
}

async function filterThenPickApple({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: namesThePlaceholder })

  await userEvent.click(trigger)

  const filter = canvas.getByPlaceholderText(copy.filterHint)
  const missedWord = 'zzz'

  await userEvent.type(filter, missedWord)

  await expect(canvas.getByText(copy.empty)).toBeVisible()

  await userEvent.clear(filter)

  const apple = canvas.getByRole('option', { name: namesTheApple })

  await userEvent.click(apple)

  const placeholder = canvas.queryByRole('button', {
    name: namesThePlaceholder,
  })

  await expect(placeholder).toBeNull()
}

export const Fruit: Story = {
  play: filterThenPickApple,
}

async function showsThePresetLabel({ canvas }: PlayStep) {
  const field = canvas.getByDisplayValue(copy.showcaseReviewer)

  await expect(field).toBeVisible()
}

export const PresetValue: Story = {
  render: ComboboxShowcase,
  play: showsThePresetLabel,
}

const SOLD_OUT = 'pack-12'
const PACK_WORDS = 'Pack of '

function FruitOfTheApp() {
  const [fruit, setFruit] = useState<string | null>(null)

  function takeFruit(nextFruit: string | null) {
    if (nextFruit != SOLD_OUT) {
      setFruit(nextFruit)
    }
  }

  function forgetFruit() {
    setFruit(null)
  }

  return (
    <View style={styles.field}>
      <Combobox entrance="none" value={fruit} onValueChange={takeFruit}>
        <ComboboxInput label="Fruit" />

        <ComboboxContent>
          <ComboboxItem value="apple">{copy.apple}</ComboboxItem>
          <ComboboxItem value="pack-6">
            {PACK_WORDS}
            {6}
          </ComboboxItem>
          <ComboboxItem value={SOLD_OUT}>
            {PACK_WORDS}
            {12}
          </ComboboxItem>
        </ComboboxContent>
      </Combobox>

      <Button label="Forget" onPress={forgetFruit} />
    </View>
  )
}

async function followsTheChoiceOfTheApp({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText('Fruit')
  const arrow = canvas.getByRole('button', { name: 'Show choices' })
  const forget = canvas.getByRole('button', { name: 'Forget' })

  async function choose(name: string) {
    await userEvent.click(arrow)
    await userEvent.click(await screen.findByRole('option', { name }))
  }

  await choose(copy.apple)
  await expect(field).toHaveValue(copy.apple)

  await userEvent.click(forget)
  await expect(field).toHaveValue('')

  await choose('Pack of 6')
  await expect(field).toHaveValue('Pack of 6')

  // The app refuses this one, so the field stays with what the app has.
  await choose('Pack of 12')
  await expect(field).toHaveValue('Pack of 6')

  await userEvent.clear(field)
  await userEvent.type(field, 'App')
  await expect(field).toHaveValue('App')

  await userEvent.click(forget)
  await expect(field).toHaveValue('')
}

export const ChoiceOfTheApp: Story = {
  render: FruitOfTheApp,
  play: followsTheChoiceOfTheApp,
}

function ComboboxReading({ direction }: { direction: Direction }) {
  return (
    <DirectionProvider direction={direction} entrance="none">
      <View style={styles.field} testID={direction}>
        <Combobox entrance="none">
          <ComboboxInput placeholder={copy.filterHint} />

          <ComboboxContent>
            <ComboboxItem value="apple">{copy.apple}</ComboboxItem>
          </ComboboxContent>
        </Combobox>
      </View>
    </DirectionProvider>
  )
}

// The room between the arrow and the end of the field the words run towards.
function readArrowRoom({ canvas }: PlayStep, direction: Direction) {
  const room = canvas.getByTestId(direction)
  const input = room.querySelector('input')
  const arrow = room.querySelector('[role="button"], button')
  const field = input?.parentElement

  if (arrow == null || field == null) {
    throw new Error('The combobox has no arrow', { cause: direction })
  }

  const fieldBox = field.getBoundingClientRect()
  const arrowBox = arrow.getBoundingClientRect()

  if (direction == 'rtl') {
    return Math.round(arrowBox.left - fieldBox.left)
  }

  return Math.round(fieldBox.right - arrowBox.right)
}

async function keepsTheSameRoomBesideTheArrow(step: PlayStep) {
  await expect(readArrowRoom(step, 'rtl')).toBe(readArrowRoom(step, 'ltr'))
}

export const BothDirections: Story = {
  render: function showBothDirections() {
    return (
      <View>
        <ComboboxReading direction="ltr" />
        <ComboboxReading direction="rtl" />
      </View>
    )
  },
  play: keepsTheSameRoomBesideTheArrow,
}

const styles = StyleSheet.create({
  field: { width: 280 },
})
