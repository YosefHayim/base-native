import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import { splitPlace } from '../motion/style-places'
import { Text } from './text/text'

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
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    return <Text style={styles.label}>{children}</Text>
  }

  return <>{children}</>
}

export function Kbd({ children, style, entrance }: KbdProps) {
  const styles = useStyles(createStyles)

  const { place, look } = splitPlace(style, styles.keycap)

  return (
    <Entrance preset={entrance} style={place}>
      <View style={look}>
        <KbdLabel>{children}</KbdLabel>
      </View>
    </Entrance>
  )
}

export function KbdGroup({ children, style }: KbdGroupProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.group, style]}>{children}</View>
}

const KEYCAP_MIN_SIZE = 22

const keycapRadius = 6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
