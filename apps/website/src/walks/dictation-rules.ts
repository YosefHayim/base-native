import type { AccessProblem } from './access-rules'

export type DictationProblem = AccessProblem | 'offline'

// The names come from the SpeechRecognitionErrorEvent page of MDN. Silence and
// stopping on purpose are no problem.
export function readDictationProblem(error: string): DictationProblem | null {
  switch (error) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'refused'

    case 'audio-capture':
      return 'missing'

    case 'network':
      return 'offline'

    case 'language-not-supported':
    case 'bad-grammar':
      return 'unsupported'

    default:
      return null
  }
}

interface HeardPart {
  transcript: string
}

// A browser hears in parts, and only some of them start with a space.
export function joinHeardParts(parts: readonly HeardPart[]) {
  const trimmedParts = parts.map(function trimPart({ transcript }) {
    return transcript.trim()
  })

  return trimmedParts
    .filter(function hasWords(part) {
      return part != ''
    })
    .join(' ')
}
