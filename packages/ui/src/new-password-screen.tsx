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
import { Icon } from './icon'
import type { PasswordRule } from './password-field-strength'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import {
  describeLengthRule,
  isEveryRuleMet,
  type NewPasswordFieldWords,
  newPasswordFieldWords,
  ScreenNewPasswordField,
} from './screen-new-password-field'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'

export interface NewPasswordWords extends NewPasswordFieldWords {
  back: string
  title: string
  line: string
  lengthRule: string
  save: string
  passwordMissing: string
  passwordWeak: string
  failed: string
  savedTitle: string
  savedLine: string
  done: string
}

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

const DEFAULT_WORDS: NewPasswordWords = {
  ...newPasswordFieldWords,
  back: 'Back',
  title: 'Choose a new password',
  line: 'Three or four words make a strong one.',
  password: 'New password',
  lengthRule: 'At least 8 characters',
  save: 'Save password',
  passwordMissing: 'Type a new password',
  passwordWeak: 'This password needs a little more',
  failed: "We couldn't save it. Check your connection and try again.",
  savedTitle: 'Password changed',
  savedLine: 'Use the new one the next time you sign in.',
  done: 'Continue',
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
  const words = { ...DEFAULT_WORDS, ...ownWords }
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
          onDone != null && <ScreenButton label={words.done} onPress={onDone} />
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
        password={password}
        problem={passwordProblem}
        ref={passwordField}
        rules={passwordRules}
        words={words}
        onChangePassword={typePassword}
        onSubmit={savePassword}
      />
    </ScreenFrame>
  )
}

function SavedSign() {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.savedSign}>
      <Icon
        color={theme.primaryForeground}
        height={28}
        name="check"
        strokeWidth={2}
        width={28}
      />
    </View>
  )
}

const SIGN_SIDE = 56

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    problem: {
      paddingBottom: 12,
      color: theme.destructive,
      fontSize: 14,
      lineHeight: 20,
    },
    savedSign: {
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIDE / 2,
      backgroundColor: theme.primary,
    },
    // Belongs to the title, so it stands closer than the parts of a form.
    savedLine: {
      marginTop: -20,
      color: theme.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
  })

  return looks
}

prepareLooks(describeLooks)
