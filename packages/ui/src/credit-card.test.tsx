import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { CreditCard } from './credit-card'

async function showsTheCardWords() {
  const view = await render(
    <CreditCard
      company="North Bank"
      expiry="08/29"
      holder="Ada Lovelace"
      lastDigits="4242"
    />,
  )

  expect(view.getByText('North Bank')).toBeTruthy()
  expect(view.getByText('4242')).toBeTruthy()
  expect(view.getByText('Ada Lovelace')).toBeTruthy()
  expect(view.getByText('08/29')).toBeTruthy()
}

describe('CreditCard', function describeCreditCard() {
  test('shows the card words', showsTheCardWords)
})
