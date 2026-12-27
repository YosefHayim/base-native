import { describe, expect, test } from 'vitest'

import { suggestEmail } from './email-typo'

function offersTheAddressThatWasMeant() {
  expect(suggestEmail('anna@gmial.com')).toBe('anna@gmail.com')
  expect(suggestEmail('Anna.L@Outlook.con ')).toBe('Anna.L@outlook.com')
}

function staysQuietWhileTheAddressIsBeingTyped() {
  const address = 'anna@gmail.com'

  for (const position of address.split('').keys()) {
    const typedSoFar = address.slice(0, position + 1)

    expect(suggestEmail(typedSoFar)).toBeNull()
  }
}

function leavesOtherCompaniesAlone() {
  expect(suggestEmail('anna@lindholm.se')).toBeNull()
  expect(suggestEmail('@gmial.com')).toBeNull()
}

describe('a mistyped email', function describeMistypedEmail() {
  test('offers the address that was meant', offersTheAddressThatWasMeant)
  test(
    'stays quiet while a right address is being typed',
    staysQuietWhileTheAddressIsBeingTyped,
  )
  test('leaves every other domain alone', leavesOtherCompaniesAlone)
})
