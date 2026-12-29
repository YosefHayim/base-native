import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import { takeTurn } from '@/sound/one-at-a-time'
import { useFilmsTakeTurns } from '@/sound/use-films-take-turns'
import { MessagesWalk } from '@/walks/messages-walk'

import {
  changePageVisibility,
  findInFront,
  isGoneFromFront,
  pressInFront,
  rememberFileAddresses,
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

  const sentMessage = await findInFront(
    step,
    'button',
    /^You, .*: Voice message$/,
  )
  // The end of a sound can be cut by a few milliseconds.
  const playButton = await findInFront(step, 'button', /^Play, 0:0(1|2)$/)
  const messageField = await findInFront(step, 'textbox', 'Message')

  // The message is there at once, but it fades in.
  await waitFor(async function everythingHasFadedIn() {
    await expect(sentMessage).toBeVisible()
    await expect(playButton).toBeVisible()
    await expect(messageField).toBeVisible()
  })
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

async function playWhileRecording(step: PlayStep) {
  await pressInFront(step, RECORD)
  await findInFront(step, 'button', 'Stop recording')
  takeTurn({ stop() {} })
  await isMicrophoneOff()
  await expect(await findInFront(step, 'button', 'Send')).toBeEnabled()
}

export const ASoundThatStartsEndsTheRecording: Story = {
  beforeEach: hearHere,
  play: playWhileRecording,
}

const LOW_TONE = 300
const HIGH_TONE = 1200
const LOUD = 0.9
const QUIET = 0.15
const LOW_SECONDS = 0.7

// Loud and low at first, then quiet and high, so a test hears which part is left.
function hearTwoTones() {
  const speaker = new AudioContext()
  const tone = speaker.createOscillator()
  const volume = speaker.createGain()
  const room = speaker.createMediaStreamDestination()
  const changesAt = speaker.currentTime + LOW_SECONDS

  tone.frequency.value = LOW_TONE
  tone.frequency.setValueAtTime(HIGH_TONE, changesAt)
  volume.gain.value = LOUD
  volume.gain.setValueAtTime(QUIET, changesAt)
  tone.connect(volume).connect(room)
  tone.start()

  return room.stream
}

async function readSamples(sound: Blob) {
  const reader = new AudioContext()
  const letters = await sound.arrayBuffer()
  const decoded = await reader.decodeAudioData(letters)

  await reader.close()

  return {
    seconds: decoded.duration,
    samples: decoded.getChannelData(0),
    samplesInASecond: decoded.sampleRate,
  }
}

// A tone goes up through the middle once in every wave.
async function readTone(sound: Blob, from: number, to: number) {
  const { samples, samplesInASecond } = await readSamples(sound)
  const part = samples.slice(from * samplesInASecond, to * samplesInASecond)
  let waveCount = 0
  let before = 0

  for (const sample of part) {
    if (before < 0 && sample >= 0) {
      waveCount += 1
    }

    before = sample
  }

  return waveCount / (to - from)
}

async function recordTwoSeconds(step: PlayStep) {
  await pressInFront(step, RECORD)
  await step.canvas.findByText('0:02', undefined, { timeout: 5000 })
  await pressInFront(step, 'Stop recording')
}

const files = rememberFileAddresses()
const hearTwoTonesHere = connectFakeMicrophone(async function hear() {
  return hearTwoTones()
})

function recordWithFiles() {
  const giveMicrophoneBack = hearTwoTonesHere()
  const giveAddressesBack = files.start()

  return function giveBack() {
    giveAddressesBack()
    giveMicrophoneBack()
  }
}

const TALL_BAR = 16

// The bars lie beside the slider that moves through the note.
function readWave(slider: HTMLElement) {
  const wave = slider.parentElement?.querySelector('[aria-hidden="true"]')

  return Array.from(wave?.children ?? [], function readHeight(bar) {
    return bar.getBoundingClientRect().height
  })
}

async function sendOnlyTheEnd(step: PlayStep) {
  await recordTwoSeconds(step)

  const start = await findInFront(step, 'slider', 'Start of the note')

  await waitFor(async function noteIsOpen() {
    await expect(files.opened).toHaveLength(1)
  })
  start.focus()
  await step.userEvent.keyboard('{ArrowRight>40/}')
  await pressInFront(step, 'Send')
  await findInFront(step, 'button', /^You, .*: Voice message$/)

  const [whole, kept] = files.opened

  if (whole == null || kept == null) {
    throw new Error('The kept part is no file of its own.')
  }

  const { seconds } = await readSamples(kept.file)

  await expect(await readTone(whole.file, 0.1, 0.4)).toBeLessThan(400)
  await expect(await readTone(kept.file, 0, 0.2)).toBeGreaterThan(1000)
  await expect(
    await readTone(kept.file, seconds - 0.3, seconds),
  ).toBeGreaterThan(1000)
  await expect(files.released).toEqual([whole.address])

  // The wave is drawn from the kept part alone, so its quiet voice fills it.
  const heights = readWave(
    await findInFront(step, 'slider', 'Place in the note'),
  )

  await expect(Math.min(...heights)).toBeGreaterThan(Math.max(...heights) / 2)
  await expect(Math.max(...heights)).toBeGreaterThan(TALL_BAR)
}

// What was cut away is not in the file, so nobody can hear it later.
export const ACutNoteLosesWhatWasCutAway: Story = {
  beforeEach: recordWithFiles,
  play: sendOnlyTheEnd,
}

async function deleteTheNote(step: PlayStep) {
  await recordTwoSeconds(step)
  await waitFor(async function noteIsOpen() {
    await expect(files.opened).toHaveLength(1)
  })
  await pressInFront(step, 'Delete')
  await findInFront(step, 'textbox', 'Message')
  await waitFor(async function noteIsLetGo() {
    await expect(files.released).toEqual([files.opened[0]?.address])
  })
}

export const ADeletedNoteIsLetGo: Story = {
  beforeEach: recordWithFiles,
  play: deleteTheNote,
}

async function sendWithoutACutter(step: PlayStep) {
  await recordTwoSeconds(step)

  const start = await findInFront(step, 'slider', 'Start of the note')

  await waitFor(async function noteIsOpen() {
    await expect(files.opened).toHaveLength(1)
  })
  start.focus()
  await step.userEvent.keyboard('{ArrowRight>20/}')
  await pressInFront(step, 'Send')
  await expect(await findInFront(step, 'alert')).toHaveTextContent(
    'Nothing was sent',
  )
  await isGoneFromFront(step, 'button', /^You, .*: Voice message$/)

  await pressInFront(step, 'Send all of it')
  await findInFront(step, 'button', /^You, .*: Voice message$/)
}

export const ANoteThatCannotBeCutIsNotSentInSecret: Story = {
  beforeEach() {
    const giveBackTheRest = recordWithFiles()
    const RealCutter = window.OfflineAudioContext

    window.OfflineAudioContext = class NoCutter extends RealCutter {
      override decodeAudioData(): Promise<AudioBuffer> {
        return Promise.reject(new DOMException('Unknown', 'EncodingError'))
      }
    }

    return function giveBack() {
      window.OfflineAudioContext = RealCutter
      giveBackTheRest()
    }
  },
  play: sendWithoutACutter,
}

function filmABlueWall() {
  const wall = document.createElement('canvas')
  const paint = wall.getContext('2d')
  const picture = wall.captureStream()

  paint?.fillRect(0, 0, wall.width, wall.height)

  return picture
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

async function openCamera(step: PlayStep) {
  await pressInFront(step, 'Attach a file')
  await pressInFront(step, 'Camera')
  await waitFor(async function cameraIsOn() {
    await expect(await readCameras()).toEqual(['live'])
  })
}

const filmHere = connectFakeMicrophone(async function film() {
  return filmABlueWall()
})

export const ASoundThatStartsEndsTheCamera: Story = {
  beforeEach: filmHere,
  play: async function goOnAfterwards(step) {
    await openCamera(step)
    takeTurn({ stop() {} })
    await waitFor(async function cameraIsOff() {
      await expect(await readCameras()).toEqual(['ended'])
    })

    await pressInFront(step, 'Try again')
    await waitFor(async function cameraIsOnAgain() {
      await expect(await readCameras()).toEqual(['ended', 'live'])
    })
  },
}

// As on the website, where every film on the page takes its turn.
function WalkAmongFilms(args: PlayStep['args']) {
  useFilmsTakeTurns()

  return <MessagesWalk {...args} />
}

export const ThePictureOfTheCameraIsNoFilm: Story = {
  render: WalkAmongFilms,
  beforeEach: filmHere,
  play: async function goOnFilming(step) {
    await openCamera(step)
    await waitFor(async function pictureMoves() {
      const video = step.canvasElement.querySelector('video')

      await expect(video?.currentTime).toBeGreaterThan(0)
    })
    await expect(await readCameras()).toEqual(['live'])
    await expect(
      await findInFront(step, 'button', 'Take a picture'),
    ).toBeEnabled()
  },
}

const DEVELOP_MILLISECONDS = 300

// The picture of a real camera is larger, and takes a moment to become a photo.
function filmWithALargeCamera() {
  const giveCameraBack = filmHere()
  const canvas = HTMLCanvasElement.prototype
  const developAtOnce = canvas.toBlob

  canvas.toBlob = function developLater(onPhoto, type, quality) {
    setTimeout(() => {
      developAtOnce.call(this, onPhoto, type, quality)
    }, DEVELOP_MILLISECONDS)
  }

  return function giveBack() {
    canvas.toBlob = developAtOnce
    giveCameraBack()
  }
}

export const TwoFastPressesTakeOnePhoto: Story = {
  beforeEach: filmWithALargeCamera,
  play: async function pressTwice(step) {
    await openCamera(step)

    const shutter = await findInFront(step, 'button', 'Take a picture')

    await waitFor(async function pictureIsThere() {
      const video = step.canvasElement.querySelector('video')

      await expect(video?.videoWidth).toBeGreaterThan(0)
    })
    await step.userEvent.dblClick(shutter)

    await findInFront(step, 'button', 'Remove photo.jpg')
    // A second photo would come a little later than the first.
    await new Promise(function waitForAnother(finish) {
      setTimeout(finish, DEVELOP_MILLISECONDS)
    })
    await expect(
      step.canvas.getAllByRole('button', { name: 'Remove photo.jpg' }),
    ).toHaveLength(1)
  },
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
})
