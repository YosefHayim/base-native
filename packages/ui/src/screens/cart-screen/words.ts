import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    cartScreen: CartWords
  }
}

// Words in braces become the real name, number or amount.
export interface CartWords
  extends Pick<SharedWords, 'back' | 'tryAgain' | 'undo'> {
  title: string
  cartLoading: string
  cartLoaded: string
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
}

export const englishCartScreenWords = {
  title: 'Cart',
  remove: 'Remove',
  saveForLater: 'Save for later',
  moveToCart: 'Move to cart',
  removed: '{title} removed',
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
  // Only heard, with a screen reader.
  cartLoading: 'Your cart is loading',
  cartLoaded: 'Your cart is here',
  less: 'One less: {title}',
  more: 'One more: {title}',
  removeCoupon: 'Remove {code}',
  removeNamed: 'Remove {title}',
  saveNamed: 'Save for later: {title}',
  moveNamed: 'Move to cart: {title}',
  undoNamed: 'Put {title} back',
}

export function useCartWords(passedWords: Partial<CartWords> | undefined) {
  return useWords('cartScreen', englishCartScreenWords, passedWords)
}
