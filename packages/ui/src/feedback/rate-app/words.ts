import type { MobileAppStore } from '../../buttons/mobile-app-store-registry'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    rateApp: RateAppWords
  }
}

export interface RateAppWords {
  title: (appName: string) => string
  rateInAppStore: string
  rateOnGooglePlay: string
  rateInGalaxyStore: string
  rateInAppGallery: string
  rateNote: string
  writeToUs: string
  writeNote: string
  storeFailed: string
}

export const englishRateAppWords = {
  title: function writeTitle(appName: string) {
    return `Rate ${appName} or write to us`
  },
  rateInAppStore: 'Rate in the App Store',
  rateOnGooglePlay: 'Rate on Google Play',
  rateInGalaxyStore: 'Rate in the Galaxy Store',
  rateInAppGallery: 'Rate in AppGallery',
  rateNote: 'Everybody can read it',
  writeToUs: 'Write to us',
  writeNote: 'Only our team reads it',
  storeFailed: 'The store didn’t open. Check your connection and try again.',
}

export function pickRateLabel(store: MobileAppStore, words: RateAppWords) {
  switch (store) {
    case 'apple-app-store':
      return words.rateInAppStore

    case 'google-play':
      return words.rateOnGooglePlay

    case 'samsung-galaxy-store':
      return words.rateInGalaxyStore

    case 'huawei-appgallery':
      return words.rateInAppGallery
  }
}
