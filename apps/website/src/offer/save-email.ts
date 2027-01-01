// Where the emails are saved, such as 'https://api.touchmade.dev/offer'.
// Empty is the switch: without a server the website never shows the offer.
const OFFER_SERVER: string = ''

export type SavedAnswer = 'joined' | 'already'

export const isOfferOn = OFFER_SERVER != ''

const NEW_ON_THE_LIST = 201

// The only place that talks to the server. Without an answer it throws, and the
// ticket offers to try again.
export async function saveOfferEmail(email: string): Promise<SavedAnswer> {
  const response = await fetch(OFFER_SERVER, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })

  if (response.ok == false) {
    throw new Error(`The email was not saved: ${response.status}.`)
  }

  if (response.status == NEW_ON_THE_LIST) {
    return 'joined'
  }

  return 'already'
}
