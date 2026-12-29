import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'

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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    keycap: {
      minWidth: KEYCAP_MIN_SIZE,
      minHeight: KEYCAP_MIN_SIZE,
      paddingHorizontal: design.captionGap,
      backgroundColor: design.background,
      borderColor: design.border,
      borderWidth: 1,
      // The thicker lower edge is what makes it read as a key.
      borderBottomWidth: 2,
      borderRadius: keycapRadius,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.captionGap,
      alignSelf: 'flex-start',
    },
    label: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    group: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
  })

  return looks
}

prepareLooks(describeLooks)
