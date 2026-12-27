import { type Ref, useEffect, useState } from 'react'
import {
  Animated,
  Pressable,
  StyleSheet,
  type TextInputInstance,
  View,
} from 'react-native'
import { Icon } from './icon'
import {
  type PasswordRule,
  readStrength,
  STRENGTH_PARTS,
} from './password-field-strength'
import { ScreenField } from './screen-field'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export interface NewPasswordFieldWords {
  password: string
  showPassword: string
  hidePassword: string
  strength: string
  // From the weakest to the strongest.
  strengths: readonly [string, string, string, string]
  ruleMet: string
  ruleNotMet: string
}

interface ScreenNewPasswordFieldProps {
  password: string
  rules: readonly PasswordRule[]
  words: NewPasswordFieldWords
  problem: string | null
  autoFocus?: boolean
  ref: Ref<TextInputInstance>
  onChangePassword: (typedPassword: string) => void
  onSubmit: () => void
}

const PART_NUMBERS = [1, 2, 3, 4] as const

export const newPasswordFieldWords: NewPasswordFieldWords = {
  password: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  strength: 'Strength',
  strengths: ['Weak', 'Fair', 'Good', 'Strong'],
  ruleMet: 'done',
  ruleNotMet: 'not yet',
}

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
  password,
  rules,
  words,
  problem,
  autoFocus = false,
  ref,
  onChangePassword,
  onSubmit,
}: ScreenNewPasswordFieldProps) {
  const looks = useLooks(describeLooks)
  const [isShown, setIsShown] = useState(false)

  function toggleShown() {
    setIsShown(!isShown)
  }

  return (
    <View style={looks.whole}>
      <ScreenField
        autoCapitalize="none"
        autoComplete="new-password"
        autoCorrect={false}
        autoFocus={autoFocus}
        end={
          <EyeButton isShown={isShown} words={words} onPress={toggleShown} />
        }
        label={words.password}
        problem={problem}
        ref={ref}
        returnKeyType="go"
        secureTextEntry={!isShown}
        spellCheck={false}
        submitBehavior="submit"
        textContentType="newPassword"
        value={password}
        onChangeText={onChangePassword}
        onSubmitEditing={onSubmit}
      />

      <View style={looks.under}>
        <View style={looks.rules}>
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
  const theme = useTheme()
  const looks = useLooks(describeLooks)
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
        style={looks.eye}
        onPress={onPress}
      >
        <Icon
          color={theme.mutedForeground}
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
  const theme = useTheme()
  const looks = useLooks(describeLooks)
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
      style={looks.rule}
    >
      <View style={[looks.ring, isMissed && looks.ringMissed]}>
        <Animated.View
          style={[
            looks.tick,
            { opacity: progress, transform: [{ scale: progress }] },
          ]}
        >
          <Icon
            color={theme.primaryForeground}
            height={12}
            name="check"
            strokeWidth={2.5}
            width={12}
          />
        </Animated.View>
      </View>

      <Text
        style={[looks.ruleWords, (isMet || isMissed) && looks.ruleWordsNoticed]}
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
  const looks = useLooks(describeLooks)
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
      style={looks.strength}
    >
      <Text style={looks.strengthWord}>{strengthWord}</Text>
      <View style={looks.parts}>
        {PART_NUMBERS.map(function drawPart(partNumber) {
          return <Part isFilled={partNumber <= filledParts} key={partNumber} />
        })}
      </View>
    </View>
  )
}

function Part({ isFilled }: { isFilled: boolean }) {
  const looks = useLooks(describeLooks)
  const progress = useProgress(isFilled)
  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  })

  return (
    <View style={looks.part}>
      <Animated.View style={[looks.partFill, { width }]} />
    </View>
  )
}

// Moves from 0 to 1 when something becomes true, and back.
function useProgress(isOn: boolean) {
  const isMotionReduced = useReducedMotion()
  const [progress] = useState(function startProgress() {
    return new Animated.Value(Number(isOn))
  })

  useEffect(
    function moveProgress() {
      const movement = Animated.timing(progress, {
        toValue: Number(isOn),
        duration: pickMotionMilliseconds(isMotionReduced, 220),
        useNativeDriver: false,
      })

      movement.start()

      return function stopMovement() {
        movement.stop()
      }
    },
    [isOn, isMotionReduced, progress],
  )

  return progress
}

const RING_SIDE = 18

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    whole: {
      gap: 12,
    },
    eye: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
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
      borderColor: theme.input,
      borderRadius: RING_SIDE / 2,
    },
    ringMissed: {
      borderColor: theme.destructive,
    },
    tick: {
      width: RING_SIDE,
      height: RING_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: RING_SIDE / 2,
      backgroundColor: theme.primary,
    },
    ruleWords: {
      flex: 1,
      color: theme.mutedForeground,
      fontSize: 14,
      lineHeight: 18,
    },
    ruleWordsNoticed: {
      color: theme.foreground,
    },
    strength: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: 18,
    },
    strengthWord: {
      color: theme.mutedForeground,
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
      backgroundColor: theme.secondary,
    },
    partFill: {
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.primary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
