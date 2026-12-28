import copy from './account.json'
import { hasTeam } from './account-rules'
import type { AccountScreen } from './account-steps'
import type { AccountServer } from './use-account'

const { hints } = copy

interface HintQuestion {
  screen: AccountScreen | undefined
  server: AccountServer
  // The recovery codes are on the screen.
  hasOpenCodes: boolean
}

// What a visitor needs to go on from this screen. A password that somebody typed
// never stands here.
export function writeHint({ screen, server, hasOpenCodes }: HintQuestion) {
  switch (screen?.name) {
    case 'welcome':
      return hints.welcome

    case 'sign-up':
      return hints.signUp

    case 'sign-in':
      return writeSignInHint(screen.email, server)

    case 'forgot-password':
      return hints.forgotPassword

    case 'email-code':
      if (server.isCodeClosed) {
        return hints.emailCodeClosed
      }

      return hints.emailCode.replace('{code}', server.emailCode)

    case 'new-password':
      return hints.newPassword

    case 'two-factor':
      if (hasOpenCodes) {
        return hints.secondStepCodes
      }

      return hints.secondStep.replace('{code}', copy.secondStep.code)

    case 'questions':
      return hints.questions

    case 'notifications':
      if (server.member.notifications == 'refused') {
        return hints.notificationsOff
      }

      return hints.notifications

    case 'phone-settings':
      return hints.phoneSettings

    case 'privacy':
      return hints.privacy

    case 'home':
      if (hasTeam(server.member)) {
        return hints.home
      }

      return hints.emptyHome

    case 'invite':
      return hints.invite

    case 'settings':
      return hints.settings

    case 'unlock':
      return hints.unlock.replace('{pin}', copy.pin)

    case 'pin':
      if (server.isPinClosed) {
        return hints.pinClosed
      }

      return hints.pin.replace('{pin}', copy.pin)

    case 'legal':
      return hints.legal

    default:
      return ''
  }
}

function writeSignInHint(shownEmail: string, server: AccountServer) {
  const { account, hasOwnPassword } = server.member

  if (server.isPasswordClosed) {
    return hints.signInClosed
  }

  if (hasOwnPassword) {
    return hints.signInWithOwnPassword
  }

  if (shownEmail == '') {
    return hints.signInAsNoa
      .replace('{email}', account.email)
      .replace('{password}', account.password)
  }

  return hints.signIn.replace('{password}', account.password)
}
