// The one switch for selling lifetime access. Paste the public checkout link
// from Polar here (it looks like https://buy.polar.sh/polar_cl_...) and every
// page offers to buy. While it is empty, nothing can be bought anywhere.
export const CHECKOUT_LINK: string =
  'https://buy.polar.sh/polar_cl_5rLsfUmvydVD1IyGojuw52gXJLYJhbWOhn0pR16EORq'

export const isOnSale = CHECKOUT_LINK != ''
