import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import { MessagesWalk } from '@/walks/messages-walk'

import { findInFront, isGoneFromFront, pressInFront } from './walk-steps'

const meta = {
  title: 'Walk through voice messages',
  component: MessagesWalk,
  args: {
    startsAt: 'conversation',
    insets: { top: 0, bottom: 0 },
    movesLike: 'iphone',
    onAwayChange: fn(),
    onLightSignsChange: fn(),
  },
  decorators: [
    function inAPhone(ShowStory) {
      return (
        <View style={looks.phone}>
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof MessagesWalk>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const askForMicrophone = fn()

// A tone of the test, so no real microphone is ever used.
function hearATone() {
  const speaker = new AudioContext()
  const tone = speaker.createOscillator()
  const room = speaker.createMediaStreamDestination()

  tone.connect(room)
  tone.start()

  return room.stream
}

function connectFakeMicrophone(answer: () => Promise<MediaStream>) {
  return function replaceMicrophone() {
    const devices = navigator.mediaDevices
    const realQuestion = devices.getUserMedia

    askForMicrophone.mockReset()
    askForMicrophone.mockImplementation(answer)
    devices.getUserMedia = askForMicrophone

    return function giveBack() {
      devices.getUserMedia = realQuestion
    }
  }
}

const RECORD = 'Record a voice message'

async function readMicrophone() {
  const stream: MediaStream = await askForMicrophone.mock.results[0]?.value

  return stream.getTracks()[0]?.readyState
}

async function recordAndSend(step: PlayStep) {
  await findInFront(step, 'button', RECORD)
  await expect(askForMicrophone).not.toHaveBeenCalled()

  await pressInFront(step, RECORD)
  await step.canvas.findByText('0:02', undefined, { timeout: 5000 })
  await expect(await readMicrophone()).toBe('live')

  await pressInFront(step, 'Stop recording')
  await waitFor(async function microphoneIsOff() {
    await expect(await readMicrophone()).toBe('ended')
  })

  await pressInFront(step, 'Send')
  await expect(
    await findInFront(step, 'button', /^You, .*: Voice message$/),
  ).toBeVisible()
  // The end of a sound can be cut by a few milliseconds.
  await expect(
    await findInFront(step, 'button', /^Play, 0:0(1|2)$/),
  ).toBeVisible()
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
  await findInFront(step, 'button', /^Noa Levi, .*: Just listened/)
}

export const RecordedListenedAndSent: Story = {
  beforeEach: connectFakeMicrophone(async function hearTone() {
    return hearATone()
  }),
  play: recordAndSend,
}

async function leaveWhileRecording(step: PlayStep) {
  await pressInFront(step, RECORD)
  await findInFront(step, 'button', 'Stop recording')
  await pressInFront(step, 'Back')

  await waitFor(async function microphoneIsOff() {
    await expect(await readMicrophone()).toBe('ended')
  })
}

export const LeavingTurnsTheMicrophoneOff: Story = {
  beforeEach: connectFakeMicrophone(async function hearTone() {
    return hearATone()
  }),
  play: leaveWhileRecording,
}

async function goOnWithoutMicrophone(step: PlayStep) {
  await pressInFront(step, RECORD)
  await expect(await findInFront(step, 'alert')).toHaveTextContent(
    'The microphone is off',
  )

  await pressInFront(step, 'Try again')
  await waitFor(async function askedAgain() {
    await expect(askForMicrophone).toHaveBeenCalledTimes(2)
  })

  await pressInFront(step, 'Write instead')
  await isGoneFromFront(step, 'button', 'Try again')
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
}

export const RefusedMicrophoneHasAWayOn: Story = {
  beforeEach: connectFakeMicrophone(async function refuse() {
    throw new DOMException('Refused', 'NotAllowedError')
  }),
  play: goOnWithoutMicrophone,
}

async function failWhileRecordingStarts(step: PlayStep) {
  await pressInFront(step, RECORD)
  await expect(await findInFront(step, 'alert')).toHaveTextContent(
    "This browser can't record",
  )
  await expect(await readMicrophone()).toBe('ended')
}

export const AnErrorTurnsTheMicrophoneOff: Story = {
  beforeEach() {
    const giveMicrophoneBack = connectFakeMicrophone(async function hear() {
      return hearATone()
    })()
    const RealRecorder = window.MediaRecorder

    window.MediaRecorder = class BrokenRecorder extends RealRecorder {
      override start() {
        throw new DOMException('Broken', 'NotSupportedError')
      }
    }

    return function giveBack() {
      window.MediaRecorder = RealRecorder
      giveMicrophoneBack()
    }
  },
  play: failWhileRecordingStarts,
}

async function goOnWithNoneConnected(step: PlayStep) {
  await pressInFront(step, RECORD)
  await expect(await findInFront(step, 'alert')).toHaveTextContent(
    'No microphone here',
  )
  await pressInFront(step, 'Write instead')
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
}

export const NoMicrophoneHasAWayOn: Story = {
  beforeEach: connectFakeMicrophone(async function findNone() {
    throw new DOMException('None', 'NotFoundError')
  }),
  play: goOnWithNoneConnected,
}

let answerLater = function notAskedYet(_stream: MediaStream) {}

async function leaveBeforeTheAnswer(step: PlayStep) {
  await pressInFront(step, RECORD)
  await waitFor(async function browserAsks() {
    await expect(askForMicrophone).toHaveBeenCalledOnce()
  })
  await pressInFront(step, 'Back')
  await findInFront(step, 'heading', 'Messages')
  answerLater(hearATone())

  await waitFor(async function microphoneIsOff() {
    await expect(await readMicrophone()).toBe('ended')
  })
}

export const ALateYesAfterLeavingRecordsNothing: Story = {
  beforeEach: connectFakeMicrophone(function askSlowly() {
    return new Promise(function wait(answer) {
      answerLater = answer
    })
  }),
  play: leaveBeforeTheAnswer,
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
})
