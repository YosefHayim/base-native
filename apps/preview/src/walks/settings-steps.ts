import copy from './settings.json'

export type SettingsWalkScreen =
  | { name: 'settings' }
  | { name: 'profile' }
  | { name: 'portrait' }
  | { name: 'edit-profile' }
  | { name: 'firing'; firingId: string }
  | { name: 'notifications' }
  | { name: 'notice'; notificationId: string }
  | { name: 'privacy' }
  | { name: 'legal'; text: 'terms' | 'privacy' }
  | { name: 'help' }
  | { name: 'feedback'; startsWith: string }
  | { name: 'invite' }
  | { name: 'password' }
  | { name: 'paywall' }
  | { name: 'plan' }
  | { name: 'delete-account' }
  | { name: 'sign-in' }

export type SettingsStart =
  | 'settings'
  | 'profile'
  | 'edit-profile'
  | 'notifications'
  | 'legal'
  | 'help'
  | 'feedback'
  | 'paywall'
  | 'delete-account'

const settings = { name: 'settings' } as const

// The screen of a page, with the ones below it that people would have come from.
export function listFirstScreens(
  startsAt: SettingsStart,
): SettingsWalkScreen[] {
  switch (startsAt) {
    case 'settings':
      return [settings]

    case 'edit-profile':
      return [settings, { name: 'profile' }, { name: 'edit-profile' }]

    case 'legal':
      return [settings, { name: 'legal', text: 'terms' }]

    case 'feedback':
      return [settings, { name: 'feedback', startsWith: '' }]

    default:
      return [settings, { name: startsAt }]
  }
}

const screenNames: Record<SettingsWalkScreen['name'], string> = {
  settings: copy.screens.settings,
  profile: copy.screens.profile,
  portrait: copy.screens.portrait,
  'edit-profile': copy.screens.editProfile,
  firing: copy.screens.firing,
  notifications: copy.screens.notifications,
  notice: copy.screens.notice,
  privacy: copy.screens.privacy,
  legal: copy.screens.legal,
  help: copy.screens.help,
  feedback: copy.screens.feedback,
  invite: copy.screens.invite,
  password: copy.screens.password,
  paywall: copy.screens.paywall,
  plan: copy.screens.plan,
  'delete-account': copy.screens.deleteAccount,
  'sign-in': copy.screens.signIn,
}

export function nameScreen({ name }: SettingsWalkScreen) {
  return screenNames[name]
}

const { hints } = copy

const screenHints: Record<SettingsWalkScreen['name'], string> = {
  settings: hints.settings,
  profile: hints.profile,
  portrait: hints.portrait,
  'edit-profile': hints.editProfile,
  firing: hints.firing,
  notifications: hints.notifications,
  notice: hints.notice,
  privacy: hints.privacy,
  legal: hints.legal,
  help: hints.help,
  feedback: hints.feedbackEmpty,
  invite: hints.invite,
  password: hints.password,
  paywall: hints.paywall,
  plan: hints.plan,
  'delete-account': hints.deleteAccount,
  'sign-in': hints.signIn,
}

// What a visitor can try on this screen.
export function writeHint(
  screen: SettingsWalkScreen | undefined,
  hasPlus: boolean,
) {
  if (screen == null) {
    return ''
  }

  if (screen.name == 'firing' && hasPlus) {
    return hints.firingWithPlus
  }

  if (screen.name == 'feedback' && screen.startsWith != '') {
    return hints.feedback
  }

  return screenHints[screen.name]
}
