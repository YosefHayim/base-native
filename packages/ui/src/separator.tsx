import type { ReactElement, ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'

export type SeparatorOrientation = 'horizontal' | 'vertical'

export type ContentDividerVariant = 'singleLine' | 'dualLine' | 'backgroundFill'

interface SeparatorProps {
  orientation?: SeparatorOrientation
  decorative?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ContentDividerProps {
  children: ReactNode
  variant: ContentDividerVariant
  style?: StyleProp<ViewStyle>
}

interface DividerRuleProps {
  style: StyleProp<ViewStyle>
}

type SeparatorLook = Looks['horizontal'] | Looks['vertical']

function DividerRule({ style }: DividerRuleProps) {
  return <View accessibilityRole="none" accessible={false} style={style} />
}

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  style,
  entrance,
}: SeparatorProps) {
  const looks = useLooks(describeLooks)
  const chosenLook = pickSeparatorLook(orientation, looks)

  const isDecorative = decorative

  if (isDecorative) {
    return (
      <Entrance preset={entrance} style={[chosenLook, style]}>
        <View accessibilityRole="none" accessible={false} />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[chosenLook, style]}>
      <View accessibilityRole="none" />
    </Entrance>
  )
}

export function ContentDivider({
  children,
  variant,
  style,
}: ContentDividerProps): ReactElement {
  const looks = useLooks(describeLooks)

  switch (variant) {
    case 'singleLine':
      return (
        <View style={[looks.singleLine, style]}>
          <DividerRule style={looks.sideRule} />
          {children}
          <DividerRule style={looks.sideRule} />
        </View>
      )

    case 'dualLine':
      return (
        <View style={[looks.dualLine, style]}>
          <DividerRule style={looks.horizontal} />
          <View style={looks.centeredChild}>{children}</View>
          <DividerRule style={looks.horizontal} />
        </View>
      )

    case 'backgroundFill':
      return <View style={[looks.backgroundFill, style]}>{children}</View>
  }
}

const separatorThickness = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    horizontal: {
      height: separatorThickness,
      width: '100%',
      backgroundColor: design.border,
    },
    vertical: {
      width: separatorThickness,
      height: design.controlHeight,
      backgroundColor: design.border,
    },
    sideRule: {
      flex: 1,
      height: separatorThickness,
      backgroundColor: design.border,
    },
    singleLine: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      gap: design.actionGap,
    },
    dualLine: {
      width: '100%',
      gap: design.actionGap,
    },
    centeredChild: {
      alignItems: 'center',
      width: '100%',
    },
    backgroundFill: {
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      minHeight: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickSeparatorLook(
  orientation: SeparatorOrientation,
  looks: Looks,
): SeparatorLook {
  switch (orientation) {
    case 'horizontal':
      return looks.horizontal

    case 'vertical':
      return looks.vertical
  }
}

prepareLooks(describeLooks)
