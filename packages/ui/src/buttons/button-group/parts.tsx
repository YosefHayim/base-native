// How the buttons of a group are joined. How it looks is in button-group.tsx.
import {
  type ElementType,
  isValidElement,
  type ReactNode,
  useContext,
} from 'react'
import { Platform, type StyleProp, View, type ViewStyle } from 'react-native'

import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import type { ButtonSize } from '../button/button'
import {
  joinableControls,
  readJoinedLook,
  SharedButtonJoint,
} from '../button/joint'

export type ButtonGroupOrientation = 'horizontal' | 'vertical'

interface ButtonProps {
  size?: ButtonSize
}

interface GroupPartTypes {
  textType: ElementType<never>
  separatorType: ElementType<never>
}

// Any other control draws its own border, so it would sit inside a second one.
export function areAllGroupParts(
  childList: ReactNode[],
  { textType, separatorType }: GroupPartTypes,
): boolean {
  return childList.every(function isGroupPart(child) {
    if (isValidElement(child) == false) {
      return false
    }

    return (
      joinableControls.has(child.type) ||
      child.type == textType ||
      child.type == separatorType
    )
  })
}

interface Joining {
  orientation: ButtonGroupOrientation
  design: Design
  separatorType: ElementType<never>
  // The line around the group and between its parts.
  lineWidth: number
  cellStyle: StyleProp<ViewStyle>
  lineBeforeStyle: StyleProp<ViewStyle>
  lineAboveStyle: StyleProp<ViewStyle>
}

// Gives every part a place of its own, and tells it where it stands.
export function joinChildren(childList: ReactNode[], joining: Joining) {
  const { orientation, separatorType, cellStyle } = joining
  const partHeight = readPartHeight(childList, joining)

  function isSeparator(child: ReactNode): boolean {
    return isValidElement(child) && child.type == separatorType
  }

  return childList.map(function joinChild(child, position) {
    if (isSeparator(child)) {
      return child
    }

    const previousChild = childList[position - 1]
    const needsOwnLine = position > 0 && isSeparator(previousChild) == false
    const lineLook = pickOwnLine(needsOwnLine, joining)
    const childKey = readChildKey(child, position)

    const joint = {
      isFirst: position == 0,
      isLast: position == childList.length - 1,
      orientation,
      partHeight,
    }

    return (
      <View key={childKey} style={[cellStyle, lineLook]}>
        <SharedButtonJoint value={joint}>{child}</SharedButtonJoint>
      </View>
    )
  })
}

// Text is as tall as the buttons beside it, less the group's outline.
function readPartHeight(
  childList: ReactNode[],
  { design, lineWidth }: Joining,
): number {
  for (const child of childList) {
    if (isValidElement<ButtonProps>(child) == false) {
      continue
    }

    const readControlHeight = joinableControls.get(child.type)

    if (readControlHeight != null) {
      const height = readControlHeight(design, child.props.size)

      return height - lineWidth * 2
    }
  }

  return design.controlHeight - lineWidth * 2
}

function readChildKey(child: ReactNode, position: number) {
  if (isValidElement(child) && child.key != null) {
    return child.key
  }

  return position
}

function pickOwnLine(
  needsOwnLine: boolean,
  { orientation, lineAboveStyle, lineBeforeStyle }: Joining,
): StyleProp<ViewStyle> {
  if (needsOwnLine == false) {
    return null
  }

  if (orientation == 'vertical') {
    return lineAboveStyle
  }

  return lineBeforeStyle
}

// The look of a text that stands in a group. Null outside one.
export function useJoinedText(stretchStyle: ViewStyle): StyleProp<ViewStyle> {
  const design = useDesign()
  const joint = useContext(SharedButtonJoint)

  if (joint == null) {
    return null
  }

  const joinedLook = readJoinedLook(joint, design)
  const partSize = { minHeight: joint.partHeight }

  // In a column nothing says how high a part may grow, and a phone lets it grow
  // over the whole screen.
  if (joint.orientation == 'vertical' && Platform.OS != 'web') {
    return [partSize, joinedLook]
  }

  return [stretchStyle, partSize, joinedLook]
}
