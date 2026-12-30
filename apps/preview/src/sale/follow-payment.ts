import { BACKEND_ADDRESS } from '@/backend-address'

// Growing pauses, one minute together.
const PAUSES_SECONDS = [1, 2, 3, 5, 8, 10, 15, 16]
const LONGEST_ANSWER_MILLISECONDS = 8000

export type CheckoutAnswer = 'paid' | 'waiting' | 'unreachable'
export type PaymentEnd = 'paid' | 'unconfirmed' | 'unreachable'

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
      return 'waiting'
    }

    if (response.ok == false) {
      return 'unreachable'
    }

    const answer: unknown = await response.json()
    const isPaid = JSON.stringify(answer) == '{"status":"paid"}'

    if (isPaid) {
      return 'paid'
    }

    return 'waiting'
  } catch {
    return 'unreachable'
  }
}

interface PaymentQuestions {
  ask: () => Promise<CheckoutAnswer>
  wait: (milliseconds: number) => Promise<void>
}

export async function followPayment({
  ask,
  wait,
}: PaymentQuestions): Promise<PaymentEnd> {
  let answer = await ask()

  for (const pauseSeconds of PAUSES_SECONDS) {
    if (answer == 'paid') {
      break
    }

    await wait(pauseSeconds * 1000)
    answer = await ask()
  }

  if (answer == 'waiting') {
    return 'unconfirmed'
  }

  return answer
}
