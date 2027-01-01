import type { Meta, StoryObj } from '@storybook/react-native'
import { useEffect, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { VoiceNote } from 'touchmade/voice-note'

import copy from '@/copy/voice-note.json'
import { VoiceNoteShowcase } from '@/examples/chat/voice-note-showcase'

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
const heardSeek = fn()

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

// The app's recorder delivers two more levels and then starts over. Each one
// comes after the one before was drawn, also on a slow computer.
function RestartedRecorder() {
  const [isStarted, setIsStarted] = useState(false)
  const [levels, setLevels] = useState([0.5])

  useEffect(
    function deliverTheNextLevel() {
      const isStartedOver = levels.length == 0

      if (isStarted == false || isStartedOver) {
        return
      }

      const timer = setTimeout(function deliver() {
        if (levels.length == 3) {
          setLevels([])
          return
        }

        setLevels([...levels, 0.6])
      }, 30)

      return function stopDelivering() {
        clearTimeout(timer)
      }
    },
    [isStarted, levels],
  )

  function startDelivering() {
    setIsStarted(true)
  }

  return (
    <VoiceNote
      levels={levels}
      onCancel={heardCancel}
      onSend={heardSend}
      onStart={startDelivering}
      onStop={heardStop}
      seconds={1}
    />
  )
}

function showRestartedRecorder() {
  return <RestartedRecorder />
}

const keptPart = { start: 2, end: 8 }

function showTrimmedNote() {
  return (
    <VoiceNote
      defaultState="review"
      levels={[0.5]}
      onSeek={heardSeek}
      onSend={heardSend}
      position={8}
      seconds={10}
      trim={keptPart}
    />
  )
}

async function seekInTheKeptPart({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('slider', { name: 'Place in the note' }).focus()

  await userEvent.keyboard('{ArrowRight}')
  await expect(heardSeek).toHaveBeenLastCalledWith(8)

  await userEvent.keyboard('{Home}')
  await expect(heardSeek).toHaveBeenLastCalledWith(2)
}

async function sendTheKeptPart({ canvas, userEvent }: PlayStep) {
  await userEvent.dblClick(canvas.getByRole('button', { name: 'Send' }))

  await expect(heardSend).toHaveBeenCalledTimes(1)
  await expect(heardSend).toHaveBeenCalledWith(keptPart)
}

async function deleteByKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Delete' }).focus()
  await userEvent.keyboard('{Enter}')

  await expect(
    canvas.getByRole('button', { name: 'Record a voice note' }),
  ).toHaveFocus()
  await expect(heardSend).not.toHaveBeenCalled()
}

async function cancelByKeyboard({ canvas, userEvent }: PlayStep) {
  const record = canvas.getByRole('button', { name: 'Record a voice note' })

  record.focus()
  await userEvent.keyboard(' ')
  canvas.getByRole('button', { name: 'Cancel recording' }).focus()
  await userEvent.keyboard('{Enter}')

  await expect(record).toHaveFocus()
  await expect(heardCancel).toHaveBeenCalledTimes(1)
}

function showRightToLeftNote() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      {showTrimmedNote()}
    </DirectionProvider>
  )
}

async function seekRightToLeft({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('slider', { name: 'Place in the note' }).focus()

  await userEvent.keyboard('{ArrowRight}')
  await expect(heardSeek).toHaveBeenLastCalledWith(7)
}

function forgetCalls() {
  heardCancel.mockClear()
  heardStop.mockClear()
  heardSend.mockClear()
  heardSeek.mockClear()
}

const heardDelete = fn()

function RunningRecorder() {
  const [seconds, setSeconds] = useState(2)

  return (
    <View>
      <VoiceNote
        defaultState="recording"
        levels={[0.3, 0.5]}
        maxSeconds={3}
        onCancel={heardCancel}
        onDelete={heardDelete}
        onStop={heardStop}
        seconds={seconds}
      />
      <Pressable
        role="button"
        onPress={function wait() {
          setSeconds(3)
        }}
      >
        <Text>Three seconds later</Text>
      </Pressable>
    </View>
  )
}

function showRunningRecorder() {
  return <RunningRecorder />
}

async function reachTheEnd({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: 'Stop recording' }),
  ).toBeVisible()
  await userEvent.click(
    canvas.getByRole('button', { name: 'Three seconds later' }),
  )

  await expect(canvas.getByRole('button', { name: 'Send' })).toBeVisible()
  await expect(heardStop).toHaveBeenCalledTimes(1)
  await expect(heardCancel).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByRole('button', { name: 'Delete' }))
  await expect(heardDelete).toHaveBeenCalledTimes(1)
}

export const TheLongestNoteEndsByItselfAndIsKept: Story = {
  beforeEach() {
    forgetCalls()
    heardDelete.mockClear()
  },
  render: showRunningRecorder,
  play: reachTheEnd,
}

export const SeekingStaysInTheKeptPart: Story = {
  beforeEach: forgetCalls,
  render: showTrimmedNote,
  play: seekInTheKeptPart,
}

export const SendingOnceWithTheKeptPart: Story = {
  beforeEach: forgetCalls,
  render: showTrimmedNote,
  play: sendTheKeptPart,
}

export const DeletingKeepsTheKeyboardOnTheRecorder: Story = {
  beforeEach: forgetCalls,
  render: showTrimmedNote,
  play: deleteByKeyboard,
}

export const CancellingKeepsTheKeyboardOnTheRecorder: Story = {
  beforeEach: forgetCalls,
  render: showRecorder,
  play: cancelByKeyboard,
}

export const SeekingRightToLeft: Story = {
  beforeEach: forgetCalls,
  render: showRightToLeftNote,
  play: seekRightToLeft,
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
