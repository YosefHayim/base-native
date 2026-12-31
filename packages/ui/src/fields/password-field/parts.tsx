// How a password field works. How it looks is in password-field.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useState,
} from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'

import { useDesign } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Text, TextInput } from '../words-and-labels/text'
import {
  type PasswordRule,
  readStrength,
  STRENGTH_PARTS,
} from './password-field-strength'
import {
  englishPasswordFieldWords,
  type PasswordFieldWords,
} from './password-field-words'

export type { PasswordRule }

const NO_RULES: readonly PasswordRule[] = []
const PART_NUMBERS = [1, 2, 3, 4] as const

export interface PasswordFieldProps {
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (typedPassword: string) => void
  placeholder?: string
  // 'new' adds the strength line and the rules, for making a password.
  purpose?: 'new' | 'current'
  rules?: readonly PasswordRule[]
  strength?: number
  words?: SomeWords<PasswordFieldWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface PasswordBoxProps {
  settings: PasswordFieldProps
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface PasswordShellProps {
  style: StyleProp<ViewStyle>
  focusedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface PasswordEyeProps {
  style: StyleProp<ViewStyle>
  slashStyle: StyleProp<ViewStyle>
  color: string
}

interface PasswordStrengthProps {
  style: StyleProp<ViewStyle>
  partStyle: StyleProp<ViewStyle>
  partFillStyle: StyleProp<ViewStyle>
  wordPlaceStyle: StyleProp<ViewStyle>
  wordStyle: StyleProp<TextStyle>
}

interface PasswordRulesProps {
  style: StyleProp<ViewStyle>
  ruleStyle: StyleProp<ViewStyle>
  markStyle: StyleProp<ViewStyle>
  missedMarkStyle: StyleProp<ViewStyle>
  markFillStyle: StyleProp<ViewStyle>
  penStyle: StyleProp<ViewStyle>
  checkColor: string
  wordsStyle: StyleProp<TextStyle>
  metWordsStyle: StyleProp<TextStyle>
  missedWordsStyle: StyleProp<TextStyle>
}

interface RuleProps extends Omit<PasswordRulesProps, 'style'> {
  label: string
  spokenLabel: string
  isMet: boolean
  isMissed: boolean
}

type PasswordState = ReturnType<typeof usePasswordState>

const SharedPassword = createContext<PasswordState | null>(null)

export function PasswordBox({ settings, style, children }: PasswordBoxProps) {
  const password = usePasswordState(settings)

  return (
    <SharedPassword value={password}>
      <View style={style}>{children}</View>
    </SharedPassword>
  )
}

export function PasswordCaption({ style }: { style: StyleProp<TextStyle> }) {
  const { words, labelId } = usePassword()

  return (
    <Text nativeID={labelId} style={style}>
      {words.password}
    </Text>
  )
}

export function PasswordShell({
  style,
  focusedStyle,
  children,
}: PasswordShellProps) {
  const { isFocused } = usePassword()

  return <View style={[style, isFocused && focusedStyle]}>{children}</View>
}

export function PasswordInput({ style }: { style: StyleProp<TextStyle> }) {
  const password = usePassword()
  const { settings } = password
  const design = useDesign()
  const disabled = settings.disabled == true
  let autoComplete: 'new-password' | 'current-password' = 'current-password'

  if (settings.purpose == 'new') {
    autoComplete = 'new-password'
  }

  function handleFocus() {
    password.setIsFocused(true)
    password.setWasVisited(true)
  }

  function handleBlur() {
    password.setIsFocused(false)
    password.setIsCapsLockOn(false)
  }

  // Only a browser can tell whether Caps Lock is on.
  function handleKeyPress(event: TextInputKeyPressEvent) {
    const keyEvent = event.nativeEvent

    if (
      'getModifierState' in keyEvent &&
      typeof keyEvent.getModifierState == 'function'
    ) {
      password.setIsCapsLockOn(keyEvent.getModifierState('CapsLock') == true)
    }
  }

  return (
    <TextInput
      accessibilityLabel={password.words.password}
      accessibilityLabelledBy={password.labelId}
      aria-disabled={disabled}
      autoCapitalize="none"
      autoComplete={autoComplete}
      autoCorrect={false}
      editable={!disabled}
      placeholder={settings.placeholder}
      placeholderTextColor={design.mutedForeground}
      secureTextEntry={!password.isShown}
      spellCheck={false}
      style={style}
      value={password.typedPassword}
      onBlur={handleBlur}
      onChangeText={password.handleType}
      onFocus={handleFocus}
      onKeyPress={handleKeyPress}
    />
  )
}

// The button that shows and hides the password.
export function PasswordEye({ style, slashStyle, color }: PasswordEyeProps) {
  const password = usePassword()
  let toggleLabel = password.words.showPassword

  if (password.isShown) {
    toggleLabel = password.words.hidePassword
  }

  function handleEyeFocus() {
    password.setIsEyeFocused(true)
  }

  function handleEyeBlur() {
    password.setIsEyeFocused(false)
  }

  function toggleShown() {
    password.setIsShown(!password.isShown)
  }

  // Keeps the cursor in the field while the eye is pressed.
  function keepCursor(event: { preventDefault: () => void }) {
    if (password.isFocused) {
      event.preventDefault()
    }
  }

  return (
    <View onPointerDown={keepCursor}>
      <Pressable
        accessibilityLabel={toggleLabel}
        accessibilityRole="button"
        disabled={password.settings.disabled == true}
        style={style}
        onBlur={handleEyeBlur}
        onFocus={handleEyeFocus}
        onPress={toggleShown}
      >
        <Eye isShown={password.isShown} slashStyle={slashStyle} color={color} />
      </Pressable>
    </View>
  )
}

export function PasswordCapsLockNote({
  style,
}: {
  style: StyleProp<TextStyle>
}) {
  const { words, isCapsLockOn } = usePassword()

  return (
    <View aria-live="polite">
      {isCapsLockOn && <Text style={style}>{words.capsLockOn}</Text>}
    </View>
  )
}

export function PasswordStrength({
  style,
  partStyle,
  partFillStyle,
  wordPlaceStyle,
  wordStyle,
}: PasswordStrengthProps) {
  const { settings, words, filledParts } = usePassword()
  const strengthWords = [words.weak, words.fair, words.good, words.strong]
  const strengthWord = strengthWords[filledParts - 1]

  if (settings.purpose != 'new') {
    return null
  }

  return (
    <View
      accessibilityLabel={words.strength}
      accessibilityRole="progressbar"
      accessible
      aria-valuemax={STRENGTH_PARTS}
      aria-valuemin={0}
      aria-valuenow={filledParts}
      aria-valuetext={strengthWord}
      style={style}
    >
      {PART_NUMBERS.map(function drawPart(partNumber) {
        return (
          <Part
            key={partNumber}
            isFilled={partNumber <= filledParts}
            style={partStyle}
            fillStyle={partFillStyle}
          />
        )
      })}
      <View style={wordPlaceStyle}>
        <Text style={wordStyle}>{strengthWord}</Text>
      </View>
    </View>
  )
}

export function PasswordRules({ style, ...looks }: PasswordRulesProps) {
  const password = usePassword()
  const { words, typedPassword } = password
  const rules = password.settings.rules ?? NO_RULES

  if (rules.length == 0) {
    return null
  }

  return (
    <View style={style}>
      {rules.map(function drawRule(rule) {
        const isMet = rule.check(typedPassword)
        let spokenState = words.ruleNotMet

        if (isMet) {
          spokenState = words.ruleMet
        }

        return (
          <Rule
            {...looks}
            isMet={isMet}
            isMissed={!isMet && password.showsMissedRules}
            key={rule.id}
            label={rule.label}
            spokenLabel={`${rule.label}, ${spokenState}`}
          />
        )
      })}
    </View>
  )
}

function usePasswordState(settings: PasswordFieldProps) {
  const words = useWords('passwordField', englishPasswordFieldWords, {
    ...settings.words,
    password: settings.label ?? settings.words?.password,
  })
  const labelId = useId()
  const [typedPassword, handleType] = useOwnValue(
    settings.value,
    settings.defaultValue ?? '',
    settings.onValueChange,
  )
  const [isShown, setIsShown] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isEyeFocused, setIsEyeFocused] = useState(false)
  const [wasVisited, setWasVisited] = useState(false)
  const [isCapsLockOn, setIsCapsLockOn] = useState(false)

  const rules = settings.rules ?? NO_RULES
  const { strength } = settings
  let filledParts = readStrength({ typedPassword, rules })

  if (strength != null && typedPassword.length > 0) {
    filledParts = Math.min(STRENGTH_PARTS, Math.max(0, Math.round(strength)))
  }

  // Someone at the eye button is still busy with the password.
  const isLeft = wasVisited && !isFocused && !isEyeFocused
  const showsMissedRules = isLeft && typedPassword.length > 0

  return {
    settings,
    words,
    labelId,
    typedPassword,
    handleType,
    isShown,
    setIsShown,
    isFocused,
    setIsFocused,
    setIsEyeFocused,
    setWasVisited,
    isCapsLockOn,
    setIsCapsLockOn,
    filledParts,
    showsMissedRules,
  }
}

function usePassword(): PasswordState {
  const password = useContext(SharedPassword)

  if (password == null) {
    throw new Error('Password parts must sit inside PasswordBox')
  }

  return password
}

// Moves from 0 to 1 when something becomes true, and back.
function useProgress(isOn: boolean) {
  const timeScale = useTimeScale()
  const progress = useAnimatedValue(Number(isOn))

  useEffect(
    function moveProgress() {
      const movement = Animated.timing(progress, {
        toValue: Number(isOn),
        duration: 240 * timeScale,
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

interface EyeProps {
  isShown: boolean
  slashStyle: StyleProp<ViewStyle>
  color: string
}

function Eye({ isShown, slashStyle, color }: EyeProps) {
  const progress = useProgress(isShown)
  const slashWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  })

  return (
    <View>
      <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
        <Path
          d="M2.5 12C4.6 7.8 8 5.5 12 5.5s7.4 2.3 9.5 6.5c-2.1 4.2-5.5 6.5-9.5 6.5S4.6 16.2 2.5 12Z"
          stroke={color}
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
        <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={1.5} />
      </Svg>
      <Animated.View style={[slashStyle, { width: slashWidth }]}>
        <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
          <Path
            d="M4 4l16 16"
            stroke={color}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
        </Svg>
      </Animated.View>
    </View>
  )
}

interface PartProps {
  isFilled: boolean
  style: StyleProp<ViewStyle>
  fillStyle: StyleProp<ViewStyle>
}

function Part({ isFilled, style, fillStyle }: PartProps) {
  const progress = useProgress(isFilled)
  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  })

  return (
    <View style={style}>
      <Animated.View style={[fillStyle, { width }]} />
    </View>
  )
}

function Rule({
  label,
  spokenLabel,
  isMet,
  isMissed,
  ruleStyle,
  markStyle,
  missedMarkStyle,
  markFillStyle,
  penStyle,
  checkColor,
  wordsStyle,
  metWordsStyle,
  missedWordsStyle,
}: RuleProps) {
  const progress = useProgress(isMet)
  const drawnWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 16],
  })

  return (
    <View
      accessibilityLabel={spokenLabel}
      accessibilityRole="text"
      accessible
      style={ruleStyle}
    >
      <View style={[markStyle, isMissed && missedMarkStyle]}>
        <Animated.View style={[markFillStyle, { opacity: progress }]} />
        <Animated.View style={[penStyle, { width: drawnWidth }]}>
          <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
            <Path
              d="M4.5 8.3l2.4 2.4 4.6-5"
              stroke={checkColor}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.6}
            />
          </Svg>
        </Animated.View>
      </View>
      <Text
        style={[
          wordsStyle,
          isMet && metWordsStyle,
          isMissed && missedWordsStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  )
}
