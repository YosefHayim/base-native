import { type Ref, useEffect, useState } from 'react'
import {
  Animated,
  Pressable,
  StyleSheet,
  type TextInputInstance,
  View,
} from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import {
  type PasswordRule,
  readStrength,
  STRENGTH_PARTS,
} from '../fields/password-field/strength'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon/icon'
import { CheckIcon } from '../icons/single/check-glyph'
import { Text } from '../words-and-labels/text/text'
import { ScreenField } from './screen-field'

export interface NewPasswordFieldWords {
  showPassword: string
  hidePassword: string
  strength: string
  // From the weakest to the strongest.
  strengths: readonly [string, string, string, string]
  ruleMet: string
  ruleNotMet: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    screenNewPasswordField: NewPasswordFieldWords
  }
}

export const englishNewPasswordFieldWords = {
  strengths: ['Weak', 'Fair', 'Good', 'Strong'] as const,
  // Only heard, with a screen reader.
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  strength: 'Strength',
  ruleMet: 'done',
  ruleNotMet: 'not yet',
}

interface ScreenNewPasswordFieldProps {
  label: string
  password: string
  rules: readonly PasswordRule[]
  // The words the screen was given. They win over the app's.
  words?: Partial<NewPasswordFieldWords> | undefined
  problem: string | null
  sendingProblem?: string | null
  autoFocus?: boolean
  ref: Ref<TextInputInstance>
  onChangePassword: (typedPassword: string) => void
  onSubmit: () => void
}

const PART_NUMBERS = [1, 2, 3, 4] as const

// Length protects better than signs and digits, so it is the only rule.
export function describeLengthRule(label: string): PasswordRule[] {
  return [
    {
      id: 'length',
      label,
      check: function isLongEnough(typedPassword) {
        return typedPassword.length >= 8
      },
    },
  ]
}

export function isEveryRuleMet(
  typedPassword: string,
  rules: readonly PasswordRule[],
) {
  return rules.every(function isMet(rule) {
    return rule.check(typedPassword)
  })
}

export function ScreenNewPasswordField({
  label,
  password,
  rules,
  words: passedWords,
  problem,
  sendingProblem = null,
  autoFocus = false,
  ref,
  onChangePassword,
  onSubmit,
}: ScreenNewPasswordFieldProps) {
  const words = useWords(
    'screenNewPasswordField',
    englishNewPasswordFieldWords,
    passedWords,
  )
  const styles = useStyles(createStyles)
  const [isShown, setIsShown] = useState(false)

  function toggleShown() {
    setIsShown(!isShown)
  }

  return (
    <View style={styles.whole}>
      <ScreenField
        autoCapitalize="none"
        autoComplete="new-password"
        autoCorrect={false}
        autoFocus={autoFocus}
        end={
          <EyeButton isShown={isShown} words={words} onPress={toggleShown} />
        }
        keepsRoomForProblem
        label={label}
        problem={problem}
        ref={ref}
        returnKeyType="go"
        secureTextEntry={!isShown}
        sendingProblem={sendingProblem}
        spellCheck={false}
        submitBehavior="submit"
        textContentType="newPassword"
        value={password}
        onChangeText={onChangePassword}
        onSubmitEditing={onSubmit}
      />

      <View style={styles.under}>
        <View style={styles.rules}>
          {rules.map(function drawRule(rule) {
            const isMet = rule.check(password)

            return (
              <Rule
                isMet={isMet}
                isMissed={!isMet && problem != null}
                key={rule.id}
                label={rule.label}
                words={words}
              />
            )
          })}
        </View>

        <Strength password={password} rules={rules} words={words} />
      </View>
    </View>
  )
}

interface EyeButtonProps {
  isShown: boolean
  words: NewPasswordFieldWords
  onPress: () => void
}

function EyeButton({ isShown, words, onPress }: EyeButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  let label = words.showPassword
  let iconName: 'eye' | 'eye-off' = 'eye'

  if (isShown) {
    label = words.hidePassword
    iconName = 'eye-off'
  }

  // On the web a press would take the cursor out of the field.
  function keepCursor(event: { preventDefault: () => void }) {
    event.preventDefault()
  }

  return (
    <View onPointerDown={keepCursor}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        style={styles.eye}
        onPress={onPress}
      >
        <Icon
          color={design.mutedForeground}
          height={20}
          name={iconName}
          width={20}
        />
      </Pressable>
    </View>
  )
}

interface RuleProps {
  label: string
  isMet: boolean
  isMissed: boolean
  words: NewPasswordFieldWords
}

function Rule({ label, isMet, isMissed, words }: RuleProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const progress = useProgress(isMet)
  let spokenState = words.ruleNotMet

  if (isMet) {
    spokenState = words.ruleMet
  }

  return (
    <View
      accessibilityLabel={`${label}, ${spokenState}`}
      accessibilityRole="text"
      accessible={true}
      style={styles.rule}
    >
      <View style={[styles.ring, isMissed && styles.ringMissed]}>
        <Animated.View
          style={[
            styles.tick,
            { opacity: progress, transform: [{ scale: progress }] },
          ]}
        >
          <CheckIcon
            color={design.primaryForeground}
            height={12}
            strokeWidth={2.5}
            width={12}
          />
        </Animated.View>
      </View>

      <Text
        style={[
          styles.ruleWords,
          (isMet || isMissed) && styles.ruleWordsNoticed,
        ]}
      >
        {label}
      </Text>
    </View>
  )
}

interface StrengthProps {
  password: string
  rules: readonly PasswordRule[]
  words: NewPasswordFieldWords
}

function Strength({ password, rules, words }: StrengthProps) {
  const styles = useStyles(createStyles)
  const filledParts = readStrength({ typedPassword: password, rules })
  const strengthWord = words.strengths[filledParts - 1]

  return (
    <View
      accessibilityLabel={words.strength}
      accessibilityRole="progressbar"
      accessible={true}
      aria-valuemax={STRENGTH_PARTS}
      aria-valuemin={0}
      aria-valuenow={filledParts}
      aria-valuetext={strengthWord}
      style={styles.strength}
    >
      <Text style={styles.strengthWord}>{strengthWord}</Text>
      <View style={styles.parts}>
        {PART_NUMBERS.map(function drawPart(partNumber) {
          return <Part isFilled={partNumber <= filledParts} key={partNumber} />
        })}
      </View>
    </View>
  )
}

function Part({ isFilled }: { isFilled: boolean }) {
  const styles = useStyles(createStyles)
  const progress = useProgress(isFilled)
  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  })

  return (
    <View style={styles.part}>
      <Animated.View style={[styles.partFill, { width }]} />
    </View>
  )
}

// Moves from 0 to 1 when something becomes true, and back.
function useProgress(isOn: boolean) {
  const timeScale = useTimeScale()
  const progress = useAnimatedValue(Number(isOn))

  useEffect(
    function moveProgress() {
      const movement = Animated.timing(progress, {
        toValue: Number(isOn),
        duration: 220 * timeScale,
        useNativeDriver: false,
      })

      movement.start()

      return function stopMovement() {
        movement.stop()
      }
    },
    [isOn, progress, timeScale],
  )

  return progress
}

const RING_SIDE = 18

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // The line that stays free for a problem already parts the rules from the field.
    whole: {
      gap: 6,
    },
    eye: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      ...drawInsideRing(design.radiusLarge),
    },
    under: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 16,
    },
    rules: {
      flex: 1,
      gap: 10,
    },
    rule: {
      flexDirection: 'row',
      gap: 8,
    },
    ring: {
      width: RING_SIDE,
      height: RING_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: RING_SIDE / 2,
    },
    ringMissed: {
      borderColor: design.destructive,
    },
    tick: {
      width: RING_SIDE,
      height: RING_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: RING_SIDE / 2,
      backgroundColor: design.primary,
    },
    ruleWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 18,
    },
    ruleWordsNoticed: {
      color: design.foreground,
    },
    strength: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: 18,
    },
    strengthWord: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 18,
    },
    parts: {
      flexDirection: 'row',
      gap: 3,
    },
    part: {
      overflow: 'hidden',
      width: 16,
      height: 4,
      borderRadius: 2,
      backgroundColor: design.secondary,
    },
    partFill: {
      height: 4,
      borderRadius: 2,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
