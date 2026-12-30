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
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import type { PasswordRule } from '../fields/password-field-strength'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { CheckIcon } from '../icons/single/check-glyph'
import { Text } from '../words-and-labels/text'
import {
  englishNewPasswordScreenWords,
  type NewPasswordWords,
} from './new-password-screen-words'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import {
  describeLengthRule,
  isEveryRuleMet,
  ScreenNewPasswordField,
} from './screen-new-password-field'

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

export function NewPasswordScreen({
  onSave,
  rules,
  words: passedWords,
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
    passedWords,
  )
  const styles = useStyles(createStyles)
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
        line={words.savedLine}
        picture={<SavedSign />}
        placement="middle"
        style={style}
        title={words.savedTitle}
      >
        <Announcement words={`${words.savedTitle}. ${words.savedLine}`} />
      </ScreenFrame>
    )
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <View>
          <View accessibilityLiveRegion="polite">
            {screenProblem != null && (
              <Text style={styles.problem}>{screenProblem}</Text>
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
        words={passedWords}
        onChangePassword={typePassword}
        onSubmit={savePassword}
      />
    </ScreenFrame>
  )
}

function SavedSign() {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <View style={styles.savedSign}>
      <CheckIcon
        color={design.primaryForeground}
        height={28}
        strokeWidth={2}
        width={28}
      />
    </View>
  )
}

const SIGN_SIDE = 56

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    problem: {
      paddingBottom: 12,
      color: design.destructiveInk,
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
  })

  return styles
}

prepareStyles(createStyles)
