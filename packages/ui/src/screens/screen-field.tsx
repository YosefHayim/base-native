import { type ReactNode, type Ref, useEffect, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  type TextInputInstance,
  type TextInputProps,
  useWindowDimensions,
  View,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Icon } from '../icons/icon'
import { Text, TextInput } from '../words-and-labels/text'

interface ScreenFieldProps extends TextInputProps {
  label: string
  // What is wrong, in words that say how to repair it.
  problem?: string | null | undefined
  // What went wrong while sending, such as no connection. It stands in the same
  // line, but the field is not marked, because nothing in it is wrong.
  sendingProblem?: string | null | undefined
  // Leaves a line free below the field, so a problem pushes nothing down.
  keepsRoomForProblem?: boolean
  // Stands inside the field, at its end, such as an eye button.
  end?: ReactNode
  ref?: Ref<TextInputInstance>
}

// A field in the size of a thumb. Everything a TextInput takes works here too.
export function ScreenField({
  label,
  problem,
  sendingProblem,
  keepsRoomForProblem = false,
  end,
  ref,
  editable = true,
  onFocus,
  onBlur,
  ...inputProps
}: ScreenFieldProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { fontScale } = useWindowDimensions()
  const [isFocused, setIsFocused] = useState(false)
  const isWrong = problem != null
  const shownProblem = problem ?? sendingProblem
  const roomForProblem = { minHeight: PROBLEM_LINE_HEIGHT * fontScale }

  // VoiceOver knows no live regions. The pause lets it finish the letter or the
  // button, and words that change while somebody types are said only once.
  useEffect(
    function sayProblemOnIphone() {
      if (Platform.OS != 'ios' || shownProblem == null) {
        return
      }

      const timer = setTimeout(function sayProblem() {
        AccessibilityInfo.announceForAccessibility(shownProblem)
      }, SPEAKING_PAUSE)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [shownProblem],
  )

  return (
    <View style={styles.whole}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.box,
          isFocused && styles.boxFocused,
          isWrong && styles.boxWrong,
          editable == false && styles.boxClosed,
        ]}
      >
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          aria-invalid={isWrong}
          editable={editable}
          placeholderTextColor={design.mutedForeground}
          ref={ref}
          style={styles.input}
          onBlur={function leave(event) {
            setIsFocused(false)
            onBlur?.(event)
          }}
          onFocus={function enter(event) {
            setIsFocused(true)
            onFocus?.(event)
          }}
        />
        {end}
      </View>

      <View
        accessibilityLiveRegion="polite"
        style={keepsRoomForProblem && roomForProblem}
      >
        {shownProblem != null && (
          <View style={styles.problem}>
            <Icon
              color={design.destructiveInk}
              height={16}
              name="warning"
              width={16}
            />
            <Text style={styles.problemWords}>{shownProblem}</Text>
          </View>
        )}
      </View>
    </View>
  )
}

const SPEAKING_PAUSE = 600
const PROBLEM_LINE_HEIGHT = 18

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      gap: 8,
    },
    label: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
    },
    box: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    boxFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    boxWrong: {
      borderColor: design.destructive,
    },
    boxClosed: {
      opacity: design.disabledOpacity,
    },
    input: {
      flex: 1,
      minWidth: 0,
      minHeight: 50,
      paddingHorizontal: 16,
      color: design.foreground,
      // A smaller size makes Safari on iPhone zoom into the field.
      fontSize: 16,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    problem: {
      flexDirection: 'row',
      gap: 6,
    },
    problemWords: {
      flex: 1,
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: PROBLEM_LINE_HEIGHT,
    },
  })

  return styles
}

prepareStyles(createStyles)
