import type { ReactNode } from 'react'
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Icon } from './icon'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

// The parts of the phone that the camera and the home bar cover.
export interface ScreenInsets {
  top: number
  bottom: number
}

interface ScreenFrameProps {
  // Without it, the screen draws its own title.
  title?: string
  line?: string
  // Stands above the title: a logo or a drawing.
  picture?: ReactNode
  children?: ReactNode
  // Stays above the keyboard: the main button and what belongs to it.
  footer?: ReactNode
  backLabel?: string
  // A cross for a screen that came up over another one.
  backSign?: 'back' | 'close'
  onBack?: (() => void) | undefined
  // Stands at the end of the bar, such as Skip or Edit.
  action?: ReactNode
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

interface BackButtonProps {
  label: string
  sign: 'back' | 'close'
  onPress: () => void
}

const backIcons = { back: 'chevron-left', close: 'close' } as const

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

export function ScreenFrame({
  title,
  line,
  picture,
  children,
  footer,
  backLabel = 'Back',
  backSign = 'back',
  onBack,
  action,
  insets = NO_INSETS,
  style,
}: ScreenFrameProps) {
  const looks = useLooks(describeLooks)

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[looks.screen, { paddingTop: insets.top }, style]}
    >
      <View style={looks.bar}>
        {onBack != null && (
          <BackButton label={backLabel} sign={backSign} onPress={onBack} />
        )}
        {action != null && <View style={looks.action}>{action}</View>}
      </View>

      <ScrollView
        contentContainerStyle={looks.content}
        keyboardShouldPersistTaps="handled"
        style={looks.scroll}
      >
        {picture}

        {title != null && (
          <View style={looks.heading}>
            <Text accessibilityRole="header" style={looks.title}>
              {title}
            </Text>
            {line != null && <Text style={looks.line}>{line}</Text>}
          </View>
        )}

        {children}
      </ScrollView>

      {footer != null && (
        <View
          style={[looks.footer, { paddingBottom: insets.bottom + FOOTER_GAP }]}
        >
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  )
}

function BackButton({ label, sign, onPress }: BackButtonProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={looks.back}
      onPress={onPress}
    >
      <Icon
        color={theme.foreground}
        height={24}
        name={backIcons[sign]}
        width={24}
      />
    </Pressable>
  )
}

const SIDE_GAP = 24
const FOOTER_GAP = 16
const TOUCH_SIDE = 44
const WIDEST_CONTENT = 440

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    bar: {
      height: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    action: {
      marginStart: 'auto',
    },
    back: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    scroll: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      gap: 28,
      paddingTop: 12,
      paddingBottom: 24,
      paddingHorizontal: SIDE_GAP,
    },
    heading: {
      gap: 8,
    },
    title: {
      color: theme.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    line: {
      color: theme.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    footer: {
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      gap: 12,
      paddingTop: 12,
      paddingHorizontal: SIDE_GAP,
    },
  })

  return looks
}

prepareLooks(describeLooks)
