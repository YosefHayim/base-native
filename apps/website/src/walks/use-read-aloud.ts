export interface ReadAloud {
  isSupported: boolean
  // The message that is read right now.
  readId: string | null
  read: (messageId: string, words: string) => void
  stop: () => void
}

// On a phone this is where your own package for speech goes.
export function useReadAloud(): ReadAloud {
  return {
    isSupported: false,
    readId: null,
    read() {},
    stop() {},
  }
}
