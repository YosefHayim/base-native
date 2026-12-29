import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { type Memory, MemoryShelf } from 'touchmade/memory-shelf'

import copy from '@/copy/memory-shelf.json'
import { MemoryShelfShowcase } from '@/examples/ai/memory-shelf-showcase'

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
  topic: 'Kitchen',
  source: 'You said it',
}
const milk: Memory = {
  id: 'milk',
  text: 'Oat milk',
  topic: 'Kitchen',
  source: 'From your list',
}

function ChangingApp() {
  const [memories, setMemories] = useState([tea, milk])
  const [shelfWidth, setShelfWidth] = useState(300)
  const shelfSize = { width: shelfWidth }

  function addNote() {
    setMemories([{ ...milk, id: 'jam', text: 'Fig jam' }, ...memories])
  }

  function rewordTea() {
    setMemories([{ ...tea, text: 'Green tea' }, milk])
  }

  function removeTea() {
    setMemories([milk])
  }

  function restoreTea() {
    setMemories([tea, milk])
  }

  function makeNarrow() {
    setShelfWidth(200)
  }

  return (
    <View>
      <Pressable accessibilityRole="button" onPress={restoreTea}>
        <Text>App restores</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={makeNarrow}>
        <Text>Turn the phone</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={addNote}>
        <Text>App adds</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={rewordTea}>
        <Text>App rewords</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={removeTea}>
        <Text>App removes</Text>
      </Pressable>
      <MemoryShelf
        onValueChange={setMemories}
        style={shelfSize}
        value={memories}
      />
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

function showChatWithShelf() {
  return (
    <View>
      <TextInput accessibilityLabel="Message" />
      <ChangingApp />
    </View>
  )
}

const TEA_NOTE = 'Tea. You said it'
const MILK_NOTE = 'Oat milk. From your list'

// A plain click moves no focus, as when the app changes by itself.
function changeByItself({ canvas }: PlayStep, name: string) {
  canvas.getByRole('button', { name }).click()
}

async function keepTypingThroughChanges(step: PlayStep) {
  const { canvas, userEvent } = step

  await userEvent.click(canvas.getByRole('button', { name: MILK_NOTE }))
  await userEvent.click(canvas.getByRole('textbox'))
  await userEvent.keyboard(' and')

  changeByItself(step, 'App adds')
  await expect(
    await canvas.findByRole('button', { name: /Fig jam/ }),
  ).toBeVisible()
  await userEvent.keyboard(' figs')

  const wideNote = canvas.getByRole('button', { name: /Fig jam/ }).offsetWidth

  changeByItself(step, 'Turn the phone')
  await waitFor(function oneNoteStandsInARow() {
    const { offsetWidth } = canvas.getByRole('button', { name: /Fig jam/ })

    expect(offsetWidth).toBeGreaterThan(wideNote)
  })
  await userEvent.keyboard(' too')

  changeByItself(step, 'Pause all')
  await expect(
    await canvas.findByRole('button', { name: 'Use again' }),
  ).toBeVisible()
  await userEvent.keyboard('!')

  await expect(canvas.getByRole('textbox')).toHaveValue(
    'Oat milk and figs too!',
  )
}

async function leaveFocusAlone(step: PlayStep) {
  const { canvas, userEvent } = step
  const note = canvas.getByRole('button', { name: MILK_NOTE })
  const message = canvas.getByRole('textbox', { name: 'Message' })

  await userEvent.click(note)
  await userEvent.keyboard('{Escape}')
  await expect(note).toHaveFocus()

  await userEvent.click(message)
  changeByItself(step, 'App adds')
  await expect(
    await canvas.findByRole('button', { name: /Fig jam/ }),
  ).toBeVisible()

  await expect(message).toHaveFocus()
}

async function typeTheFirstWordsAgain({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: TEA_NOTE }))

  const field = canvas.getByRole('textbox')

  await userEvent.type(field, 's')
  await userEvent.click(canvas.getByRole('button', { name: 'App rewords' }))
  await userEvent.type(field, '{Backspace}')

  await expect(field).toHaveValue('Tea')
}

async function throwTwoAway({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: TEA_NOTE }))
  await userEvent.type(canvas.getByRole('textbox'), ' with mint')
  await userEvent.click(canvas.getByRole('button', { name: 'Throw away' }))
  await expect(canvas.getByRole('button', { name: 'Undo' })).toHaveFocus()

  await userEvent.click(canvas.getByRole('button', { name: MILK_NOTE }))
  await userEvent.click(canvas.getByRole('button', { name: 'Throw away' }))

  await expect(canvas.getByRole('button', { name: 'Undo' })).toHaveFocus()
  await expect(canvas.queryByText(/Not saved/)).toBeNull()
}

async function throwAwayAndGetBack({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: TEA_NOTE }))
  await userEvent.click(canvas.getByRole('button', { name: 'Throw away' }))
  await expect(canvas.getByText('Thrown away: Tea')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'App restores' }))

  await expect(canvas.getByRole('button', { name: TEA_NOTE })).toBeVisible()
  await expect(canvas.queryByText('Thrown away: Tea')).toBeNull()
}

export const TypingGoesOnThroughChanges: Story = {
  render: showChangingApp,
  play: keepTypingThroughChanges,
}

export const ClosedNoteLeavesFocusAlone: Story = {
  render: showChatWithShelf,
  play: leaveFocusAlone,
}

export const FirstWordsTypedAgain: Story = {
  render: showChangingApp,
  play: typeTheFirstWordsAgain,
}

export const TwoThrownAway: Story = {
  render: showChangingApp,
  play: throwTwoAway,
}

export const ThrownNoteComesBack: Story = {
  render: showChangingApp,
  play: throwAwayAndGetBack,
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
