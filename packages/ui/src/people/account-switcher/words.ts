// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    accountSwitcher: AccountSwitcherWords
  }
}

export interface AccountSwitcherWords {
  add: string
  signIn: string
  signedOut: string
  // No account is open, such as after the open one was removed.
  choose: string
  empty: string
  switchingTo: (name: string) => string
  notSwitched: (name: string) => string
  switchAccount: string
  switchedTo: (name: string) => string
  unreadElsewhere: (count: number) => string
}

export const englishAccountSwitcherWords = {
  add: 'Add an account',
  signIn: 'Sign in',
  signedOut: 'Signed out',
  choose: 'Choose an account',
  empty: 'No account yet',
  switchingTo(name: string) {
    return `Opening ${name}`
  },
  notSwitched(name: string) {
    return `${name} did not open. Try again.`
  },
  // Only heard, with a screen reader.
  switchAccount: 'Switch account',
  switchedTo(name: string) {
    return `You are in ${name} now`
  },
  unreadElsewhere(count: number) {
    return `${count} unread in other accounts`
  },
}
