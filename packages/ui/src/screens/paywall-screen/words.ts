import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { PaywallPaymentWords } from '../payment-line/parts'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    paywallScreen: PaywallWords
  }
}

// Words in braces become the real number, price or period.
export interface PaywallWords
  extends PaywallPaymentWords,
    Pick<SharedWords, 'close' | 'today'> {
  perWeek: string
  perMonth: string
  perYear: string
  startTrial: string
  subscribe: string
  // Apple asks for the price and the renewal beside the button.
  afterTrial: string
  renews: string
  restore: string
  restoring: string
  terms: string
  privacy: string
  failed: string
}

export const englishPaywallScreenWords = {
  perWeek: 'a week',
  perMonth: 'a month',
  perYear: 'a year',
  free: 'Free',
  reminder: "{date}: we'll remind you",
  startTrial: 'Try {days} days for free',
  subscribe: 'Subscribe',
  afterTrial: 'Then {price} {period}, until you cancel',
  renews: '{price} {period}, until you cancel',
  restore: 'Restore purchase',
  restoring: 'Looking for it…',
  terms: 'Terms',
  privacy: 'Privacy',
  failed: "That didn't go through, and nothing was charged. Try again.",
}

export function usePaywallWords(
  passedWords: Partial<PaywallWords> | undefined,
) {
  return useWords('paywallScreen', englishPaywallScreenWords, passedWords)
}
