import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Icon } from './icon'
import {
  englishNewPasswordScreenWords,
  type NewPasswordWords,
} from './new-password-screen-words'
import type { PasswordRule } from './password-field-strength'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import {
  describeLengthRule,
  isEveryRuleMet,
  ScreenNewPasswordField,
} from './screen-new-password-field'
import { Text } from './text'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'
import { useWords } from './use-words'

export type { NewPasswordWords } from './new-password-screen-words'

interface NewPasswordScreenProps {
  // Return nothing when it is saved, or the problem to show. With the field
  // password it stands under the password, without a field above the button.
  onSave: (typed: { password: string }) => ScreenAnswer | Promise<ScreenAnswer>
  rules?: readonly PasswordRule[]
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

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

export function NewPasswordScreen({
  onSave,
  rules,
  words: ownWords,
  picture,
  insets = NO_INSETS,
  style,
  autoFocus = true,
  onBack,
  onDone,
}: NewPasswordScreenProps) {
  const words = useWords(
    'newPasswordScreen',
    englishNewPasswordScreenWords,
    ownWords,
  )
  const looks = useLooks(describeLooks)
  const passwordField = useRef<TextInputInstance>(null)

  const [password, setPassword] = useState('')
  const [isSaved, setIsSaved] = useState(false)

  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  const passwordRules = rules ?? describeLengthRule(words.lengthRule)

  let passwordProblem: string | null = null
  let screenProblem: string | null = null

  if (problem?.field == 'password') {
    passwordProblem = problem.message
  } else if (problem != null) {
    screenProblem = problem.message
  }

  useEffect(
    function showWhereTheProblemIs() {
      if (problem == null) {
        return
      }

      if (problem.field == 'password') {
        passwordField.current?.focus()
      }

      // The other systems read a changed message by themselves.
      if (Platform.OS == 'ios') {
        AccessibilityInfo.announceForAccessibility(problem.message)
      }
    },
    [problem],
  )

  function typePassword(nextPassword: string) {
    setPassword(nextPassword)
    clearProblem()
  }

  async function askAppToSave() {
    const foundProblem = await onSave({ password })

    if (foundProblem == null) {
      setIsSaved(true)
      AccessibilityInfo.announceForAccessibility(words.savedTitle)
    }

    return foundProblem
  }

  function savePassword() {
    if (password == '') {
      setProblem({ field: 'password', message: words.passwordMissing })
      return
    }

    if (isEveryRuleMet(password, passwordRules) == false) {
      setProblem({ field: 'password', message: words.passwordWeak })
      return
    }

    send(askAppToSave)
  }

  if (isSaved) {
    return (
      <ScreenFrame
        footer={
          onDone != null && <ScreenButton label={words.goOn} onPress={onDone} />
        }
        insets={insets}
        picture={<SavedSign />}
        style={style}
        title={words.savedTitle}
      >
        <Text accessibilityLiveRegion="polite" style={looks.savedLine}>
          {words.savedLine}
        </Text>
      </ScreenFrame>
    )
  }

  return (
    <ScreenFrame
      backLabel={words.back}
      footer={
        <View>
          <View accessibilityLiveRegion="polite">
            {screenProblem != null && (
              <Text style={looks.problem}>{screenProblem}</Text>
            )}
          </View>

          <ScreenButton
            isWaiting={isSending}
            label={words.save}
            onPress={savePassword}
          />
        </View>
      }
      insets={insets}
      line={words.line}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <ScreenNewPasswordField
        autoFocus={autoFocus}
        label={words.password}
        password={password}
        problem={passwordProblem}
        ref={passwordField}
        rules={passwordRules}
        words={ownWords}
        onChangePassword={typePassword}
        onSubmit={savePassword}
      />
    </ScreenFrame>
  )
}

function SavedSign() {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.savedSign}>
      <Icon
        color={design.primaryForeground}
        height={28}
        name="check"
        strokeWidth={2}
        width={28}
      />
    </View>
  )
}

const SIGN_SIDE = 56

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    problem: {
      paddingBottom: 12,
      color: design.destructive,
      fontSize: 14,
      lineHeight: 20,
    },
    savedSign: {
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIDE / 2,
      backgroundColor: design.primary,
    },
    // Belongs to the title, so it stands closer than the parts of a form.
    savedLine: {
      marginTop: -20,
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
  })

  return looks
}

prepareLooks(describeLooks)
