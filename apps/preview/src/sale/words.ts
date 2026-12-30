import pricing from '@/copy/pricing.json'
import website from '@/en.json'
import frontPage from '@/front-page/words.json'

import words from './words.json'

export function readFooterNewsLine(isOnSale: boolean) {
  if (isOnSale) {
    return words.footerNewsLine
  }

  return website.footerNewsLine
}

export function readFrontQuestions(isOnSale: boolean) {
  const { list } = frontPage.questions

  if (isOnSale == false) {
    return list
  }

  return list.map(function answerForSale(entry) {
    if (entry.question == 'Is it really free?') {
      return { ...entry, answer: words.frontFreeAnswer }
    }

    return entry
  })
}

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
