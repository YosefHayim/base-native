export type CheckoutMoment =
  'idle' | 'opening' | 'open' | 'closed' | 'failed' | 'offline'

export interface CheckoutWindow {
  addEventListener: (name: 'close', listener: () => void) => void
}

// A window that never loads gives no error, so after this time we give up.
export const MOST_OPENING_MILLISECONDS = 15_000

interface CheckoutOpening {
  isOnline: boolean
  loadWindow: () => Promise<CheckoutWindow>
  removeWindow: () => void
  showMoment: (moment: CheckoutMoment) => void
}

export async function openCheckout({
  isOnline,
  loadWindow,
  removeWindow,
  showMoment,
}: CheckoutOpening) {
  if (isOnline == false) {
    showMoment('offline')

    return
  }

  showMoment('opening')

  let giveUpTimer: ReturnType<typeof setTimeout> | undefined

  const tooLate = new Promise<never>(function startTimer(_resolve, reject) {
    giveUpTimer = setTimeout(function giveUp() {
      reject(new Error('The checkout took too long to open'))
    }, MOST_OPENING_MILLISECONDS)
  })

  const loading = loadWindow()

  try {
    const checkoutWindow = await Promise.race([loading, tooLate])

    checkoutWindow.addEventListener('close', function noteClosing() {
      showMoment('closed')
    })
    showMoment('open')
  } catch {
    removeWindow()
    showMoment('failed')

    // A window that still arrives must not cover the message.
    loading.then(removeWindow, function keepFailedMessage() {})
  } finally {
    clearTimeout(giveUpTimer)
  }
}
