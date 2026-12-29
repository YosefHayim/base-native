import { type Ref, useEffect, useState } from 'react'
import {
  Animated,
  Platform,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text, TextInput } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'

interface EmailCodeFieldProps {
  autoFocus: boolean
  label: string
  code: string
  codeLength: number
  isWrong: boolean
  // The strokes close into one line while the code is being checked.
  isClosed: boolean
  // Every new number moves the digits gently from side to side once.
  wrongCount: number
  ref?: Ref<TextInputInstance>
  onType: (typed: string) => void
}

interface CodeDigitProps {
  digit: string
  // Once every digit is typed, the last one shows that the field is in use.
  isInUse: boolean
  isNext: boolean
  isWrong: boolean
}

export function EmailCodeField({
  autoFocus,
  label,
  code,
  codeLength,
  isWrong,
  isClosed,
  wrongCount,
  ref,
  onType,
}: EmailCodeFieldProps) {
  const design = useDesign()
  const placeInUse = Math.min(code.length, codeLength - 1)
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [isFocused, setIsFocused] = useState(false)
  const [closing] = useState(makeRestingValue)
  const [shake] = useState(makeRestingValue)

  useEffect(
    function closeStrokes() {
      Animated.timing(closing, {
        toValue: Number(isClosed),
        duration: 260 * timeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [closing, isClosed, timeScale],
  )

  useEffect(
    function moveWhenWrong() {
      if (wrongCount == 0 || isMotionReduced) {
        return
      }

      shake.setValue(0)
      Animated.timing(shake, {
        toValue: 1,
        duration: 380 * timeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isMotionReduced, shake, timeScale, wrongCount],
  )

  const shakeMove = shake.interpolate({
    inputRange: [0, 0.2, 0.45, 0.7, 1],
    outputRange: [0, -8, 6, -3, 0],
  })
  const places = Array.from({ length: codeLength }).keys()

  return (
    <View dir="ltr" style={[looks.field, PHONE_DIRECTION]}>
      <Animated.View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        style={[looks.digits, { transform: [{ translateX: shakeMove }] }]}
      >
        {[...places].map(function showDigit(place) {
          return (
            <CodeDigit
              digit={code.charAt(place)}
              isInUse={isFocused && place == placeInUse}
              isNext={isFocused && place == code.length}
              isWrong={isWrong}
              key={place}
            />
          )
        })}

        <Animated.View style={[looks.closedLine, { opacity: closing }]} />
      </Animated.View>

      {/* One real field over the digits, so a paste and the code from the email work. */}
      <TextInput
        accessibilityLabel={label}
        aria-invalid={isWrong}
        autoComplete="one-time-code"
        autoCorrect={false}
        autoFocus={autoFocus}
        caretHidden
        inputMode="numeric"
        ref={ref}
        selectionColor={design.transparent}
        style={looks.unseenField}
        textContentType="oneTimeCode"
        underlineColorAndroid={design.transparent}
        value={code}
        onBlur={function leave() {
          setIsFocused(false)
        }}
        onChangeText={onType}
        onFocus={function enter() {
          setIsFocused(true)
        }}
      />
    </View>
  )
}

function CodeDigit({ digit, isInUse, isNext, isWrong }: CodeDigitProps) {
  const looks = useLooks(describeLooks)
  const isFilled = digit != ''

  return (
    <View style={looks.place}>
      <View style={looks.digitRoom}>
        {isFilled && <Text style={looks.digit}>{digit}</Text>}
        {isNext && <View style={looks.caret} />}
      </View>

      <View
        style={[
          looks.stroke,
          (isFilled || isNext) && looks.strokeStrong,
          isInUse && looks.strokeInUse,
          isWrong && looks.strokeWrong,
        ]}
      />
    </View>
  )
}

function makeRestingValue() {
  return new Animated.Value(0)
}

// A code is read from the left in every language. A phone reads this from the
// style, a browser from dir.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

const PHONE_DIRECTION = pickPhoneDirection()

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    field: {
      width: '100%',
    },
    digits: {
      flexDirection: 'row',
      gap: 10,
    },
    place: {
      flex: 1,
      height: 60,
      justifyContent: 'flex-end',
    },
    digitRoom: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    digit: {
      color: design.foreground,
      fontSize: 36,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 44,
    },
    caret: {
      width: 2,
      height: 34,
      borderRadius: 1,
      backgroundColor: design.foreground,
    },
    stroke: {
      height: 2,
      borderRadius: 1,
      backgroundColor: design.input,
    },
    strokeInUse: {
      height: 4,
      marginTop: -2,
    },
    strokeStrong: {
      backgroundColor: design.foreground,
    },
    strokeWrong: {
      backgroundColor: design.destructive,
    },
    // Fills the gaps between the strokes.
    closedLine: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      left: 0,
      height: 2,
      borderRadius: 1,
      backgroundColor: design.foreground,
    },
    unseenField: {
      ...StyleSheet.absoluteFill,
      opacity: 0,
      // A smaller size makes Safari on iPhone zoom into the field.
      fontSize: 16,
    },
  })

  return looks
}

prepareLooks(describeLooks)
