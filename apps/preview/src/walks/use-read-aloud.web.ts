import { useEffect, useState } from 'react'

import { giveUpTurn, takeTurn } from '@/sound/one-at-a-time'

import { useIsInBrowser } from './use-is-in-browser'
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
function pickVoiceOfThisComputer() {
  const voices = window.speechSynthesis.getVoices()
  const localVoice = voices.find(function isLocal({ localService, lang }) {
    return localService && lang.startsWith('en')
  })

  return localVoice ?? null
}

// The voice of the browser reads a message.
export function useReadAloud(): ReadAloud {
  const isSupported = useIsInBrowser(canSpeak)
  const [readId, setReadId] = useState<string | null>(null)

  useEffect(function goQuietAtTheEnd() {
    return goQuiet
  }, [])

  return {
    isSupported,
    readId,

    read(messageId, words) {
      const speech = new SpeechSynthesisUtterance(words)

      function finish() {
        setReadId(function forgetIfThis(currentId) {
          if (currentId == messageId) {
            return null
          }

          return currentId
        })
      }

      speech.voice = pickVoiceOfThisComputer()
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
