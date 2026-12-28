import { useEffect, useRef, useState } from 'react'

import { joinHeardParts, readDictationProblem } from './dictation-rules'
import type { Dictation, DictationStatus } from './use-dictation'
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
  onresult: ((event: HeardEvent) => void) | null
  onerror: ((event: HearingErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechListener
    webkitSpeechRecognition?: new () => SpeechListener
  }
}

const QUIET_LEVEL = 0.15
const HEARD_LEVEL = 0.8
const HEARD_MILLISECONDS = 220

function findSpeechListener() {
  return window.SpeechRecognition ?? window.webkitSpeechRecognition
}

function canListen() {
  return findSpeechListener() != null
}

export function useDictation(): Dictation {
  const isSupported = useIsInBrowser(canListen)
  const [status, setStatus] = useState<DictationStatus>('off')
  const [heardWords, setHeardWords] = useState('')
  const [level, setLevel] = useState(0)
  const listener = useRef<SpeechListener | null>(null)
  const quieting = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // Until the page is loaded again.
  const hasAgreed = useRef(false)

  useEffect(function stopAtTheEnd() {
    return function letGo() {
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

  function listen() {
    const SpeechListenerOfBrowser = findSpeechListener()

    if (SpeechListenerOfBrowser == null) {
      setStatus('unsupported')
      return
    }

    const speech = new SpeechListenerOfBrowser()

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
      if (hasAgreed.current == false) {
        setStatus('asking')
        return
      }

      listen()
    },

    agree() {
      hasAgreed.current = true
      listen()
    },

    stop() {
      listener.current?.stop()
    },

    close() {
      const speech = listener.current

      listener.current = null
      speech?.abort()
      setStatus('off')
    },
  }
}
