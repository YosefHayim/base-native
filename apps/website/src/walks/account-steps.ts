import copy from './account.json'
import type { AccountStart } from './account-rules'

// In the first days one screen leads to the next. Later, the same screens open
// from the app and lead back to it.
type OpenedFrom = 'first-days' | 'app'

export type AccountScreen =
  | { name: 'welcome' }
  // Signing out leaves nothing to go back to.
  | { name: 'sign-up'; hasWayBack: boolean }
  | { name: 'sign-in'; hasWayBack: boolean; email: string }
  | { name: 'forgot-password'; email: string }
  | {
      name: 'email-code'
      email: string
      leadsTo: 'first-days' | 'new-password'
    }
  | { name: 'new-password'; openedFrom: 'sign-in' | 'app' }
  | { name: 'two-factor'; openedFrom: OpenedFrom }
  | { name: 'questions' }
  | { name: 'notifications'; openedFrom: OpenedFrom }
  | { name: 'phone-settings'; openedFrom: OpenedFrom }
  | { name: 'privacy'; openedFrom: OpenedFrom }
  | { name: 'home' }
  | { name: 'invite' }
  | { name: 'settings' }
  | { name: 'unlock' }
  | { name: 'pin' }
  | { name: 'legal'; text: 'terms' | 'privacy' }

const { email } = copy.person
const welcome = { name: 'welcome' } as const
const signIn = { name: 'sign-in', hasWayBack: true, email } as const
const signUp = { name: 'sign-up', hasWayBack: true } as const

// The screen of a page, with the ones below it that people would have come from.
export function listFirstScreens(startsAt: AccountStart): AccountScreen[] {
  switch (startsAt) {
    case 'welcome':
      return [welcome]

    case 'sign-up':
      return [welcome, signUp]

    case 'sign-in':
      return [welcome, signIn]

    case 'forgot-password':
      return [welcome, signIn, { name: 'forgot-password', email }]

    case 'email-code':
      return [
        welcome,
        signUp,
        { name: 'email-code', email, leadsTo: 'first-days' },
      ]

    case 'new-password':
      return [welcome, signIn, { name: 'new-password', openedFrom: 'sign-in' }]

    case 'two-factor':
      return [{ name: 'two-factor', openedFrom: 'first-days' }]

    case 'questions':
      return [{ name: 'questions' }]

    case 'notifications':
      return [
        { name: 'questions' },
        { name: 'notifications', openedFrom: 'first-days' },
      ]

    case 'privacy':
      return [
        { name: 'questions' },
        { name: 'notifications', openedFrom: 'first-days' },
        { name: 'privacy', openedFrom: 'first-days' },
      ]

    case 'invite':
      return [{ name: 'home' }, { name: 'invite' }]

    case 'unlock':
      return [{ name: 'home' }, { name: 'unlock' }]
  }
}

const screenNames: Record<AccountScreen['name'], string> = {
  welcome: copy.screens.welcome,
  'sign-up': copy.screens.signUp,
  'sign-in': copy.screens.signIn,
  'forgot-password': copy.screens.forgotPassword,
  'email-code': copy.screens.emailCode,
  'new-password': copy.screens.newPassword,
  'two-factor': copy.screens.secondStep,
  questions: copy.screens.questions,
  notifications: copy.screens.notifications,
  'phone-settings': copy.screens.phoneSettings,
  privacy: copy.screens.privacy,
  home: copy.screens.home,
  invite: copy.screens.invite,
  settings: copy.screens.settings,
  unlock: copy.screens.unlock,
  pin: copy.screens.pin,
  legal: copy.screens.legal,
}

export function nameScreen({ name }: AccountScreen) {
  return screenNames[name]
}
