// The ways to sign in, each with its words and its logo. How they look is in
// other-ways-to-sign-in.tsx. A new way gets one line in each of the two lists, and
// a new company one in apps/preview/build-steps/sign-in-logos.ts too.
import type { StyleProp, ViewStyle } from 'react-native'
import { SvgXml } from 'react-native-svg'

import { useDesign } from '../design/design-provider'
import { useWords } from '../hooks/use-words'
import { FingerprintIcon } from '../icons/single/fingerprint-glyph'
import { MailIcon } from '../icons/single/mail-glyph'
import { PhoneIcon } from '../icons/single/phone-glyph'
import { SIGN_IN_LOGOS } from './sign-in-logos'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    screenOtherWays: OtherWaysWords
  }
}

const englishWords = {
  or: 'or',
  apple: 'Continue with Apple',
  google: 'Continue with Google',
  passkey: 'Use a passkey',
  'email-link': 'Email me a link',
  phone: 'Text me a code',
  github: 'Continue with GitHub',
  gitlab: 'Continue with GitLab',
  microsoft: 'Continue with Microsoft',
  facebook: 'Continue with Facebook',
  linkedin: 'Continue with LinkedIn',
  discord: 'Continue with Discord',
  slack: 'Continue with Slack',
  spotify: 'Continue with Spotify',
  twitch: 'Continue with Twitch',
  tiktok: 'Continue with TikTok',
  x: 'Continue with X',
}

export type WayToSignIn = Exclude<keyof typeof englishWords, 'or'>

export interface OtherWaysWords extends Record<WayToSignIn, string> {
  or: string
}

const LOGOS: Record<
  WayToSignIn,
  keyof typeof SIGN_IN_LOGOS | 'fingerprint' | 'mail' | 'telephone'
> = {
  apple: 'apple',
  google: 'google',
  passkey: 'fingerprint',
  'email-link': 'mail',
  phone: 'telephone',
  github: 'github',
  gitlab: 'gitlab',
  microsoft: 'microsoft',
  facebook: 'facebook',
  linkedin: 'linkedin',
  discord: 'discord',
  slack: 'slack',
  spotify: 'spotify',
  twitch: 'twitch',
  tiktok: 'tiktok',
  // The logo kept under the old name is the X.
  x: 'twitter',
}

export interface OtherWaysProps {
  // Shown in this order. An iPhone app that offers another company's login must
  // also offer an equal one that keeps the email private, such as Apple:
  // App Store guideline 4.8.
  ways?: readonly WayToSignIn[] | undefined
  onSignInWith?: ((way: WayToSignIn) => void) | undefined
  // The words the screen was given. They win over the app's.
  words?: Partial<OtherWaysWords> | undefined
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function useOtherWaysWords(passedWords: OtherWaysProps['words']) {
  return useWords('screenOtherWays', englishWords, passedWords)
}

export function WayLogo({ way }: { way: WayToSignIn }) {
  const design = useDesign()
  const logo = LOGOS[way]

  if (logo == 'fingerprint') {
    return <FingerprintIcon color={design.foreground} height={20} width={20} />
  }

  if (logo == 'mail') {
    return <MailIcon color={design.foreground} height={20} width={20} />
  }

  if (logo == 'telephone') {
    return <PhoneIcon color={design.foreground} height={20} width={20} />
  }

  const drawing = SIGN_IN_LOGOS[logo]

  // Google's G fills its box, so it is drawn a little smaller.
  if (logo == 'google') {
    return (
      <SvgXml fill={design.foreground} height={18} width={18} xml={drawing} />
    )
  }

  return (
    <SvgXml fill={design.foreground} height={20} width={20} xml={drawing} />
  )
}
