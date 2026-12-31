import { Children, type ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { splitPlace } from '../motion/style-places'
import { Text } from '../words-and-labels/text'
import {
  areAllGroupParts,
  type ButtonGroupOrientation,
  joinChildren,
  useJoinedText,
} from './button-group-parts'

export type { ButtonGroupOrientation } from './button-group-parts'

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

interface ButtonGroupSeparatorProps {
  orientation?: ButtonGroupOrientation
  style?: StyleProp<ViewStyle>
}

export function ButtonGroup({
  children,
  orientation = 'horizontal',
  style,
  entrance,
}: ButtonGroupProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const childList = Children.toArray(children)
  let direction: ViewStyle = styles.groupHorizontal

  if (orientation == 'vertical') {
    direction = styles.groupVertical
  }

  const isJoinable = areAllGroupParts(childList, {
    textType: ButtonGroupText,
    separatorType: ButtonGroupSeparator,
  })

  if (isJoinable == false) {
    const { place, look } = splitPlace([direction, style])

    return (
      <Entrance preset={entrance} style={place}>
        <View style={look}>{children}</View>
      </Entrance>
    )
  }

  const joinedChildren = joinChildren(childList, {
    orientation,
    design,
    separatorType: ButtonGroupSeparator,
    lineWidth: LINE_WIDTH,
    cellStyle: styles.cell,
    lineBeforeStyle: styles.lineBefore,
    lineAboveStyle: styles.lineAbove,
  })

  const { place, look } = splitPlace([styles.group, direction, style])

  return (
    <Entrance preset={entrance} style={place}>
      <View style={look}>{joinedChildren}</View>
    </Entrance>
  )
}

export function ButtonGroupText({ children, style }: ButtonGroupTextProps) {
  const styles = useStyles(createStyles)
  const joinedLook = useJoinedText(styles.joinedRow)

  return (
    <View style={[styles.row, joinedLook, style]}>
      <ButtonGroupTextChild>{children}</ButtonGroupTextChild>
    </View>
  )
}

function ButtonGroupTextChild({ children }: { children: ReactNode }) {
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    return <Text style={styles.label}>{children}</Text>
  }

  return children
}

// A separator lies across the group, so in a row it stands upright.
export function ButtonGroupSeparator({
  orientation = 'vertical',
  style,
}: ButtonGroupSeparatorProps) {
  const styles = useStyles(createStyles)
  let axis: ViewStyle = styles.separatorVertical

  if (orientation == 'horizontal') {
    axis = styles.separatorHorizontal
  }

  return <View style={[styles.separator, axis, style]} />
}

const LINE_WIDTH = 1

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      borderWidth: LINE_WIDTH,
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
    lineBefore: {
      borderStartWidth: LINE_WIDTH,
    },
    lineAbove: {
      borderTopWidth: LINE_WIDTH,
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
      borderWidth: LINE_WIDTH,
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
      width: LINE_WIDTH,
    },
    separatorHorizontal: {
      height: LINE_WIDTH,
    },
  })

  return styles
}

prepareStyles(createStyles)
