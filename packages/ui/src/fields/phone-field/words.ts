// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    phoneField: PhoneFieldWords
  }
}

export interface PhoneFieldWords {
  searchCountries: string
  noCountryFound: string
  country: string
  closeList: string
}

export const englishPhoneFieldWords = {
  searchCountries: 'Search countries',
  noCountryFound: 'No country found',
  // Only heard, with a screen reader.
  country: 'Country',
  closeList: 'Close the list',
}
