import type { ReactElement, ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'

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
  const looks = useLooks(describeLooks)
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.words}>{children}</Text>
  }

  return <>{children}</>
}

function MarkerRule() {
  const looks = useLooks(describeLooks)

  return <View accessibilityRole="none" accessible={false} style={looks.rule} />
}

export function Marker({
  children,
  variant = 'default',
  style,
  entrance,
}: MarkerProps): ReactElement {
  const looks = useLooks(describeLooks)

  switch (variant) {
    case 'default':
      return (
        <Entrance preset={entrance} style={looks.row}>
          <View style={[looks.row, style]}>
            <MarkerChild>{children}</MarkerChild>
          </View>
        </Entrance>
      )

    case 'separator':
      return (
        <Entrance preset={entrance} style={looks.row}>
          <View style={[looks.row, style]}>
            <MarkerRule />
            <MarkerChild>{children}</MarkerChild>
            <MarkerRule />
          </View>
        </Entrance>
      )

    case 'border':
      return (
        <Entrance preset={entrance} style={looks.row}>
          <View style={[looks.row, looks.border, style]}>
            <MarkerChild>{children}</MarkerChild>
          </View>
        </Entrance>
      )
  }
}

export function MarkerIcon({ children, style }: MarkerIconProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityElementsHidden={true}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[looks.icon, style]}
    >
      <MarkerChild>{children}</MarkerChild>
    </View>
  )
}

export function MarkerContent({ children, style }: MarkerContentProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.content, style]}>
      <MarkerChild>{children}</MarkerChild>
    </View>
  )
}

const MARKER_RULE_THICKNESS = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    border: {
      borderBottomWidth: MARKER_RULE_THICKNESS,
      borderBottomColor: design.border,
      paddingBottom: design.actionGap,
    },
    rule: {
      flex: 1,
      minWidth: 0,
      height: MARKER_RULE_THICKNESS,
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

  return looks
}

prepareLooks(describeLooks)
