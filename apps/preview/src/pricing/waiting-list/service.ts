import { BACKEND_ADDRESS } from '@/backend-address'

const WRONG_FORM = 400
const UNKNOWN_CODE = 404
const TOO_MANY_TRIES = 429
const FULL_TODAY = 503

// The backend calls them apps. The newsletter is a list like every other.
export type ListName = 'booking' | 'newsletter'

export interface JoinForm {
  listName: ListName
  email: string
  // A field that people never see. Whoever fills it in is a robot, and the
  // backend saves nothing.
  robotTrap: string
}

export type JoinAnswer =
  'check-inbox' | 'wrong-email' | 'too-many' | 'full-today' | 'failed'
export type ConfirmAnswer = 'on-the-list' | 'old-link' | 'failed'
export type LeaveAnswer = 'left' | 'old-link' | 'failed'

export const waitingList = {
  // The backend never tells whether an address was on the list already.
  async join({ listName, email, robotTrap }: JoinForm): Promise<JoinAnswer> {
    const status = await send('/waiting-list', {
      email: email.trim(),
      appName: listName,
      robotTrap,
    })

    if (status == WRONG_FORM) {
      return 'wrong-email'
    }

    if (status == TOO_MANY_TRIES) {
      return 'too-many'
    }

    if (status == FULL_TODAY) {
      return 'full-today'
    }

    if (isSuccess(status)) {
      return 'check-inbox'
    }

    return 'failed'
  },

  async confirm(confirmCode: string): Promise<ConfirmAnswer> {
    const status = await send('/waiting-list/confirm', { confirmCode })

    if (status == WRONG_FORM || status == UNKNOWN_CODE) {
      return 'old-link'
    }

    if (isSuccess(status)) {
      return 'on-the-list'
    }

    return 'failed'
  },

  async leave(confirmCode: string): Promise<LeaveAnswer> {
    const status = await send('/waiting-list/leave', { confirmCode })

    if (status == WRONG_FORM) {
      return 'old-link'
    }

    if (isSuccess(status)) {
      return 'left'
    }

    return 'failed'
  },
}

const NO_ANSWER = 0
const LONGEST_WAIT_MILLISECONDS = 10_000

async function send(path: string, form: Record<string, string>) {
  try {
    const response = await fetch(`${BACKEND_ADDRESS}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
      signal: AbortSignal.timeout(LONGEST_WAIT_MILLISECONDS),
    })

    return response.status
  } catch (error) {
    // No connection, or no answer in time. The visitor can try again.
    console.warn({ error })

    return NO_ANSWER
  }
}

function isSuccess(status: number) {
  return status >= 200 && status < 300
}
