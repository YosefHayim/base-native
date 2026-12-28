import { useEffect, useRef, useState } from 'react'

import {
  type DictationProblem,
  joinHeardParts,
  readDictationProblem,
} from './dictation-rules'
import type {
  Dictation,
  DictationAgreement,
  DictationStatus,
} from './use-dictation'
import { useIsInBrowser } from './use-is-in-browser'

interface HeardEvent extends Event {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}

interface HearingErrorEvent extends Event {
  error: string
}

// The part of the browser's speech recognition that this uses. TypeScript has
// no type for it, because not every browser has it.
interface SpeechListener extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  // Without it, a browser may send the sound to its maker.
  processLocally: boolean
  onresult: ((event: HeardEvent) => void) | null
  onerror: ((event: HearingErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

interface HearingQuestion {
  langs: string[]
  processLocally: true
}

// A browser that can hear by itself has both questions. The others are left
// alone, because they send the sound away.
interface SpeechListenerMaker {
  new (): SpeechListener
  available?: (
    question: HearingQuestion,
  ) => Promise<'available' | 'downloadable' | 'downloading' | 'unavailable'>
  install?: (question: HearingQuestion) => Promise<boolean>
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechListenerMaker
    webkitSpeechRecognition?: SpeechListenerMaker
  }
}

const QUIET_LEVEL = 0.15
const HEARD_LEVEL = 0.8
const HEARD_MILLISECONDS = 220
// As long as the button of the kit takes a press for a tap.
const SHORTEST_HOLD_MILLISECONDS = 350

function findSpeechListener() {
  return window.SpeechRecognition ?? window.webkitSpeechRecognition
}

function canListen() {
  return findSpeechListener()?.available != null
}

// The words of a language come to the browser once. No sound goes the other way.
async function readyToHearHere(): Promise<'ready' | DictationProblem> {
  const browser = findSpeechListener()
  const question: HearingQuestion = {
    langs: [navigator.language],
    processLocally: true,
  }
  const knowledge = await browser?.available?.(question)

  if (knowledge == 'available') {
    return 'ready'
  }

  if (knowledge == null || knowledge == 'unavailable') {
    return 'unsupported'
  }

  const isLoaded = await browser?.install?.(question)

  if (isLoaded) {
    return 'ready'
  }

  return 'offline'
}

export function useDictation({
  hasAgreed,
  onAgree,
}: DictationAgreement): Dictation {
  const isSupported = useIsInBrowser(canListen)
  const [status, setStatus] = useState<DictationStatus>('off')
  const [heardWords, setHeardWords] = useState('')
  const [level, setLevel] = useState(0)
  const listener = useRef<SpeechListener | null>(null)
  const quieting = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // Goes up with every start and every end. Whoever closes it while the words
  // still load isn't heard afterwards.
  const newestStart = useRef(0)

  useEffect(function stopAtTheEnd() {
    return function letGo() {
      newestStart.current += 1
      clearTimeout(quieting.current)
      listener.current?.abort()
      listener.current = null
    }
  }, [])

  // The browser doesn't tell how loud it is, only that it heard something.
  function showHeard() {
    clearTimeout(quieting.current)
    setLevel(HEARD_LEVEL)
    quieting.current = setTimeout(function calmDown() {
      setLevel(QUIET_LEVEL)
    }, HEARD_MILLISECONDS)
  }

  // Keeps what was heard. Let go while the words still load, nobody is heard.
  function stop() {
    newestStart.current += 1
    setStatus(function endLoading(current) {
      if (current == 'loading') {
        return 'off'
      }

      return current
    })
    listener.current?.stop()
  }

  // The field hides while the words load. The browser then ends the press on its
  // button, though the finger is still down, so the page waits for the finger.
  function stopWhenLetGo() {
    const startedAt = performance.now()
    const waiting = new AbortController()

    function endPress() {
      waiting.abort()

      if (performance.now() - startedAt >= SHORTEST_HOLD_MILLISECONDS) {
        stop()
      }
    }

    function forgetPress() {
      waiting.abort()
    }

    const { signal } = waiting

    window.addEventListener('pointerup', endPress, { signal })
    window.addEventListener('pointercancel', endPress, { signal })
    // Started with a key, no finger was down. A later press is another one.
    window.addEventListener('pointerdown', forgetPress, { signal })
  }

  async function prepareAndListen() {
    const startNumber = newestStart.current + 1

    newestStart.current = startNumber
    setStatus('loading')

    const answer = await readyToHearHere()

    if (newestStart.current != startNumber) {
      return
    }

    if (answer != 'ready') {
      setStatus(answer)
      return
    }

    listen()
  }

  function listen() {
    const SpeechListenerOfBrowser = findSpeechListener()

    if (SpeechListenerOfBrowser == null) {
      setStatus('unsupported')
      return
    }

    // Pressed twice, it still listens once.
    listener.current?.abort()

    const speech = new SpeechListenerOfBrowser()

    speech.processLocally = true
    speech.continuous = true
    speech.interimResults = true
    speech.lang = navigator.language

    speech.onresult = function writeDown({ results }) {
      const parts = Array.from(results, function pickBest(alternatives) {
        return alternatives[0] ?? { transcript: '' }
      })

      setHeardWords(joinHeardParts(parts))
      showHeard()
    }
    speech.onerror = function explain({ error }) {
      const problem = readDictationProblem(error)

      if (problem != null) {
        listener.current = null
        speech.abort()
        setStatus(problem)
      }
    }
    // It also ends by itself, after a silence.
    speech.onend = function turnOff() {
      if (listener.current == speech) {
        listener.current = null
        setStatus('off')
      }
    }

    listener.current = speech
    setHeardWords('')
    setLevel(QUIET_LEVEL)
    setStatus('listening')
    speech.start()
  }

  return {
    isSupported,
    status,
    heardWords,
    level,

    start() {
      if (hasAgreed == false) {
        setStatus('asking')
        return
      }

      stopWhenLetGo()
      prepareAndListen()
    },

    agree() {
      onAgree()
      prepareAndListen()
    },

    stop,

    close() {
      const speech = listener.current

      newestStart.current += 1
      listener.current = null
      speech?.abort()
      setStatus('off')
    },
  }
}
