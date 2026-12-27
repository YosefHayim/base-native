import type { ReactNode, RefObject } from 'react'
import {
  Pressable,
  type PressableInstance,
  type PressableStateCallbackType,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { FloatingPanel } from './floating-panel'
import { Icon, type IconName } from './icon'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface TablePanelProps {
  anchorRef: RefObject<PressableInstance | null>
  title: string
  children: ReactNode
  onClose: () => void
}

interface PanelLineProps {
  label: string
  icon: IconName
  onPress: () => void
  disabled?: boolean
}

export function TablePanel({
  anchorRef,
  title,
  children,
  onClose,
}: TablePanelProps) {
  const looks = useLooks(describeLooks)

  return (
    <FloatingPanel
      anchorRef={anchorRef}
      leastWidth={PANEL_WIDTH}
      mostWidth={PANEL_WIDTH}
      onClose={onClose}
    >
      <View accessibilityLabel={title} role="dialog" style={looks.card}>
        <Text accessibilityRole="header" numberOfLines={1} style={looks.title}>
          {title}
        </Text>
        {children}
      </View>
    </FloatingPanel>
  )
}

export function PanelLine({
  label,
  icon,
  onPress,
  disabled = false,
}: PanelLineProps) {
  const looks = useLooks(describeLooks)

  function pickLineLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.line,
      pressed && looks.linePressed,
      disabled && looks.disabled,
    ]
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={pickLineLook}
    >
      <Icon color="mutedForeground" height={16} name={icon} width={16} />
      <Text numberOfLines={1} style={looks.lineLabel}>
        {label}
      </Text>
    </Pressable>
  )
}

const PANEL_WIDTH = 256

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    card: {
      padding: 6,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
    },
    title: {
      paddingHorizontal: 10,
      paddingTop: 8,
      paddingBottom: 6,
      color: theme.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    line: {
      minHeight: 44,
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
      paddingHorizontal: 10,
      borderRadius: theme.radiusMedium,
      outlineOffset: -2,
    },
    linePressed: {
      backgroundColor: theme.accent,
    },
    lineLabel: {
      flex: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    disabled: {
      opacity: theme.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
