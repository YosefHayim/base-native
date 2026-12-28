import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import { MessagesWalk } from '@/walks/messages-walk'

import { findInFront, pressInFront } from './walk-steps'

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

const speak = fn()

async function readAMessage(step: PlayStep) {
  await pressInFront(step, /Nine\. The tenth/)
  await pressInFront(step, 'Read aloud')

  const speech: SpeechSynthesisUtterance = speak.mock.calls[0]?.[0]

  await expect(speech.text).toBe(
    'Nine. The tenth is now a very good pen holder.',
  )
  await expect(await findInFront(step, 'button', 'Stop reading')).toBeVisible()

  speech.dispatchEvent(new Event('end'))
  await expect(await findInFront(step, 'button', 'Read aloud')).toBeVisible()
}

export const AMessageIsReadAloud: Story = {
  beforeEach() {
    const realSpeak = window.speechSynthesis.speak

    speak.mockReset()
    window.speechSynthesis.speak = speak

    return function giveBack() {
      window.speechSynthesis.speak = realSpeak
    }
  },
  play: readAMessage,
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
})
