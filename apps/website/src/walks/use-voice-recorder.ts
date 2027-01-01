import { useEffect, useState } from 'react'

import { tracks } from '@/sound/tracks'

import type { AccessStatus } from './access-rules'
import type { FileFacts } from './file-rules'
import { exampleFiles } from './messages-data'

export interface HeardSound {
  // How loud it was, several times a second, from 0 to 1.
  levels: number[]
  seconds: number
}

interface VoiceRecorder extends HeardSound {
  status: AccessStatus
  // The browser or the computer ended it, and nothing more is recorded.
  isOver: boolean
  stop: () => void
  tryAgain: () => void
}

// The levels of a track are eighths of a second.
const LISTEN_MILLISECONDS = 125
const examples = tracks.whistledNote.levels

// On a phone this is where your own sound package goes. Until then it hears the
// whistled note of the website, and nothing is recorded.
export function useVoiceRecorder(
  onRecorded: (sound: FileFacts, heard: HeardSound) => void,
): VoiceRecorder {
  const [levels, setLevels] = useState<number[]>([])
  const [isOver, setIsOver] = useState(false)

  useEffect(
    function moveExampleWave() {
      if (isOver) {
        return
      }

      const listening = setInterval(function hearMore() {
        setLevels(function addLevel(current) {
          const next = examples[current.length % examples.length] ?? 0

          return [...current, next]
        })
      }, LISTEN_MILLISECONDS)

      return function stopListening() {
        clearInterval(listening)
      }
    },
    [isOver],
  )

  const heard = {
    levels,
    seconds: (levels.length * LISTEN_MILLISECONDS) / 1000,
  }

  return {
    status: 'ready',
    ...heard,
    isOver,
    stop() {
      if (isOver) {
        return
      }

      setIsOver(true)
      onRecorded(exampleFiles.sound, heard)
    },
    tryAgain() {},
  }
}
