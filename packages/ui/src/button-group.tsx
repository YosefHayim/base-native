import { Children, isValidElement, type ReactNode, useContext } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Button, type ButtonSize, readButtonHeight } from './button'
import {
  type ButtonJoint,
  readJoinedLook,
  sharedButtonJoint,
} from './button-joint'
import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type ButtonGroupOrientation = 'horizontal' | 'vertical'

interface ButtonGroupProps {
  children: ReactNode
  orientation?: ButtonGroupOrientation
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ButtonProps {
  size?: ButtonSize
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

type ButtonGroupDirection =
  (typeof looks)['groupHorizontal'] | (typeof looks)['groupVertical']

type ButtonGroupSeparatorAxis =
  (typeof looks)['separatorVertical'] | (typeof looks)['separatorHorizontal']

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
  const childList = Children.toArray(children)

  // Any other control draws its own border, so it would sit inside a second one.
  if (childList.every(isGroupPart) == false) {
    return (
      <Entrance preset={entrance}>
        <View style={[chosenDirection, style]}>{children}</View>
      </Entrance>
    )
  }

  const partHeight = readPartHeight(childList)
  const joinedChildren = childList.map(function joinChild(child, position) {
    if (isSeparator(child)) {
      return child
    }

    const previousChild = childList[position - 1]
    const needsOwnRule = position > 0 && isSeparator(previousChild) == false
    const ruleLook = pickOwnRule(orientation, needsOwnRule)
    const childKey = readChildKey(child, position)

    const joint = {
      isFirst: position == 0,
      isLast: position == childList.length - 1,
      orientation,
      partHeight,
    }

    return (
      <View key={childKey} style={[looks.cell, ruleLook]}>
        <sharedButtonJoint.Provider value={joint}>
          {child}
        </sharedButtonJoint.Provider>
      </View>
    )
  })

  return (
    <Entrance preset={entrance}>
      <View style={[looks.group, chosenDirection, style]}>
        {joinedChildren}
      </View>
    </Entrance>
  )
}

function isSeparator(child: ReactNode): boolean {
  return isValidElement(child) && child.type == ButtonGroupSeparator
}

function isGroupPart(child: ReactNode): boolean {
  if (isValidElement(child) == false) {
    return false
  }

  return (
    child.type == Button ||
    child.type == ButtonGroupText ||
    child.type == ButtonGroupSeparator
  )
}

// Text is as tall as the buttons beside it, less the group's outline.
function readPartHeight(childList: ReactNode[]): number {
  for (const child of childList) {
    if (isValidElement<ButtonProps>(child) && child.type == Button) {
      return readButtonHeight(child.props.size) - RULE_THICKNESS * 2
    }
  }

  return theme.controlHeight - RULE_THICKNESS * 2
}

function readChildKey(child: ReactNode, position: number) {
  if (isValidElement(child) && child.key != null) {
    return child.key
  }

  return position
}

function pickOwnRule(
  orientation: ButtonGroupOrientation,
  needsOwnRule: boolean,
): StyleProp<ViewStyle> {
  if (needsOwnRule == false) {
    return null
  }

  if (orientation == 'vertical') {
    return looks.ruleAbove
  }

  return looks.ruleBefore
}

export function ButtonGroupText({ children, style }: ButtonGroupTextProps) {
  const joint = useContext(sharedButtonJoint)
  const joinedLook = pickJoinedText(joint)

  return (
    <View style={[looks.row, joinedLook, style]}>
      <ButtonGroupTextChild>{children}</ButtonGroupTextChild>
    </View>
  )
}

function pickJoinedText(joint: ButtonJoint | null): StyleProp<ViewStyle> {
  if (joint == null) {
    return null
  }

  const joinedLook = readJoinedLook(joint)

  const partSize = { minHeight: joint.partHeight }

  return [looks.joinedRow, partSize, joinedLook]
}

export function ButtonGroupSeparator({
  orientation = 'vertical',
  style,
}: ButtonGroupSeparatorProps) {
  const chosenAxis = pickButtonGroupSeparatorAxis(orientation)

  return <View style={[looks.separator, chosenAxis, style]} />
}

const RULE_THICKNESS = 1

const looks = StyleSheet.create({
  group: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    borderWidth: RULE_THICKNESS,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  cell: {
    flexShrink: 1,
    borderColor: theme.input,
  },
  joinedRow: {
    flexGrow: 1,
  },
  ruleBefore: {
    borderStartWidth: RULE_THICKNESS,
  },
  ruleAbove: {
    borderTopWidth: RULE_THICKNESS,
  },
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
    justifyContent: 'center',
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
