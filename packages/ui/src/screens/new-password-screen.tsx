import { type ReactNode, useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { NewPasswordForm } from './new-password-form'
import type { NewPasswordFormProps } from './new-password-form-parts'
import {
  type NewPasswordWords,
  useNewPasswordWords,
} from './new-password-screen-words'
import { PasswordSaved } from './password-saved'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

export type { NewPasswordWords } from './new-password-screen-words'

interface NewPasswordScreenProps {
  // Return nothing when it is saved, or the problem to show. With the field
  // password it stands under the password, without a field above the button.
  onSave: NewPasswordFormProps['onSave']
  rules?: NewPasswordFormProps['rules']
  words?: Partial<NewPasswordWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onBack?: (() => void) | undefined
  // Off when the screen stands inside another page.
  autoFocus?: boolean
  // The button after saving. Without it, only the good news shows.
  onDone?: (() => void) | undefined
}

export function NewPasswordScreen({
  onSave,
  rules,
  words: passedWords,
  picture,
  insets = NO_INSETS,
  style,
  autoFocus,
  onBack,
  onDone,
}: NewPasswordScreenProps) {
  const words = useNewPasswordWords(passedWords)
  const [isSaved, setIsSaved] = useState(false)

  if (isSaved) {
    return (
      <PasswordSaved
        words={passedWords}
        insets={insets}
        style={style}
        onDone={onDone}
      />
    )
  }

  return (
    <NewPasswordForm
      autoFocus={autoFocus}
      rules={rules}
      words={passedWords}
      onSave={onSave}
      onSaved={function showSaved() {
        setIsSaved(true)
      }}
      placeParts={function showPage({ field, saveButton }) {
        return (
          <ScreenFrame
            words={{ back: words.back }}
            footer={saveButton}
            insets={insets}
            line={words.line}
            picture={picture}
            style={style}
            title={words.title}
            onBack={onBack}
          >
            {field}
          </ScreenFrame>
        )
      }}
    />
  )
}
