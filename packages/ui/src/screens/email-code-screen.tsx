import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { EmailCodeForm } from './email-code-form'
import type { EmailCodeFormProps } from './email-code-form-parts'
import {
  type EmailCodeWords,
  useEmailCodeWords,
} from './email-code-screen-words'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

export type { EmailCodeWords } from './email-code-screen-words'

interface EmailCodeScreenProps {
  email: string
  codeLength?: number
  onCheck: EmailCodeFormProps['onCheck']
  onResend: EmailCodeFormProps['onResend']
  resendSeconds?: number
  onChangeEmail?: () => void
  onBack?: () => void
  picture?: ReactNode
  insets?: ScreenInsets
  words?: Partial<EmailCodeWords>
  // Off when the screen stands inside another page.
  autoFocus?: boolean
  style?: StyleProp<ViewStyle>
}

export function EmailCodeScreen({
  email,
  codeLength,
  onCheck,
  onResend,
  resendSeconds,
  onChangeEmail,
  onBack,
  picture,
  insets = NO_INSETS,
  words: passedWords,
  autoFocus,
  style,
}: EmailCodeScreenProps) {
  const words = useEmailCodeWords(passedWords)

  return (
    <EmailCodeForm
      autoFocus={autoFocus}
      codeLength={codeLength}
      resendSeconds={resendSeconds}
      words={passedWords}
      onChangeEmail={onChangeEmail}
      onCheck={onCheck}
      onResend={onResend}
      placeParts={function showPage({ fields, checkButton }) {
        return (
          <ScreenFrame
            words={{ back: words.back }}
            footer={checkButton}
            insets={insets}
            line={words.line(email)}
            picture={picture}
            style={style}
            title={words.title}
            onBack={onBack}
          >
            {fields}
          </ScreenFrame>
        )
      }}
    />
  )
}
