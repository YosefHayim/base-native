import type { ReactElement, ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type SeparatorOrientation = 'horizontal' | 'vertical'

export type ContentDividerKind = 'singleLine' | 'dualLine' | 'backgroundFill'

interface SeparatorProps {
  orientation?: SeparatorOrientation
  decorative?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ContentDividerProps {
  children: ReactNode
  kind: ContentDividerKind
}

interface DividerRuleProps {
  style: StyleProp<ViewStyle>
}

type SeparatorLook = (typeof looks)['horizontal'] | (typeof looks)['vertical']

function DividerRule({ style }: DividerRuleProps) {
  return <View accessibilityRole="none" accessible={false} style={style} />
}

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  style,
  entrance = 'rise',
}: SeparatorProps) {
  const chosenLook = pickSeparatorLook(orientation)

  const isDecorative = decorative

  if (isDecorative) {
    return (
      <Entrance preset={entrance} style={[chosenLook, style]}>
        <View
          accessibilityRole="none"
          accessible={false}
          style={[chosenLook, style]}
        />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[chosenLook, style]}>
      <View accessibilityRole="none" style={[chosenLook, style]} />
    </Entrance>
  )
}

export function ContentDivider({
  children,
  kind,
}: ContentDividerProps): ReactElement {
  switch (kind) {
    case 'singleLine':
      return (
        <View style={looks.singleLine}>
          <DividerRule style={looks.sideRule} />
          {children}
          <DividerRule style={looks.sideRule} />
        </View>
      )

    case 'dualLine':
      return (
        <View style={looks.dualLine}>
          <DividerRule style={looks.horizontal} />
          <View style={looks.centeredChild}>{children}</View>
          <DividerRule style={looks.horizontal} />
        </View>
      )

    case 'backgroundFill':
      return <View style={looks.backgroundFill}>{children}</View>
  }
}

const SEPARATOR_THICKNESS = 1

const looks = StyleSheet.create({
  horizontal: {
    height: SEPARATOR_THICKNESS,
    width: '100%',
    backgroundColor: theme.border,
  },
  vertical: {
    width: SEPARATOR_THICKNESS,
    height: theme.controlHeight,
    backgroundColor: theme.border,
  },
  sideRule: {
    flex: 1,
    height: SEPARATOR_THICKNESS,
    backgroundColor: theme.border,
  },
  singleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: theme.actionGap,
  },
  dualLine: {
    width: '100%',
    gap: theme.actionGap,
  },
  centeredChild: {
    alignItems: 'center',
    width: '100%',
  },
  backgroundFill: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
})

function pickSeparatorLook(orientation: SeparatorOrientation): SeparatorLook {
  switch (orientation) {
    case 'horizontal':
      return looks.horizontal

    case 'vertical':
      return looks.vertical
  }
}
