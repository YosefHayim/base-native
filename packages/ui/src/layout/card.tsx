import { Children, isValidElement, type ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import { splitPlace } from '../motion/style-places'
import { Text } from '../words-and-labels/text/text'

interface CardProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CardHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CardTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface CardDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface CardActionProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CardContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CardFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function Card({ children, style, entrance }: CardProps) {
  const styles = useStyles(createStyles)
  const { place, look } = splitPlace(style, styles.card)

  return (
    <Entrance preset={entrance} style={[styles.fill, place]}>
      <View style={look}>{children}</View>
    </Entrance>
  )
}

export function CardHeader({ children, style }: CardHeaderProps) {
  const styles = useStyles(createStyles)
  const hasAction = Children.toArray(children).some(
    function isCardAction(child) {
      return isValidElement(child) && child.type == CardAction
    },
  )

  if (hasAction) {
    return (
      <View style={[styles.header, styles.headerWithAction, style]}>
        {children}
      </View>
    )
  }

  return <View style={[styles.header, style]}>{children}</View>
}

export function CardTitle({ children, style }: CardTitleProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.title, style]}>{children}</Text>
}

export function CardDescription({ children, style }: CardDescriptionProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.description, style]}>{children}</Text>
}

export function CardAction({ children, style }: CardActionProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.action, style]}>{children}</View>
}

export function CardContent({ children, style }: CardContentProps) {
  if (style == null) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

export function CardFooter({ children, style }: CardFooterProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.footer, style]}>{children}</View>
}

// The corner action is out of flow, so the title and description keep this much clear.
const ACTION_SLOT_WIDTH = 64

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    fill: {
      width: '100%',
    },
    card: {
      flexDirection: 'column',
      gap: design.dialogGap,
      width: '100%',
      padding: design.dialogPadding,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.card,
    },
    header: {
      gap: design.captionGap,
    },
    headerWithAction: {
      paddingEnd: ACTION_SLOT_WIDTH,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    action: {
      position: 'absolute',
      top: 0,
      end: 0,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
