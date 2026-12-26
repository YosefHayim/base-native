import type { Meta, StoryObj } from '@storybook/react-native'
import { VoiceNote } from 'base-native/voice-note'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import copy from '@/copy/voice-note.json'
import { VoiceNoteShowcase } from '@/pages/voice-note-showcase'

const meta = {
  title: 'Voice note',
  component: VoiceNoteShowcase,
} satisfies Meta<typeof VoiceNoteShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const heardCancel = fn()
const heardStop = fn()
const heardSend = fn()

async function recordAndSend({ canvas, userEvent }: PlayStep) {
  const record = canvas.getByRole('button', { name: 'Record a voice note' })

  record.focus()
  await userEvent.keyboard(' ')
  await expect(canvas.getByText('Recording')).toBeInTheDocument()

  await userEvent.keyboard(' ')
  await waitFor(async function playHasFocus() {
    await expect(canvas.getAllByRole('button', { name: /Play/ }).at(-1)).toBe(
      document.activeElement,
    )
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))

  await expect(
    canvas.getByRole('group', { name: copy.showcaseYours }),
  ).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Send' })).toBeNull()
}

async function cancelWithEscape({ canvas, userEvent }: PlayStep) {
  const record = canvas.getByRole('button', { name: 'Record a voice note' })

  record.focus()
  await userEvent.keyboard(' ')
  await userEvent.keyboard('{Escape}')

  await expect(canvas.getByText('Recording cancelled')).toBeInTheDocument()
  await expect(canvas.queryByRole('button', { name: 'Send' })).toBeNull()
}

async function tapTooShort({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Record a voice note' }),
  )

  await expect(canvas.getByText('Keep holding to record')).toBeVisible()
}

async function slideAwayAndLetGo({ canvas, userEvent }: PlayStep) {
  const record = canvas.getByRole('button', { name: 'Record a voice note' })
  const place = record.getBoundingClientRect()
  const startX = Math.round(place.left + place.width / 2)
  const startY = Math.round(place.top + place.height / 2)

  await userEvent.pointer({
    keys: '[MouseLeft>]',
    target: record,
    coords: { clientX: startX, clientY: startY, pageX: startX, pageY: startY },
  })
  await userEvent.pointer({
    target: record,
    coords: {
      clientX: startX - 95,
      clientY: startY,
      pageX: startX - 95,
      pageY: startY,
    },
  })
  await expect(canvas.getByText('Slide to cancel')).toBeVisible()

  await userEvent.pointer({
    target: record,
    coords: {
      clientX: startX - 96,
      clientY: startY,
      pageX: startX - 96,
      pageY: startY,
    },
  })
  await expect(canvas.getByText('Release to cancel')).toBeVisible()

  await userEvent.pointer({ keys: '[/MouseLeft]', target: record })

  await expect(heardCancel).toHaveBeenCalledTimes(1)
  await expect(heardStop).not.toHaveBeenCalled()
  await expect(heardSend).not.toHaveBeenCalled()
}

function InterruptedRecorder() {
  const [isDisabled, setIsDisabled] = useState(false)

  function disableSoon() {
    setTimeout(function disableRecorder() {
      setIsDisabled(true)
    }, 50)
  }

  return (
    <View>
      <VoiceNote
        disabled={isDisabled}
        levels={[0.5]}
        onCancel={heardCancel}
        onSend={heardSend}
        onStart={disableSoon}
        onStop={heardStop}
        seconds={1}
      />
    </View>
  )
}

async function disableWhileRecording({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Record a voice note' }).focus()
  await userEvent.keyboard(' ')

  await waitFor(async function recordingIsCancelled() {
    await expect(heardCancel).toHaveBeenCalledTimes(1)
  })
  await expect(heardStop).not.toHaveBeenCalled()
  await expect(heardSend).not.toHaveBeenCalled()
  await expect(canvas.queryByRole('button', { name: 'Send' })).toBeNull()
}

function showRecorder() {
  return (
    <VoiceNote
      levels={[0.5]}
      onCancel={heardCancel}
      onSend={heardSend}
      onStop={heardStop}
      seconds={1}
    />
  )
}

function showInterruptedRecorder() {
  return <InterruptedRecorder />
}

// The app's recorder delivers two levels and then starts over.
function RestartedRecorder() {
  const [levels, setLevels] = useState([0.5])

  function deliverThenReset() {
    setTimeout(function deliverMore() {
      setLevels([0.5, 0.6])
    }, 30)
    setTimeout(function deliverEvenMore() {
      setLevels([0.5, 0.6, 0.7])
    }, 60)
    setTimeout(function startOver() {
      setLevels([])
    }, 90)
  }

  return (
    <VoiceNote
      levels={levels}
      onCancel={heardCancel}
      onSend={heardSend}
      onStart={deliverThenReset}
      onStop={heardStop}
      seconds={1}
    />
  )
}

function showRestartedRecorder() {
  return <RestartedRecorder />
}

function forgetCalls() {
  heardCancel.mockClear()
  heardStop.mockClear()
  heardSend.mockClear()
}

export const RecordingAndSending: Story = {
  play: recordAndSend,
}

export const CancellingWithEscape: Story = {
  play: cancelWithEscape,
}

export const ATapDoesNotRecord: Story = {
  play: tapTooShort,
}

export const LettingGoFarAwayCancels: Story = {
  beforeEach: forgetCalls,
  render: showRecorder,
  play: slideAwayAndLetGo,
}

export const StartedOverWhileRecording: Story = {
  beforeEach: forgetCalls,
  render: showRestartedRecorder,
  play: disableWhileRecording,
}

export const TurnedOffWhileRecording: Story = {
  beforeEach: forgetCalls,
  render: showInterruptedRecorder,
  play: disableWhileRecording,
}
