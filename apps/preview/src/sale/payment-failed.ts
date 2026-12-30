// The thank-you page leaves this for the pricing page, in the same tab.
const FAILED_PAYMENT_KEY = 'touchmade-payment-failed'

export function leaveForPricing({ hasFailed }: { hasFailed: boolean }) {
  if (hasFailed) {
    sessionStorage.setItem(FAILED_PAYMENT_KEY, 'yes')
  }

  window.location.replace('/pricing')
}

// A second try that worked: pricing must not go on saying it didn't.
export function forgetFailedPayment() {
  sessionStorage.removeItem(FAILED_PAYMENT_KEY)
}

export function readHasPaymentFailed() {
  return sessionStorage.getItem(FAILED_PAYMENT_KEY) == 'yes'
}
