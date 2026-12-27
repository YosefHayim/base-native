// Words in braces become the real amount.
export interface CheckoutWords {
  title: string
  back: string
  loading: string
  addAddress: string
  addDelivery: string
  addPayment: string
  addressMissing: string
  deliveryMissing: string
  paymentMissing: string
  order: string
  subtotal: string
  delivery: string
  tax: string
  taxIncluded: string
  total: string
  free: string
  deliveryUnknown: string
  onePiece: string
  pieces: string
  pay: string
  // Beside the button after the total changed.
  totalBefore: string
  paying: string
  payingLine: string
  // The connection broke, so nobody knows whether it was paid.
  unsure: string
  unsureLine: string
  checkAgain: string
  notCharged: string
  // When the answer of the bank came without words.
  declined: string
  otherPayment: string
  offline: string
  offlinePay: string
  paid: string
  paidLine: string
  orderNumber: string
  arrives: string
  copyOrderNumber: string
  copied: string
  track: string
  done: string
  failedTitle: string
  failedLine: string
  failed: string
  retry: string
}

export const englishCheckoutWords: CheckoutWords = {
  title: 'Checkout',
  back: 'Back',
  loading: 'Your order is loading',
  addAddress: 'Add an address',
  addDelivery: 'Choose a delivery',
  addPayment: 'Choose how to pay',
  addressMissing: 'Say where it goes',
  deliveryMissing: 'Say how it gets there',
  paymentMissing: 'Say how you pay',
  order: 'Your order',
  subtotal: 'Subtotal',
  delivery: 'Delivery',
  tax: 'Tax',
  taxIncluded: 'Includes tax of',
  total: 'Total',
  free: 'Free',
  deliveryUnknown: 'Not known yet',
  onePiece: '1 thing',
  pieces: '{count} things',
  pay: 'Pay {amount}',
  totalBefore: 'The total was {amount} before',
  paying: 'Paying {amount}',
  payingLine: 'This takes a few seconds.',
  unsure: 'We lost the connection while you paid',
  unsureLine:
    "We're finding out whether your payment arrived. You won't pay twice.",
  checkAgain: 'Ask again',
  notCharged: 'Your payment never arrived, and nothing was charged.',
  declined: 'Your bank said no. Nothing was charged.',
  otherPayment: 'Pay another way',
  offline: "You're offline. Your order is safe.",
  offlinePay: 'You can pay as soon as you are back online.',
  paid: 'Paid. Thank you!',
  paidLine: "You'll hear from us as soon as it is on its way.",
  orderNumber: 'Order',
  arrives: 'Arrives',
  copyOrderNumber: 'Copy the order number',
  copied: 'Copied',
  track: 'Follow your order',
  done: 'Done',
  failedTitle: "Your order didn't load",
  failedLine: 'Check your connection and try again.',
  failed: "That didn't work. Check your connection and try again.",
  retry: 'Try again',
}
