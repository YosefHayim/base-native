// Why the camera or the microphone doesn't start.
export type AccessProblem = 'refused' | 'missing' | 'busy' | 'unsupported'

export type AccessStatus = 'asking' | 'ready' | AccessProblem

// The names come from the getUserMedia page of MDN.
export function readAccessProblem(error: unknown): AccessProblem {
  if (error instanceof Error == false) {
    return 'unsupported'
  }

  switch (error.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'refused'

    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'missing'

    case 'NotReadableError':
    case 'AbortError':
      return 'busy'

    default:
      return 'unsupported'
  }
}
