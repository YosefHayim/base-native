import type { SharedWords } from '../design/language'
import type { LastActiveWords } from './signed-in-devices-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    signedInDevices: SignedInDevicesWords
  }
}

export interface SignedInDevicesWords
  extends LastActiveWords,
    Pick<SharedWords, 'cancel' | 'loading' | 'tryAgain'> {
  title: string
  thisDevice: string
  signOut: string
  signedOut: string
  question: (device: string) => string
  // What happens after a yes.
  warning: string
  notSignedOut: string
  signOutOthers: string
  othersQuestion: (count: number) => string
  othersNotSignedOut: string
  // Under the last device, because a phone company can be in another city.
  placeNote: string
  // The app didn't say which one this is, or it is not in the list.
  thisDeviceUnknown: string
  unknownPlace: string
  noOthers: string
  empty: string
  failed: string
  signedOutDevice: (device: string) => string
  othersSignedOut: string
}

export const englishSignedInDevicesWords = {
  title: 'Signed-in devices',
  thisDevice: 'This device',
  signOut: 'Sign out',
  signedOut: 'Signed out',
  question(device: string) {
    return `Sign out ${device}?`
  },
  warning: 'To come back, somebody has to sign in there again.',
  notSignedOut:
    'It is not signed out yet. Check your connection and try again.',
  signOutOthers: 'Sign out all other devices',
  othersQuestion(count: number) {
    if (count == 1) {
      return 'Sign out 1 other device?'
    }

    return `Sign out ${count} other devices?`
  },
  othersNotSignedOut:
    'Some devices may still be signed in. Check your connection and try again.',
  placeNote: 'Places come from the internet connection, so they can be wrong.',
  thisDeviceUnknown:
    "We can't tell which of these you are using now. Look twice before you sign one out.",
  unknownPlace: 'Unknown place',
  noOthers: 'You are not signed in anywhere else',
  empty: 'No devices to show',
  failed: 'Your devices did not load',
  activeNow: 'Active now',
  minutesAgo(minutes: number) {
    return `Active ${minutes} minutes ago`
  },
  hoursAgo(hours: number) {
    if (hours == 1) {
      return 'Active 1 hour ago'
    }

    return `Active ${hours} hours ago`
  },
  // The day is yesterday, Monday or December 3.
  lastActive(day: string) {
    return `Last active: ${day}`
  },
  yesterday: 'yesterday',
  unknownTime: 'Last active: unknown',
  // Only heard, with a screen reader.
  signedOutDevice(device: string) {
    return `${device} is signed out`
  },
  othersSignedOut: 'All other devices are signed out',
}
