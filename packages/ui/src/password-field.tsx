import { useEffect, useId, useState } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInputKeyPressEvent,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import {
  type PasswordRule,
  readStrength,
  STRENGTH_PARTS,
} from './password-field-strength'
import { Text, TextInput } from './text'
import { useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export type { PasswordRule }

interface PasswordFieldWords {
  password: string
  weak: string
  fair: string
  good: string
  strong: string
  capsLockOn: string
  strength: string
  showPassword: string
  hidePassword: string
  ruleMet: string
  ruleNotMet: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    passwordField: PasswordFieldWords
  }
}

const englishWords = {
  password: 'Password',
  weak: 'Weak',
  fair: 'Fair',
  good: 'Good',
  strong: 'Strong',
  capsLockOn: 'Caps Lock is on',
  // Only heard, with a screen reader.
  strength: 'Strength',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  ruleMet: 'done',
  ruleNotMet: 'not yet',
}

const NO_RULES: readonly PasswordRule[] = []
const PART_NUMBERS = [1, 2, 3, 4] as const

interface PasswordFieldProps {
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (typedPassword: string) => void
  placeholder?: string
  // 'new' adds the strength line and the rules, for making a password.
  purpose?: 'new' | 'current'
  rules?: readonly PasswordRule[]
  strength?: number
  strengthLabel?: string
  strengthLabels?: readonly [string, string, string, string]
  showLabel?: string
  hideLabel?: string
  capsLockLabel?: string
  metLabel?: string
  notMetLabel?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function PasswordField({
  label,
  value,
  defaultValue = '',
  onValueChange,
  placeholder,
  purpose = 'current',
  rules = NO_RULES,
  strength,
  strengthLabel,
  strengthLabels,
  showLabel,
  hideLabel,
  capsLockLabel,
  metLabel,
  notMetLabel,
  disabled = false,
  style,
}: PasswordFieldProps) {
  const words = useWords('passwordField', englishWords, {
    password: label,
    strength: strengthLabel,
    showPassword: showLabel,
    hidePassword: hideLabel,
    capsLockOn: capsLockLabel,
    ruleMet: metLabel,
    ruleNotMet: notMetLabel,
  })
  const strengthWords = strengthLabels ?? [
    words.weak,
    words.fair,
    words.good,
    words.strong,
  ]
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const labelId = useId()
  const [ownPassword, setOwnPassword] = useState(defaultValue)
  const [isShown, setIsShown] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isEyeFocused, setIsEyeFocused] = useState(false)
  const [wasVisited, setWasVisited] = useState(false)
  const [isCapsLockOn, setIsCapsLockOn] = useState(false)

  let typedPassword = ownPassword

  if (value != null) {
    typedPassword = value
  }

  let autoComplete: 'new-password' | 'current-password' = 'current-password'

  if (purpose == 'new') {
    autoComplete = 'new-password'
  }

  let toggleLabel = words.showPassword

  if (isShown) {
    toggleLabel = words.hidePassword
  }

  let filledParts = readStrength({ typedPassword, rules })

  if (strength != null && typedPassword.length > 0) {
    filledParts = Math.min(STRENGTH_PARTS, Math.max(0, Math.round(strength)))
  }

  const strengthWord = strengthWords[filledParts - 1]

  // Someone at the eye button is still busy with the password.
  const isLeft = wasVisited && !isFocused && !isEyeFocused
  const showsMissedRules = isLeft && typedPassword.length > 0

  function handleType(nextPassword: string) {
    setOwnPassword(nextPassword)
    onValueChange?.(nextPassword)
  }

  function handleFocus() {
    setIsFocused(true)
    setWasVisited(true)
  }

  function handleBlur() {
    setIsFocused(false)
    setIsCapsLockOn(false)
  }

  function handleEyeFocus() {
    setIsEyeFocused(true)
  }

  function handleEyeBlur() {
    setIsEyeFocused(false)
  }

  // Only a browser can tell whether Caps Lock is on.
  function handleKeyPress(event: TextInputKeyPressEvent) {
    const keyEvent = event.nativeEvent

    if (
      'getModifierState' in keyEvent &&
      typeof keyEvent.getModifierState == 'function'
    ) {
      setIsCapsLockOn(keyEvent.getModifierState('CapsLock') == true)
    }
  }

  function toggleShown() {
    setIsShown(!isShown)
  }

  // Keeps the cursor in the field while the eye is pressed.
  function keepCursor(event: { preventDefault: () => void }) {
    if (isFocused) {
      event.preventDefault()
    }
  }

  return (
    <View style={[disabled && looks.disabled, style]}>
      <Text nativeID={labelId} style={looks.caption}>
        {words.password}
      </Text>

      <View style={[looks.shell, isFocused && looks.shellFocused]}>
        <TextInput
          accessibilityLabel={words.password}
          accessibilityLabelledBy={labelId}
          accessibilityState={{ disabled }}
          autoCapitalize="none"
          autoComplete={autoComplete}
          autoCorrect={false}
          editable={!disabled}
          placeholder={placeholder}
          placeholderTextColor={design.mutedForeground}
          secureTextEntry={!isShown}
          spellCheck={false}
          style={looks.field}
          value={typedPassword}
          onBlur={handleBlur}
          onChangeText={handleType}
          onFocus={handleFocus}
          onKeyPress={handleKeyPress}
        />
        <View onPointerDown={keepCursor}>
          <Pressable
            accessibilityLabel={toggleLabel}
            accessibilityRole="button"
            disabled={disabled}
            style={looks.toggle}
            onBlur={handleEyeBlur}
            onFocus={handleEyeFocus}
            onPress={toggleShown}
          >
            <Eye isShown={isShown} />
          </Pressable>
        </View>
      </View>

      <View aria-live="polite">
        {isCapsLockOn && <Text style={looks.note}>{words.capsLockOn}</Text>}
      </View>

      {purpose == 'new' && (
        <View
          accessibilityLabel={words.strength}
          accessibilityRole="progressbar"
          accessibilityValue={{ text: strengthWord }}
          accessible
          aria-valuemax={STRENGTH_PARTS}
          aria-valuemin={0}
          aria-valuenow={filledParts}
          aria-valuetext={strengthWord}
          style={looks.strength}
        >
          {PART_NUMBERS.map(function drawPart(partNumber) {
            return (
              <Part key={partNumber} isFilled={partNumber <= filledParts} />
            )
          })}
          <View style={looks.strengthPlace}>
            <Text style={looks.strengthWord}>{strengthWord}</Text>
          </View>
        </View>
      )}

      {rules.length > 0 && (
        <View style={looks.rules}>
          {rules.map(function drawRule(rule) {
            const isMet = rule.check(typedPassword)
            let spokenState = words.ruleNotMet

            if (isMet) {
              spokenState = words.ruleMet
            }

            return (
              <Rule
                isMet={isMet}
                isMissed={!isMet && showsMissedRules}
                key={rule.id}
                label={rule.label}
                spokenLabel={`${rule.label}, ${spokenState}`}
              />
            )
          })}
        </View>
      )}
    </View>
  )
}

// Moves from 0 to 1 when something becomes true, and back.
function useProgress(isOn: boolean) {
  const timeScale = useTimeScale()
  const [progress] = useState(function startProgress() {
    return new Animated.Value(Number(isOn))
  })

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

function Eye({ isShown }: { isShown: boolean }) {
  const design = useDesign()
  const progress = useProgress(isShown)
  const looks = useLooks(describeLooks)
  const slashWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  })

  return (
    <View>
      <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
        <Path
          d="M2.5 12C4.6 7.8 8 5.5 12 5.5s7.4 2.3 9.5 6.5c-2.1 4.2-5.5 6.5-9.5 6.5S4.6 16.2 2.5 12Z"
          stroke={design.mutedForeground}
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
        <Circle
          cx={12}
          cy={12}
          r={3}
          stroke={design.mutedForeground}
          strokeWidth={1.5}
        />
      </Svg>
      <Animated.View style={[looks.slash, { width: slashWidth }]}>
        <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
          <Path
            d="M4 4l16 16"
            stroke={design.mutedForeground}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
        </Svg>
      </Animated.View>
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

interface RuleProps {
  label: string
  spokenLabel: string
  isMet: boolean
  isMissed: boolean
}

function Rule({ label, spokenLabel, isMet, isMissed }: RuleProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const progress = useProgress(isMet)
  const drawnWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 16],
  })

  let ringColor = design.input

  if (isMissed) {
    ringColor = design.destructive
  }

  return (
    <View
      accessibilityLabel={spokenLabel}
      accessibilityRole="text"
      accessible
      style={looks.rule}
    >
      <View style={[looks.mark, { borderColor: ringColor }]}>
        <Animated.View style={[looks.markFill, { opacity: progress }]} />
        <Animated.View style={[looks.pen, { width: drawnWidth }]}>
          <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
            <Path
              d="M4.5 8.3l2.4 2.4 4.6-5"
              stroke={design.primaryForeground}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.6}
            />
          </Svg>
        </Animated.View>
      </View>
      <Text
        style={[
          looks.ruleWords,
          isMet && looks.ruleWordsMet,
          isMissed && looks.ruleWordsMissed,
        ]}
      >
        {label}
      </Text>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    caption: {
      marginBottom: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    shell: {
      height: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.input,
      backgroundColor: design.background,
    },
    shellFocused: {
      borderColor: design.ring,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 0,
          spreadDistance: design.focusRingWidth,
          color: design.focusRing,
        },
      ],
    },
    field: {
      flex: 1,
      minWidth: 0,
      alignSelf: 'stretch',
      paddingHorizontal: design.fieldPaddingHorizontal,
      // Android's own padding would push the words up.
      paddingVertical: 0,
      color: design.foreground,
      fontSize: design.labelSize,
      // The ring of the shell replaces the browser's own focus outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    toggle: {
      width: 44,
      height: design.controlHeight - 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    note: {
      marginTop: design.captionGap,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
    },
    strength: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 10,
    },
    part: {
      flex: 1,
      height: 4,
      overflow: 'hidden',
      borderRadius: 2,
      backgroundColor: design.secondary,
    },
    partFill: {
      height: 4,
      borderRadius: 2,
      backgroundColor: design.primary,
    },
    strengthPlace: {
      minWidth: 52,
      marginStart: 6,
      alignItems: 'flex-end',
    },
    strengthWord: {
      color: design.mutedForeground,
      fontSize: 12,
    },
    rules: {
      gap: 8,
      marginTop: 12,
    },
    rule: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    mark: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 1,
    },
    markFill: {
      position: 'absolute',
      top: -1,
      start: -1,
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: design.primary,
    },
    pen: {
      height: 16,
      overflow: 'hidden',
    },
    slash: {
      position: 'absolute',
      top: 0,
      start: 0,
      height: 20,
      overflow: 'hidden',
    },
    ruleWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 13,
    },
    ruleWordsMet: {
      color: design.foreground,
    },
    // The ring is red. Small red words would be hard to read in dark.
    ruleWordsMissed: {
      color: design.foreground,
      fontWeight: '500',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
