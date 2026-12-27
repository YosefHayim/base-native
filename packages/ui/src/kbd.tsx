import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface KbdProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface KbdGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function KbdLabel({ children }: KbdProps) {
  const looks = useLooks(describeLooks)
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.label}>{children}</Text>
  }

  return <>{children}</>
}

export function Kbd({ children, style, entrance }: KbdProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance}>
      <View style={[looks.keycap, style]}>
        <KbdLabel>{children}</KbdLabel>
      </View>
    </Entrance>
  )
}

export function KbdGroup({ children, style }: KbdGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

const KEYCAP_MIN_SIZE = 22

const keycapRadius = 6

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    keycap: {
      minWidth: KEYCAP_MIN_SIZE,
      minHeight: KEYCAP_MIN_SIZE,
      paddingHorizontal: theme.captionGap,
      backgroundColor: theme.background,
      borderColor: theme.border,
      borderWidth: 1,
      // The thicker lower edge is what makes it read as a key.
      borderBottomWidth: 2,
      borderRadius: keycapRadius,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.captionGap,
      alignSelf: 'flex-start',
    },
    label: {
      color: theme.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    group: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.captionGap,
    },
  })

  return looks
}

prepareLooks(describeLooks)
