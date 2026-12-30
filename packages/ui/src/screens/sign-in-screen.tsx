import { type ReactNode, useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { OtherWaysToSignIn } from './other-ways-to-sign-in'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenPage } from './screen-page'
import { SignInForm } from './sign-in-form'
import type { SignInFormProps } from './sign-in-form-parts'
import { type SignInWords, useSignInWords } from './sign-in-screen-words'
import { SignUpLink } from './sign-up-link'

export type { SignInWords } from './sign-in-screen-words'

interface SignInScreenProps {
  defaultEmail?: string
  words?: Partial<SignInWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onSignIn: SignInFormProps['onSignIn']
  onForgotPassword?: SignInFormProps['onForgotPassword']
  onSignUp?: (() => void) | undefined
  onApple?: (() => void) | undefined
  onGoogle?: (() => void) | undefined
  onPasskey?: (() => void) | undefined
  onBack?: (() => void) | undefined
}

export function SignInScreen({
  defaultEmail = '',
  words: passedWords,
  picture,
  insets = NO_INSETS,
  style,
  onSignIn,
  onForgotPassword,
  onSignUp,
  onApple,
  onGoogle,
  onPasskey,
  onBack,
}: SignInScreenProps) {
  const words = useSignInWords(passedWords)
  // While the form sends, the other ways wait too.
  const [isSending, setIsSending] = useState(false)

  // Each line below is one area. To take an area out, delete it.
  return (
    <ScreenPage
      words={{ back: words.back }}
      title={words.title}
      picture={picture}
      insets={insets}
      style={style}
      onBack={onBack}
    >
      <SignInForm
        defaultEmail={defaultEmail}
        words={passedWords}
        onSignIn={onSignIn}
        onForgotPassword={onForgotPassword}
        onSendingChange={setIsSending}
      />

      <OtherWaysToSignIn
        disabled={isSending}
        words={passedWords}
        onApple={onApple}
        onGoogle={onGoogle}
        onPasskey={onPasskey}
      />

      <SignUpLink words={passedWords} insets={insets} onPress={onSignUp} />
    </ScreenPage>
  )
}
