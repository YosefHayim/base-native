// Words in braces become the real name, number or amount.
export interface CartWords {
  title: string
  back: string
  loading: string
  // Buttons on a thing. A screen reader says them with {title}.
  less: string
  more: string
  remove: string
  removeNamed: string
  saveForLater: string
  saveNamed: string
  moveToCart: string
  moveNamed: string
  removed: string
  undo: string
  undoNamed: string
  // What changed since it was put in.
  soldOut: string
  soldOutLine: string
  fewerLeft: string
  allThereAre: string
  cheaperNow: string
  dearerNow: string
  savedTitle: string
  // The way to free delivery.
  untilFree: string
  freeNow: string
  subtotal: string
  delivery: string
  free: string
  deliveryUnknown: string
  total: string
  addCoupon: string
  coupon: string
  applyCoupon: string
  removeCoupon: string
  // When a change of the cart lost the coupon, and the app said no reason.
  couponRefused: string
  // On the coupon, and next to the total, while nobody could ask about it.
  couponUnchecked: string
  totalUnchecked: string
  checkCoupon: string
  checkOut: string
  nothingToBuy: string
  failed: string
  offline: string
  offlineCheckout: string
  emptyTitle: string
  emptyLine: string
  shop: string
  failedTitle: string
  failedLine: string
  retry: string
}

export const englishCartWords: CartWords = {
  title: 'Cart',
  back: 'Back',
  loading: 'Your cart is loading',
  less: 'One less: {title}',
  more: 'One more: {title}',
  remove: 'Remove',
  removeNamed: 'Remove {title}',
  saveForLater: 'Save for later',
  saveNamed: 'Save for later: {title}',
  moveToCart: 'Move to cart',
  moveNamed: 'Move to cart: {title}',
  removed: '{title} removed',
  undo: 'Undo',
  undoNamed: 'Put {title} back',
  soldOut: 'Sold out',
  soldOutLine: "Sold out meanwhile. It isn't in the total.",
  fewerLeft: 'Only {count} left. You had {wanted}.',
  allThereAre: "That's all there are",
  cheaperNow: '{amount} less than when you added it',
  dearerNow: '{amount} more than when you added it',
  savedTitle: 'Saved for later',
  untilFree: '{amount} more and delivery is free',
  freeNow: 'Delivery is free',
  subtotal: 'Subtotal',
  delivery: 'Delivery',
  free: 'Free',
  deliveryUnknown: 'Next step',
  total: 'Total',
  addCoupon: 'Add a coupon',
  coupon: 'Coupon code',
  applyCoupon: 'Apply',
  removeCoupon: 'Remove',
  couponRefused: "Your coupon doesn't fit this cart any more.",
  couponUnchecked: 'Not checked yet',
  totalUnchecked: "We couldn't check your coupon, so this total isn't final.",
  checkCoupon: 'Check the coupon again',
  checkOut: 'Check out',
  nothingToBuy: 'Everything in here is sold out or saved for later.',
  failed: "That didn't work. Check your connection and try again.",
  offline: "You're offline. Your cart is safe.",
  offlineCheckout: 'You can check out as soon as you are back online.',
  emptyTitle: 'Nothing in here yet',
  emptyLine: 'What you add waits here for you.',
  shop: 'Look around',
  failedTitle: "Your cart didn't load",
  failedLine: 'Nothing in it is lost.',
  retry: 'Try again',
}
