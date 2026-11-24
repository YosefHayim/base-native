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

const RULE_THICKNESS = 1

export type ButtonGroupOrientation = 'horizontal' | 'vertical'

interface ButtonGroupProps {
  children: ReactNode
  orientation?: ButtonGroupOrientation
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ButtonGroupTextProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ButtonGroupTextChildProps {
  children: ReactNode
}

interface ButtonGroupSeparatorProps {
  orientation?: ButtonGroupOrientation
  style?: StyleProp<ViewStyle>
}

const looks = StyleSheet.create({
  groupHorizontal: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  groupVertical: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: RULE_THICKNESS,
    borderColor: theme.border,
    backgroundColor: theme.secondary,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  separator: {
    alignSelf: 'stretch',
    backgroundColor: theme.input,
  },
  separatorVertical: {
    width: RULE_THICKNESS,
  },
  separatorHorizontal: {
    height: RULE_THICKNESS,
  },
})

type ButtonGroupDirection =
  | (typeof looks)['groupHorizontal']
  | (typeof looks)['groupVertical']

type ButtonGroupSeparatorAxis =
  | (typeof looks)['separatorVertical']
  | (typeof looks)['separatorHorizontal']

function pickButtonGroupDirection(
  orientation: ButtonGroupOrientation,
): ButtonGroupDirection {
  switch (orientation) {
    case 'horizontal':
      return looks.groupHorizontal

    case 'vertical':
      return looks.groupVertical
  }
}

function pickButtonGroupSeparatorAxis(
  orientation: ButtonGroupOrientation,
): ButtonGroupSeparatorAxis {
  switch (orientation) {
    case 'horizontal':
      return looks.separatorHorizontal

    case 'vertical':
      return looks.separatorVertical
  }
}

function ButtonGroupTextChild({ children }: ButtonGroupTextChildProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.label}>{children}</Text>
  }

  return children
}

export function ButtonGroup({
  children,
  orientation = 'horizontal',
  style,
  entrance = 'rise',
}: ButtonGroupProps) {
  const chosenDirection = pickButtonGroupDirection(orientation)

  return (
    <Entrance preset={entrance}>
      <View style={[chosenDirection, style]}>{children}</View>
    </Entrance>
  )
}

export function ButtonGroupText({ children, style }: ButtonGroupTextProps) {
  return (
    <View style={[looks.row, style]}>
      <ButtonGroupTextChild>{children}</ButtonGroupTextChild>
    </View>
  )
}

export function ButtonGroupSeparator({
  orientation = 'vertical',
  style,
}: ButtonGroupSeparatorProps) {
  const chosenAxis = pickButtonGroupSeparatorAxis(orientation)

  return <View style={[looks.separator, chosenAxis, style]} />
}
