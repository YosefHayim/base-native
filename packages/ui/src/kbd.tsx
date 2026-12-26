import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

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
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.label}>{children}</Text>
  }

  return <>{children}</>
}

export function Kbd({ children, style, entrance = 'rise' }: KbdProps) {
  return (
    <Entrance preset={entrance}>
      <View style={[looks.keycap, style]}>
        <KbdLabel>{children}</KbdLabel>
      </View>
    </Entrance>
  )
}

export function KbdGroup({ children, style }: KbdGroupProps) {
  return <View style={[looks.group, style]}>{children}</View>
}

const KEYCAP_MIN_SIZE = 22

const keycapRadius = 6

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
