import type { Meta, StoryObj } from '@storybook/react-native'
import { type Memory, MemoryShelf } from 'base-native/memory-shelf'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/memory-shelf.json'
import { MemoryShelfShowcase } from '@/pages/memory-shelf-showcase'

const meta = {
  title: 'Memory shelf',
  component: MemoryShelfShowcase,
} satisfies Meta<typeof MemoryShelfShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const DIET_NOTE = 'Vegetarian. You said it on 3 March'

async function correctDiet({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: DIET_NOTE }))

  const field = canvas.getByRole('textbox')

  await userEvent.clear(field)
  await userEvent.type(field, 'Vegan')
  await userEvent.click(canvas.getByRole('button', { name: 'Save' }))

  await expect(canvas.getByText('Vegan · Allergic to peanuts')).toBeVisible()
}

async function throwAwayAndUndo({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: DIET_NOTE }))
  await userEvent.click(canvas.getByRole('button', { name: 'Throw away' }))

  await expect(canvas.queryByRole('button', { name: DIET_NOTE })).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))

  await expect(canvas.getByRole('button', { name: DIET_NOTE })).toBeVisible()
}

async function pauseEverything({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pause all' }))

  await expect(canvas.queryByRole('button', { name: DIET_NOTE })).toBeNull()
  await expect(canvas.getByText(copy.showcaseAnswerEmpty)).toBeVisible()
}

const tea: Memory = {
  id: 'tea',
  text: 'Tea',
  theme: 'Kitchen',
  source: 'You said it',
}
const milk: Memory = {
  id: 'milk',
  text: 'Oat milk',
  theme: 'Kitchen',
  source: 'From your list',
}

function ChangingApp() {
  const [memories, setMemories] = useState([tea, milk])

  function addNote() {
    setMemories([{ ...milk, id: 'jam', text: 'Fig jam' }, ...memories])
  }

  function rewordTea() {
    setMemories([{ ...tea, text: 'Green tea' }, milk])
  }

  function removeTea() {
    setMemories([milk])
  }

  return (
    <View>
      <Pressable accessibilityRole="button" onPress={addNote}>
        <Text>App adds</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={rewordTea}>
        <Text>App rewords</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={removeTea}>
        <Text>App removes</Text>
      </Pressable>
      <MemoryShelf onValueChange={setMemories} value={memories} />
    </View>
  )
}

function showChangingApp() {
  return <ChangingApp />
}

async function typeWhileAppChanges({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Tea. You said it' }),
  )
  await userEvent.clear(canvas.getByRole('textbox'))
  await userEvent.type(canvas.getByRole('textbox'), 'Mint tea')

  await userEvent.click(canvas.getByRole('button', { name: 'App adds' }))
  await expect(canvas.getByRole('textbox')).toHaveValue('Mint tea')

  await userEvent.click(canvas.getByRole('button', { name: 'App rewords' }))
  await expect(canvas.getByRole('textbox')).toHaveValue('Mint tea')
  await expect(canvas.getByText('Changed to: Green tea')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'App removes' }))
  await expect(canvas.queryByRole('textbox')).toBeNull()
  await expect(canvas.getByText('Not saved: Mint tea')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Oat milk. From your list' }),
  ).toBeVisible()
}

async function closeWithoutSaving({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: DIET_NOTE }))
  await userEvent.type(canvas.getByRole('textbox'), ' food')
  await userEvent.keyboard('{Escape}')

  await expect(canvas.queryByRole('textbox')).toBeNull()

  await userEvent.click(
    canvas.getByRole('button', { name: `Not saved. ${DIET_NOTE}` }),
  )
  await expect(canvas.getByRole('textbox')).toHaveValue('Vegetarian food')
}

export const AppChangesWhileTyping: Story = {
  render: showChangingApp,
  play: typeWhileAppChanges,
}

export const ClosedWithoutSaving: Story = {
  play: closeWithoutSaving,
}

export const Corrected: Story = {
  play: correctDiet,
}

export const ThrownAway: Story = {
  play: throwAwayAndUndo,
}

export const AllPaused: Story = {
  play: pauseEverything,
}
