import { type ReactNode, type Ref, useEffect, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  type TextInputInstance,
  type TextInputProps,
  View,
} from 'react-native'
import { Icon } from './icon'
import { Text, TextInput } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface ScreenFieldProps extends TextInputProps {
  label: string
  // What is wrong, in words that say how to repair it.
  problem?: string | null | undefined
  // Stands inside the field, at its end, such as an eye button.
  end?: ReactNode
  ref?: Ref<TextInputInstance>
}

// A field in the size of a thumb. Everything a TextInput takes works here too.
export function ScreenField({
  label,
  problem,
  end,
  ref,
  editable = true,
  onFocus,
  onBlur,
  ...inputProps
}: ScreenFieldProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const [isFocused, setIsFocused] = useState(false)
  const isWrong = problem != null

  // VoiceOver knows no live regions. The pause lets it finish the letter or the
  // button, and words that change while somebody types are said only once.
  useEffect(
    function sayProblemOnIphone() {
      if (Platform.OS != 'ios' || problem == null) {
        return
      }

      const timer = setTimeout(function sayProblem() {
        AccessibilityInfo.announceForAccessibility(problem)
      }, SPEAKING_PAUSE)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [problem],
  )

  return (
    <View style={looks.whole}>
      <Text style={looks.label}>{label}</Text>

      <View
        style={[
          looks.box,
          isFocused && looks.boxFocused,
          isWrong && looks.boxWrong,
          editable == false && looks.boxClosed,
        ]}
      >
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          aria-invalid={isWrong}
          editable={editable}
          placeholderTextColor={theme.mutedForeground}
          ref={ref}
          style={looks.input}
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

      <View accessibilityLiveRegion="polite">
        {isWrong && (
          <View style={looks.problem}>
            <Icon
              color={theme.destructive}
              height={16}
              name="warning"
              width={16}
            />
            <Text style={looks.problemWords}>{problem}</Text>
          </View>
        )}
      </View>
    </View>
  )
}

const SPEAKING_PAUSE = 600

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    whole: {
      gap: 8,
    },
    label: {
      color: theme.foreground,
      fontSize: 14,
      fontWeight: '500',
    },
    box: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.input,
      borderRadius: theme.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
    },
    boxFocused: {
      borderColor: theme.foreground,
    },
    boxWrong: {
      borderColor: theme.destructive,
    },
    boxClosed: {
      opacity: theme.disabledOpacity,
    },
    input: {
      flex: 1,
      minWidth: 0,
      minHeight: 50,
      paddingHorizontal: 16,
      color: theme.foreground,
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
      color: theme.destructive,
      fontSize: 14,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
