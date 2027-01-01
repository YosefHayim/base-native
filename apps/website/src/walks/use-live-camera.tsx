import type { ReactNode } from 'react'

import type { AccessStatus } from './access-rules'
import type { FileFacts } from './file-rules'
import { exampleFiles, yourTable } from './messages-data'

// As a browser names them: towards you, and towards the room.
export type CameraSide = 'user' | 'environment'

interface LiveCamera {
  status: AccessStatus
  picture: ReactNode
  tryAgain: () => void
  takePhoto: () => Promise<FileFacts | null>
}

// On a phone this is where your own camera package goes.
export function useLiveCamera(_side: CameraSide): LiveCamera {
  return {
    status: 'ready',
    picture: yourTable,
    tryAgain() {},
    async takePhoto() {
      return exampleFiles.photo
    },
  }
}
