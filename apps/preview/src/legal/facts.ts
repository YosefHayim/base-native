// The one place for what several pages say, so two pages never disagree.
export const legalFacts = {
  sellerName: 'Yosef Hayim Sabag',
  sellerCountry: 'Israel',
  // The street, number and city of the office. While it is empty the pages leave
  // it out. The law asks for it before the first sale.
  officeAddress: '',
  email: 'info@touchmade.dev',
  polarEmail: 'support@polar.sh',
  refundDays: 14,
  // The longest that sending the money back may take in Europe and in Israel.
  payBackDays: 14,
  // It goes up later. The later price is not decided, so none is named.
  launchPrice: '$29.99',
}

export function writeFacts(text: string) {
  return text
    .replaceAll('{email}', legalFacts.email)
    .replaceAll('{polarEmail}', legalFacts.polarEmail)
    .replaceAll('{refundDays}', `${legalFacts.refundDays}`)
    .replaceAll('{payBackDays}', `${legalFacts.payBackDays}`)
    .replaceAll('{launchPrice}', legalFacts.launchPrice)
}
