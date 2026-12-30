import { BACKEND_ADDRESS } from '@/backend-address'

// Growing pauses first, then a long one for as long as the page stays open.
const FIRST_PAUSES_SECONDS = [1, 2, 3, 4, 5, 8, 10, 15]
const LONG_PAUSE_SECONDS = 30
// A message from Polar can be late, so "none" is not believed at once.
const GRACE_SECONDS = 10
const SECONDS_UNTIL_SLOW = 60
const LONGEST_ANSWER_MILLISECONDS = 8000

export type CheckoutAnswer =
  | { status: 'paid'; firstName: string }
  | { status: 'none'; hasFailed: boolean }
  | { status: 'confirming' }
  | { status: 'unreachable' }

export type PaymentEnd = Extract<CheckoutAnswer, { status: 'paid' | 'none' }>

export type WaitingState = 'checking' | 'slow' | 'unreachable'

interface ServerAnswer {
  status?: unknown
  firstName?: unknown
  hasFailed?: unknown
}

function readServerAnswer(answer: ServerAnswer): CheckoutAnswer {
  if (answer.status == 'paid') {
    let firstName = ''

    if (typeof answer.firstName == 'string') {
      firstName = answer.firstName
    }

    return { status: 'paid', firstName }
  }

  if (answer.status == 'none') {
    return { status: 'none', hasFailed: answer.hasFailed == true }
  }

  return { status: 'confirming' }
}

export async function askCheckout(
  checkoutId: string,
  signal: AbortSignal,
): Promise<CheckoutAnswer> {
  const tooLong = AbortSignal.timeout(LONGEST_ANSWER_MILLISECONDS)

  try {
    const response = await fetch(
      `${BACKEND_ADDRESS}/purchases/checkouts/${checkoutId}`,
      { cache: 'no-store', signal: AbortSignal.any([signal, tooLong]) },
    )

    // Asked too often: the server is there, so ask again later.
    if (response.status == 429) {
      return { status: 'confirming' }
    }

    if (response.ok == false) {
      return { status: 'unreachable' }
    }

    return readServerAnswer(await response.json())
  } catch {
    return { status: 'unreachable' }
  }
}

interface PaymentQuestions {
  ask: () => Promise<CheckoutAnswer>
  wait: (milliseconds: number) => Promise<void>
  show: (state: WaitingState) => void
}

// Ends only with an answer: paid, or nothing was bought. Otherwise it goes on.
export async function followPayment({
  ask,
  wait,
  show,
}: PaymentQuestions): Promise<PaymentEnd> {
  let asked = 0
  let waitedSeconds = 0
  let secondsOfNone = 0

  while (true) {
    const answer = await ask()

    if (answer.status == 'paid') {
      return answer
    }

    if (answer.status == 'none' && secondsOfNone >= GRACE_SECONDS) {
      return answer
    }

    if (answer.status == 'unreachable') {
      show('unreachable')
    } else if (waitedSeconds >= SECONDS_UNTIL_SLOW) {
      show('slow')
    } else {
      show('checking')
    }

    const pauseSeconds = FIRST_PAUSES_SECONDS[asked] ?? LONG_PAUSE_SECONDS

    if (answer.status == 'none') {
      secondsOfNone += pauseSeconds
    } else {
      secondsOfNone = 0
    }

    asked += 1
    waitedSeconds += pauseSeconds
    await wait(pauseSeconds * 1000)
  }
}
