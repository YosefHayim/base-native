import { useEffect, useState, useSyncExternalStore } from 'react'

import { giveUpTurn, takeTurn } from '@/sound/one-at-a-time'

import type { ReadAloud } from './use-read-aloud'

function canSpeak() {
  return 'speechSynthesis' in window
}

const voiceOfBrowser = {
  stop() {
    window.speechSynthesis.cancel()
  },
}

function goQuiet() {
  if (canSpeak()) {
    voiceOfBrowser.stop()
  }

  giveUpTurn(voiceOfBrowser)
}

// Some voices send the words to the maker of the browser. These stay here.
function findVoiceOfThisComputer() {
  if (canSpeak() == false) {
    return undefined
  }

  const voices = window.speechSynthesis.getVoices()

  return voices.find(function isLocal({ localService, lang }) {
    return localService && lang.startsWith('en')
  })
}

// A browser knows its voices only a moment after the page has loaded.
function followVoices(onChange: () => void) {
  if (canSpeak() == false) {
    return function nothingToStop() {}
  }

  window.speechSynthesis.addEventListener('voiceschanged', onChange)

  return function stopFollowing() {
    window.speechSynthesis.removeEventListener('voiceschanged', onChange)
  }
}

// A voice of this computer reads a message. Without one, nothing is offered.
export function useReadAloud(): ReadAloud {
  const isSupported = useSyncExternalStore(
    followVoices,
    function hasVoice() {
      return findVoiceOfThisComputer() != null
    },
    function onServer() {
      return false
    },
  )
  const [readId, setReadId] = useState<string | null>(null)

  useEffect(function goQuietAtTheEnd() {
    return goQuiet
  }, [])

  return {
    isSupported,
    readId,

    read(messageId, words) {
      const voice = findVoiceOfThisComputer()

      // It would speak with a voice of its choice, also an online one.
      if (voice == null) {
        return
      }

      const speech = new SpeechSynthesisUtterance(words)

      function finish() {
        setReadId(function forgetIfThis(currentId) {
          if (currentId == messageId) {
            return null
          }

          return currentId
        })
      }

      speech.voice = voice
      speech.lang = voice.lang
      speech.addEventListener('end', finish)
      // Also comes when something else is read or played.
      speech.addEventListener('error', finish)

      goQuiet()
      takeTurn(voiceOfBrowser)
      setReadId(messageId)
      window.speechSynthesis.speak(speech)
    },

    stop() {
      goQuiet()
      setReadId(null)
    },
  }
}
