// The page's own first script moves the id from the address to here, so it
// never reaches visitor statistics. add-redirects-and-search-tags.mjs writes
// that script.
export const CHECKOUT_ID_KEY = 'touchmade-checkout-id'

// A uuid is five groups of hexadecimal digits of these lengths.
const GROUP_LENGTHS = '8,4,4,4,12'
const HEXADECIMAL_DIGITS = '0123456789abcdefABCDEF'

export function isCheckoutId(text: string) {
  const groups = text.split('-')
  const lengths = groups.map(function measure(group) {
    return group.length
  })
  const digits = [...groups.join('')]

  return (
    lengths.join() == GROUP_LENGTHS &&
    digits.every(function isHexadecimal(digit) {
      return HEXADECIMAL_DIGITS.includes(digit)
    })
  )
}

export function readCheckoutId() {
  const address = new URL(window.location.href)
  const idInAddress = address.searchParams.get('checkout_id')

  return idInAddress ?? sessionStorage.getItem(CHECKOUT_ID_KEY) ?? ''
}
