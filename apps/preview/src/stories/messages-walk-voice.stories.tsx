import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import { MessagesWalk } from '@/walks/messages-walk'

import {
  changePageVisibility,
  findInFront,
  isGoneFromFront,
  pressInFront,
} from './walk-steps'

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

const hearHere = connectFakeMicrophone(async function hearTone() {
  return hearATone()
})

async function isMicrophoneOff() {
  await waitFor(async function microphoneIsOff() {
    await expect(await readMicrophone()).toBe('ended')
  })
}

function coverWith(button: string | RegExp) {
  return async function coverWhileRecording(step: PlayStep) {
    await pressInFront(step, RECORD)
    await findInFront(step, 'button', 'Stop recording')
    await pressInFront(step, button)
    await isMicrophoneOff()
  }
}

export const AProfileOverTheChatTurnsTheMicrophoneOff: Story = {
  beforeEach: hearHere,
  play: async function comeBackToTheNote(step) {
    await coverWith(/^Noa Levi ?Online/)(step)

    // What was said until then waits to be heard or sent.
    await pressInFront(step, 'Back')
    await expect(await findInFront(step, 'button', 'Send')).toBeEnabled()
  },
}

export const ACallOverTheChatTurnsTheMicrophoneOff: Story = {
  beforeEach: hearHere,
  play: coverWith('Video call'),
}

export const APhotoOverTheChatTurnsTheMicrophoneOff: Story = {
  beforeEach: hearHere,
  play: coverWith('blue-bowl.jpg'),
}

export const AHiddenPageTurnsTheMicrophoneOff: Story = {
  beforeEach() {
    const giveMicrophoneBack = hearHere()

    return function showAgain() {
      changePageVisibility('visible')
      giveMicrophoneBack()
    }
  },
  play: async function lookAtAnotherTab(step) {
    await pressInFront(step, RECORD)
    await findInFront(step, 'button', 'Stop recording')
    changePageVisibility('hidden')
    await isMicrophoneOff()

    changePageVisibility('visible')
    await expect(await findInFront(step, 'button', 'Send')).toBeEnabled()
    await expect(askForMicrophone).toHaveBeenCalledOnce()
  },
}

async function openAnotherChatWhileRecording(step: PlayStep) {
  await pressInFront(step, /^Studio friends/)
  await pressInFront(step, RECORD)
  await findInFront(step, 'button', 'Stop recording')
  await pressInFront(step, /^Studio friends/)
  await pressInFront(step, /^Omer Katz/)
  await pressInFront(step, 'Message')

  await expect(await findInFront(step, 'button', RECORD)).toBeVisible()
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
  await isMicrophoneOff()
  await expect(askForMicrophone).toHaveBeenCalledOnce()
}

export const AnotherChatNeverRecordsWithoutAPress: Story = {
  args: { startsAt: 'inbox' },
  beforeEach: hearHere,
  play: openAnotherChatWhileRecording,
}

const HOLD_MILLISECONDS = 400

async function letGoBeforeItStarts(step: PlayStep) {
  const button = await findInFront(step, 'button', RECORD)

  await step.userEvent.pointer({ keys: '[MouseLeft>]', target: button })
  await waitFor(
    async function browserAsks() {
      await expect(askForMicrophone).toHaveBeenCalledOnce()
    },
    { timeout: HOLD_MILLISECONDS * 5 },
  )
  window.dispatchEvent(new PointerEvent('pointerup'))
  answerLater(hearATone())

  await isMicrophoneOff()
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
}

export const AShortHoldRecordsNothing: Story = {
  beforeEach: connectFakeMicrophone(function askSlowly() {
    return new Promise(function wait(answer) {
      answerLater = answer
    })
  }),
  play: letGoBeforeItStarts,
}

function filmABlueWall() {
  const wall = document.createElement('canvas')
  const paint = wall.getContext('2d')

  paint?.fillRect(0, 0, wall.width, wall.height)

  return wall.captureStream()
}

async function readCameras() {
  const cameras: MediaStream[] = await Promise.all(
    askForMicrophone.mock.results.map(function readAnswer({ value }) {
      return value
    }),
  )

  return cameras.map(function readState(camera) {
    return camera.getTracks()[0]?.readyState
  })
}

async function hideTheCamera(step: PlayStep) {
  await pressInFront(step, 'Attach a file')
  await pressInFront(step, 'Camera')
  await waitFor(async function cameraIsOn() {
    await expect(await readCameras()).toEqual(['live'])
  })

  changePageVisibility('hidden')
  await waitFor(async function cameraIsOff() {
    await expect(await readCameras()).toEqual(['ended'])
  })

  changePageVisibility('visible')
  await waitFor(async function cameraIsOnAgain() {
    await expect(await readCameras()).toEqual(['ended', 'live'])
  })
}

export const AHiddenPageTurnsTheCameraOff: Story = {
  beforeEach() {
    const giveCameraBack = connectFakeMicrophone(async function film() {
      return filmABlueWall()
    })()

    return function showAgain() {
      changePageVisibility('visible')
      giveCameraBack()
    }
  },
  play: hideTheCamera,
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
})
