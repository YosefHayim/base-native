import type { ReactElement, ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from './text'

export type MarkerVariant = 'default' | 'separator' | 'border'

interface MarkerProps {
  children: ReactNode
  variant?: MarkerVariant
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MarkerIconProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MarkerContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MarkerChildProps {
  children: ReactNode
}

function MarkerChild({ children }: MarkerChildProps) {
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    return <Text style={styles.words}>{children}</Text>
  }

  return <>{children}</>
}

function MarkerRule() {
  const styles = useStyles(createStyles)

  return (
    <View accessibilityRole="none" accessible={false} style={styles.rule} />
  )
}

export function Marker({
  children,
  variant = 'default',
  style,
  entrance,
}: MarkerProps): ReactElement {
  const styles = useStyles(createStyles)

  switch (variant) {
    case 'default':
      return (
        <Entrance preset={entrance} style={styles.row}>
          <View style={[styles.row, style]}>
            <MarkerChild>{children}</MarkerChild>
          </View>
        </Entrance>
      )

    case 'separator':
      return (
        <Entrance preset={entrance} style={styles.row}>
          <View style={[styles.row, style]}>
            <MarkerRule />
            <MarkerChild>{children}</MarkerChild>
            <MarkerRule />
          </View>
        </Entrance>
      )

    case 'border':
      return (
        <Entrance preset={entrance} style={styles.row}>
          <View style={[styles.row, styles.border, style]}>
            <MarkerChild>{children}</MarkerChild>
          </View>
        </Entrance>
      )
  }
}

export function MarkerIcon({ children, style }: MarkerIconProps) {
  const styles = useStyles(createStyles)

  return (
    <View
      accessibilityElementsHidden={true}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.icon, style]}
    >
      <MarkerChild>{children}</MarkerChild>
    </View>
  )
}

export function MarkerContent({ children, style }: MarkerContentProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.content, style]}>
      <MarkerChild>{children}</MarkerChild>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    border: {
      borderBottomWidth: 1,
      borderBottomColor: design.border,
      paddingBottom: design.actionGap,
    },
    rule: {
      flex: 1,
      minWidth: 0,
      height: 1,
      backgroundColor: design.border,
    },
    icon: {
      width: design.controlHeightExtraSmall,
      height: design.controlHeightExtraSmall,
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      flexShrink: 1,
      minWidth: 0,
    },
    words: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
