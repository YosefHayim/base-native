import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import { takeTurn } from '@/sound/one-at-a-time'
import { MessagesWalk } from '@/walks/messages-walk'

import {
  changePageVisibility,
  findInFront,
  isGoneFromFront,
  pressInFront,
} from './walk-steps'

const meta = {
  title: 'Walk through speech in a message',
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

const startHearing = fn()
const endHearing = fn()
const askForWords = fn()
const loadWords = fn()

// Hears what the test says, and never this computer's microphone.
class FakeSpeechRecognition extends EventTarget {
  static available = askForWords
  static install = loadWords
  processLocally = false
  continuous = false
  interimResults = false
  lang = ''
  onresult: ((event: never) => void) | null = null
  onerror: ((event: never) => void) | null = null
  onend: (() => void) | null = null

  start() {
    startHearing(this)
  }

  stop() {
    this.onend?.()
  }

  abort() {
    endHearing()
    this.onend?.()
  }
}

interface Hearing {
  processLocally: boolean
  onresult: (event: { results: { transcript: string }[][] }) => void
  onerror: (event: { error: string }) => void
}

function readHearing(): Hearing {
  return startHearing.mock.calls.at(-1)?.[0]
}

function connectHearing(browserHearing: object) {
  const { SpeechRecognition, webkitSpeechRecognition } = window

  startHearing.mockReset()
  endHearing.mockReset()
  askForWords.mockReset()
  askForWords.mockResolvedValue('available')
  loadWords.mockReset()
  loadWords.mockResolvedValue(true)
  Object.assign(window, {
    SpeechRecognition: browserHearing,
    webkitSpeechRecognition: browserHearing,
  })

  return function giveBack() {
    Object.assign(window, { SpeechRecognition, webkitSpeechRecognition })
  }
}

function connectFakeHearing() {
  return connectHearing(FakeSpeechRecognition)
}

async function dictateAndSend(step: PlayStep) {
  await pressInFront(step, 'Dictate')
  await expect(await findInFront(step, 'alert')).toHaveTextContent(
    'The sound stays on this computer',
  )
  await expect(startHearing).not.toHaveBeenCalled()

  await pressInFront(step, 'Start')
  await waitFor(async function hearsHere() {
    await expect(startHearing).toHaveBeenCalledTimes(1)
  })
  await expect(readHearing().processLocally).toBe(true)
  readHearing().onresult({
    results: [[{ transcript: 'bring the' }], [{ transcript: ' blue cups' }]],
  })

  const field = await findInFront(step, 'textbox', 'Message')

  await waitFor(function wordsArrive() {
    expect(field).toHaveValue('Bring the blue cups')
  })
  await pressInFront(step, 'Send')
  await expect(
    await findInFront(step, 'button', /^You, .*: Bring the blue cups$/),
  ).toBeVisible()
  await expect(field).toHaveValue('')

  // Said once, and not before every message.
  await pressInFront(step, 'Dictate')
  await waitFor(async function hearsAgain() {
    await expect(startHearing).toHaveBeenCalledTimes(2)
  })
}

export const DictatedWordsAreSent: Story = {
  beforeEach: connectFakeHearing,
  play: dictateAndSend,
}

async function goOnWithoutInternet(step: PlayStep) {
  askForWords.mockResolvedValue('downloadable')
  loadWords.mockResolvedValue(false)
  await pressInFront(step, 'Dictate')
  await pressInFront(step, 'Start')

  await waitFor(async function saysWhy() {
    await expect(await findInFront(step, 'alert')).toHaveTextContent(
      'Try again when you are online',
    )
  })
  await expect(startHearing).not.toHaveBeenCalled()
  await pressInFront(step, 'Write instead')
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
}

export const DictatingOfflineHasAWayOn: Story = {
  beforeEach: connectFakeHearing,
  play: goOnWithoutInternet,
}

async function closeWhileWordsLoad(step: PlayStep) {
  let finishLoading = function notAskedYet(_isLoaded: boolean) {}

  askForWords.mockResolvedValue('downloadable')
  loadWords.mockReturnValue(
    new Promise(function load(finish) {
      finishLoading = finish
    }),
  )
  await pressInFront(step, 'Dictate')
  await pressInFront(step, 'Start')
  await waitFor(async function saysItLoads() {
    await expect(await findInFront(step, 'alert')).toHaveTextContent(
      'loads the words of your language',
    )
  })
  await pressInFront(step, 'Write instead')
  finishLoading(true)

  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
  await expect(startHearing).not.toHaveBeenCalled()
}

export const NobodyIsHeardAfterChangingTheirMind: Story = {
  beforeEach: connectFakeHearing,
  play: closeWhileWordsLoad,
}

async function refuseTheMicrophone(step: PlayStep) {
  await pressInFront(step, 'Dictate')
  await pressInFront(step, 'Start')
  await waitFor(async function hearsHere() {
    await expect(startHearing).toHaveBeenCalledTimes(1)
  })
  readHearing().onerror({ error: 'not-allowed' })

  await waitFor(async function saysWhy() {
    await expect(await findInFront(step, 'alert')).toHaveTextContent(
      'The microphone is off',
    )
  })
  await expect(endHearing).toHaveBeenCalled()
}

export const ARefusalEndsTheListening: Story = {
  beforeEach: connectFakeHearing,
  play: refuseTheMicrophone,
}

// Such a browser sends the sound to its maker.
class HearingElsewhere extends EventTarget {}

async function offersNoDictation(step: PlayStep) {
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
  await expect(
    step.canvas.queryByRole('button', { name: 'Dictate' }),
  ).toBeNull()
}

export const NoDictationThatSendsTheSoundAway: Story = {
  beforeEach() {
    return connectHearing(HearingElsewhere)
  },
  play: offersNoDictation,
}

async function startDictating(step: PlayStep) {
  await pressInFront(step, 'Dictate')
  await pressInFront(step, 'Start')
  await waitFor(async function hearsHere() {
    await expect(startHearing).toHaveBeenCalledTimes(1)
  })
}

async function dictateUnderAProfile(step: PlayStep) {
  await startDictating(step)
  await expect(endHearing).not.toHaveBeenCalled()
  await pressInFront(step, /^Noa Levi ?Online/)
  await waitFor(async function hearsNothing() {
    await expect(endHearing).toHaveBeenCalled()
  })
}

export const AProfileOverTheChatEndsTheListening: Story = {
  beforeEach: connectFakeHearing,
  play: dictateUnderAProfile,
}

async function dictateInAHiddenPage(step: PlayStep) {
  await startDictating(step)
  await expect(endHearing).not.toHaveBeenCalled()
  changePageVisibility('hidden')
  await waitFor(async function hearsNothing() {
    await expect(endHearing).toHaveBeenCalled()
  })
}

export const AHiddenPageEndsTheListening: Story = {
  beforeEach() {
    const giveHearingBack = connectFakeHearing()

    return function showAgain() {
      changePageVisibility('visible')
      giveHearingBack()
    }
  },
  play: dictateInAHiddenPage,
}

async function dictateInTwoChats(step: PlayStep) {
  await pressInFront(step, /^Studio friends/)
  await findInFront(step, 'textbox', 'Message')
  await pressInFront(step, /^Studio friends/)
  await pressInFront(step, /^Omer Katz/)
  await pressInFront(step, 'Message')
  await startDictating(step)
  readHearing().onresult({ results: [[{ transcript: 'only for Omer' }]] })

  const field = await findInFront(step, 'textbox', 'Message')

  await waitFor(function wordsArrive() {
    expect(field).toHaveValue('Only for Omer')
  })

  const fieldBelow = step.canvasElement.querySelector('[inert] textarea')

  await expect(fieldBelow).toHaveValue('')
}

export const DictatedWordsStayInOneChat: Story = {
  args: { startsAt: 'inbox' },
  beforeEach: connectFakeHearing,
  play: dictateInTwoChats,
}

function connectHearingAndMicrophone() {
  const giveHearingBack = connectFakeHearing()
  const devices = navigator.mediaDevices
  const realQuestion = devices.getUserMedia

  devices.getUserMedia = async function hearSilence() {
    return new AudioContext().createMediaStreamDestination().stream
  }

  return function giveBack() {
    devices.getUserMedia = realQuestion
    giveHearingBack()
  }
}

async function recordAfterDictating(step: PlayStep) {
  await startDictating(step)
  await expect(endHearing).not.toHaveBeenCalled()
  await pressInFront(step, 'Record a voice message')

  await waitFor(async function hearsNothing() {
    await expect(endHearing).toHaveBeenCalled()
  })
  await findInFront(step, 'button', 'Stop recording')

  // What the browser still sends then is written nowhere.
  readHearing().onresult({ results: [[{ transcript: 'out of sight' }]] })
  await pressInFront(step, 'Stop recording')
  await pressInFront(step, 'Send')
  await expect(await findInFront(step, 'textbox', 'Message')).toHaveValue('')
}

export const ARecordingEndsTheListening: Story = {
  beforeEach: connectHearingAndMicrophone,
  play: recordAfterDictating,
}

async function playWhileDictating(step: PlayStep) {
  await startDictating(step)
  await expect(endHearing).not.toHaveBeenCalled()
  takeTurn({ stop() {} })
  await waitFor(async function hearsNothing() {
    await expect(endHearing).toHaveBeenCalled()
  })
  await expect(await findInFront(step, 'button', 'Dictate')).toBeVisible()
}

export const ASoundThatStartsEndsTheListening: Story = {
  beforeEach: connectFakeHearing,
  play: playWhileDictating,
}

// Longer than a tap.
const HOLD_MILLISECONDS = 700

async function letGoWhileWordsLoad(step: PlayStep) {
  let finishAsking = function notAskedYet(_answer: string) {}

  await startDictating(step)
  await pressInFront(step, 'Stop dictating')
  await findInFront(step, 'button', 'Dictate')
  askForWords.mockReturnValue(
    new Promise(function think(answer) {
      finishAsking = answer
    }),
  )

  const button = await findInFront(step, 'button', 'Dictate')

  await step.userEvent.pointer({ keys: '[MouseLeft>]', target: button })
  await waitFor(async function browserLooksForWords() {
    await expect(askForWords).toHaveBeenCalledTimes(2)
  })
  await new Promise(function holdOn(finish) {
    setTimeout(finish, HOLD_MILLISECONDS)
  })
  await step.userEvent.pointer({ keys: '[/MouseLeft]', target: button })
  finishAsking('available')

  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
  await expect(startHearing).toHaveBeenCalledTimes(1)
}

async function letGoWhileListening(step: PlayStep) {
  await startDictating(step)
  await pressInFront(step, 'Stop dictating')

  const button = await findInFront(step, 'button', 'Dictate')

  await step.userEvent.pointer({ keys: '[MouseLeft>]', target: button })
  await waitFor(async function hearsAgain() {
    await expect(startHearing).toHaveBeenCalledTimes(2)
  })
  await new Promise(function holdOn(finish) {
    setTimeout(finish, HOLD_MILLISECONDS)
  })
  await findInFront(step, 'button', 'Stop dictating')
  await step.userEvent.pointer({ keys: '[/MouseLeft]', target: button })
  await expect(await findInFront(step, 'button', 'Dictate')).toBeVisible()
}

export const LettingGoEndsTheListening: Story = {
  beforeEach: connectFakeHearing,
  play: letGoWhileListening,
}

export const LettingGoWhileWordsLoadHearsNothing: Story = {
  beforeEach: connectFakeHearing,
  play: letGoWhileWordsLoad,
}

interface FakeVoice {
  localService: boolean
  lang: string
}

const speak = fn()
const voiceAtHome: FakeVoice = { localService: true, lang: 'en-GB' }
const voiceOnline: FakeVoice = { localService: false, lang: 'en-US' }

// Speaks to the test. The real one refuses voices that it doesn't know.
class FakeUtterance extends EventTarget {
  voice: FakeVoice | null = null
  lang = ''
  text: string

  constructor(text: string) {
    super()
    this.text = text
  }
}

function connectVoices(voices: readonly FakeVoice[]) {
  return function replaceVoices() {
    const browserVoice = window.speechSynthesis
    const RealUtterance = window.SpeechSynthesisUtterance

    speak.mockReset()
    Object.assign(browserVoice, {
      speak,
      getVoices() {
        return voices
      },
    })
    Object.assign(window, { SpeechSynthesisUtterance: FakeUtterance })

    return function giveBack() {
      Reflect.deleteProperty(browserVoice, 'speak')
      Reflect.deleteProperty(browserVoice, 'getVoices')
      window.SpeechSynthesisUtterance = RealUtterance
    }
  }
}

async function offersNoReading(step: PlayStep) {
  await pressInFront(step, /Nine\. The tenth/)
  await findInFront(step, 'button', /^Copy/)
  await isGoneFromFront(step, 'button', 'Read aloud')
}

export const AnOnlineVoiceIsNeverOffered: Story = {
  beforeEach: connectVoices([voiceOnline]),
  play: offersNoReading,
}

export const VoicesThatComeLaterAreOfferedThen: Story = {
  beforeEach: connectVoices([]),
  play: async function waitForAVoice(step) {
    await offersNoReading(step)

    Object.assign(window.speechSynthesis, {
      getVoices() {
        return [voiceAtHome]
      },
    })
    window.speechSynthesis.dispatchEvent(new Event('voiceschanged'))
    await expect(await findInFront(step, 'button', 'Read aloud')).toBeVisible()
  },
}

async function readAMessage(step: PlayStep) {
  await pressInFront(step, /Nine\. The tenth/)
  await pressInFront(step, 'Read aloud')

  const speech: FakeUtterance = speak.mock.calls[0]?.[0]

  await expect(speech.text).toBe(
    'Nine. The tenth is now a very good pen holder.',
  )
  await expect(speech.voice).toBe(voiceAtHome)
  await expect(await findInFront(step, 'button', 'Stop reading')).toBeVisible()

  speech.dispatchEvent(new Event('end'))
  await expect(await findInFront(step, 'button', 'Read aloud')).toBeVisible()
}

export const AMessageIsReadAloud: Story = {
  beforeEach: connectVoices([voiceOnline, voiceAtHome]),
  play: readAMessage,
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
})
