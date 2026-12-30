// The thank-you page leaves this for the pricing page, in the same tab.
const FAILED_PAYMENT_KEY = 'touchmade-payment-failed'

export function leaveForPricing({ hasFailed }: { hasFailed: boolean }) {
  if (hasFailed) {
    sessionStorage.setItem(FAILED_PAYMENT_KEY, 'yes')
  }

  window.location.replace('/pricing')
}

export function readHasPaymentFailed() {
  return sessionStorage.getItem(FAILED_PAYMENT_KEY) == 'yes'
}
