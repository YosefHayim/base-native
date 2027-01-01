import pricing from '@/copy/pricing.json'

import words from './words.json'

export function readPricingQuestions(isOnSale: boolean) {
  if (isOnSale == false) {
    return pricing.questions
  }

  return pricing.questions.map(function answerForSale(entry) {
    if (entry.question == 'When can I buy it?') {
      return { ...entry, answer: words.pricingWhenAnswer }
    }

    return entry
  })
}
