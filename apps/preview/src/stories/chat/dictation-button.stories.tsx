import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DictationButton } from 'touchmade/dictation-button'

import copy from '@/copy/dictation-button.json'
import { DictationButtonShowcase } from '@/examples/chat/dictation-button-showcase'

const meta = {
  title: 'Dictation button',
  component: DictationButtonShowcase,
} satisfies Meta<typeof DictationButtonShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const START = { name: copy.label }
const STOP = { name: copy.stopLabel }
const FIRST_WORDS = 'Room 12. She slept well'

async function waitForWords(canvas: PlayStep['canvas']) {
  await waitFor(
    function wordsArrive() {
      return expect(
        canvas.getByDisplayValue(startsWithFirstWords),
      ).toBeVisible()
    },
    { timeout: 6000 },
  )
}

function startsWithFirstWords(text: string) {
  return text.startsWith(FIRST_WORDS)
}

async function tapAndTalk({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', START))
  await waitForWords(canvas)

  await userEvent.click(canvas.getByRole('button', STOP))
  await expect(canvas.getByRole('button', START)).toBeVisible()
}

async function holdAndTalk({ canvas, userEvent }: PlayStep) {
  const microphone = canvas.getByRole('button', START)

  await userEvent.pointer({ keys: '[MouseLeft>]', target: microphone })
  await waitForWords(canvas)
  await userEvent.pointer({ keys: '[/MouseLeft]', target: microphone })

  await expect(await canvas.findByRole('button', START)).toBeVisible()
}

async function giveUp({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', START).focus()
  await userEvent.keyboard('{Enter}')
  await waitForWords(canvas)
  await userEvent.keyboard('{Escape}')

  await expect(canvas.getByRole('textbox')).toHaveValue(copy.showcaseTyped)
}

async function typeByHand({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox')

  await userEvent.type(field, ' All calm')
  await waitFor(function microphoneMakesRoom() {
    return expect(canvas.queryByRole('button', START)).toBeNull()
  })

  await userEvent.clear(field)
  await expect(await canvas.findByRole('button', START)).toBeVisible()
}

// The app that listens needs a moment to end, and sends its last words then.
function SlowToStop() {
  const [text, setText] = useState('')
  const [heardWords, setHeardWords] = useState('two mugs')

  return (
    <View>
      <TextInput
        accessibilityLabel="Order"
        value={text}
        onChangeText={setText}
      />
      <DictationButton
        heardWords={heardWords}
        level={0.5}
        listening={true}
        text={text}
        onChangeText={setText}
      />
      <Pressable
        role="button"
        onPress={function hearLate() {
          setHeardWords('two mugs please')
        }}
      >
        <Text>Late words</Text>
      </Pressable>
    </View>
  )
}

async function typeWhileItEnds({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox')

  await waitFor(function wordsArrive() {
    return expect(field).toHaveValue('Two mugs')
  })
  await userEvent.type(field, ', blue')
  await userEvent.click(canvas.getByRole('button', { name: 'Late words' }))

  await expect(field).toHaveValue('Two mugs, blue')
}

export const TypedWordsAreSafeFromLateOnes: Story = {
  render: SlowToStop,
  play: typeWhileItEnds,
}

export const MakesRoomForTyping: Story = {
  play: typeByHand,
}

export const TapToTalk: Story = {
  play: tapAndTalk,
}

export const HoldToTalk: Story = {
  play: holdAndTalk,
}

export const EscapeGivesTheTextBack: Story = {
  play: giveUp,
}
