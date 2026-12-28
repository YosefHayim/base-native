import { useEffect, useState } from 'react'

import { useIsInBrowser } from './use-is-in-browser'
import type { ReadAloud } from './use-read-aloud'
import { silenceSounds } from './use-sound-player.web'

function canSpeak() {
  return 'speechSynthesis' in window
}

// The voice of the browser reads a message.
export function useReadAloud(): ReadAloud {
  const isSupported = useIsInBrowser(canSpeak)
  const [readId, setReadId] = useState<string | null>(null)

  useEffect(function goQuietAtTheEnd() {
    return silenceSounds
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

      speech.addEventListener('end', finish)
      // Also comes when something else is read or played.
      speech.addEventListener('error', finish)

      silenceSounds()
      setReadId(messageId)
      window.speechSynthesis.speak(speech)
    },

    stop() {
      silenceSounds()
      setReadId(null)
    },
  }
}
