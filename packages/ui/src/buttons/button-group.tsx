import { Children, isValidElement, type ReactNode, useContext } from 'react'
import {
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import type { ButtonSize } from './button'
import {
  type ButtonJoint,
  joinableControls,
  readJoinedLook,
  SharedButtonJoint,
} from './button-joint'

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

type ButtonGroupDirection = Styles['groupHorizontal'] | Styles['groupVertical']

type ButtonGroupSeparatorAxis =
  Styles['separatorVertical'] | Styles['separatorHorizontal']

function ButtonGroupTextChild({ children }: ButtonGroupTextChildProps) {
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    return <Text style={styles.label}>{children}</Text>
  }

  return children
}

export function ButtonGroup({
  children,
  orientation = 'horizontal',
  style,
  entrance,
}: ButtonGroupProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const chosenDirection = pickButtonGroupDirection(orientation, styles)
  const childList = Children.toArray(children)

  // Any other control draws its own border, so it would sit inside a second one.
  if (childList.every(isGroupPart) == false) {
    return (
      <Entrance preset={entrance}>
        <View style={[chosenDirection, style]}>{children}</View>
      </Entrance>
    )
  }

  const partHeight = readPartHeight(childList, design)
  const joinedChildren = childList.map(function joinChild(child, position) {
    if (isSeparator(child)) {
      return child
    }

    const previousChild = childList[position - 1]
    const needsOwnRule = position > 0 && isSeparator(previousChild) == false
    const ruleLook = pickOwnRule(orientation, needsOwnRule, styles)
    const childKey = readChildKey(child, position)

    const joint = {
      isFirst: position == 0,
      isLast: position == childList.length - 1,
      orientation,
      partHeight,
    }

    return (
      <View key={childKey} style={[styles.cell, ruleLook]}>
        <SharedButtonJoint value={joint}>{child}</SharedButtonJoint>
      </View>
    )
  })

  return (
    <Entrance preset={entrance}>
      <View style={[styles.group, chosenDirection, style]}>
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
    joinableControls.has(child.type) ||
    child.type == ButtonGroupText ||
    child.type == ButtonGroupSeparator
  )
}

// Text is as tall as the buttons beside it, less the group's outline.
function readPartHeight(childList: ReactNode[], design: Design): number {
  for (const child of childList) {
    if (isValidElement<ButtonProps>(child) == false) {
      continue
    }

    const readControlHeight = joinableControls.get(child.type)

    if (readControlHeight != null) {
      const height = readControlHeight(design, child.props.size)

      return height - RULE_THICKNESS * 2
    }
  }

  return design.controlHeight - RULE_THICKNESS * 2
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
  styles: Styles,
): StyleProp<ViewStyle> {
  if (needsOwnRule == false) {
    return null
  }

  if (orientation == 'vertical') {
    return styles.ruleAbove
  }

  return styles.ruleBefore
}

export function ButtonGroupText({ children, style }: ButtonGroupTextProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const joint = useContext(SharedButtonJoint)
  const joinedLook = pickJoinedText(joint, styles, design)

  return (
    <View style={[styles.row, joinedLook, style]}>
      <ButtonGroupTextChild>{children}</ButtonGroupTextChild>
    </View>
  )
}

function pickJoinedText(
  joint: ButtonJoint | null,
  styles: Styles,
  design: Design,
): StyleProp<ViewStyle> {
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

  return [styles.joinedRow, partSize, joinedLook]
}

export function ButtonGroupSeparator({
  orientation = 'vertical',
  style,
}: ButtonGroupSeparatorProps) {
  const styles = useStyles(createStyles)
  const chosenAxis = pickButtonGroupSeparatorAxis(orientation, styles)

  return <View style={[styles.separator, chosenAxis, style]} />
}

const RULE_THICKNESS = 1

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      borderWidth: RULE_THICKNESS,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    cell: {
      flexShrink: 1,
      borderColor: design.border,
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
      borderColor: design.border,
      backgroundColor: design.secondary,
      paddingHorizontal: design.buttonPaddingHorizontal,
      borderRadius: design.radiusMedium,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    separator: {
      alignSelf: 'stretch',
      backgroundColor: design.border,
    },
    separatorVertical: {
      width: RULE_THICKNESS,
    },
    separatorHorizontal: {
      height: RULE_THICKNESS,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickButtonGroupDirection(
  orientation: ButtonGroupOrientation,
  styles: Styles,
): ButtonGroupDirection {
  switch (orientation) {
    case 'horizontal':
      return styles.groupHorizontal

    case 'vertical':
      return styles.groupVertical
  }
}

function pickButtonGroupSeparatorAxis(
  orientation: ButtonGroupOrientation,
  styles: Styles,
): ButtonGroupSeparatorAxis {
  switch (orientation) {
    case 'horizontal':
      return styles.separatorHorizontal

    case 'vertical':
      return styles.separatorVertical
  }
}

prepareStyles(createStyles)
