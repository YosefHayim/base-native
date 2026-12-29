import { Children, isValidElement, type ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'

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
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <View style={[looks.card, style]}>{children}</View>
    </Entrance>
  )
}

export function CardHeader({ children, style }: CardHeaderProps) {
  const looks = useLooks(describeLooks)
  const hasAction = Children.toArray(children).some(
    function isCardAction(child) {
      return isValidElement(child) && child.type == CardAction
    },
  )

  if (hasAction) {
    return (
      <View style={[looks.header, looks.headerWithAction, style]}>
        {children}
      </View>
    )
  }

  return <View style={[looks.header, style]}>{children}</View>
}

export function CardTitle({ children, style }: CardTitleProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.title, style]}>{children}</Text>
}

export function CardDescription({ children, style }: CardDescriptionProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.description, style]}>{children}</Text>
}

export function CardAction({ children, style }: CardActionProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.action, style]}>{children}</View>
}

export function CardContent({ children, style }: CardContentProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

export function CardFooter({ children, style }: CardFooterProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.footer, style]}>{children}</View>
}

// The corner action is out of flow, so the title and description keep this much clear.
const ACTION_SLOT_WIDTH = 64

const cardBorderWidth = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    card: {
      flexDirection: 'column',
      gap: design.dialogGap,
      width: '100%',
      padding: design.dialogPadding,
      borderWidth: cardBorderWidth,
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

  return looks
}

prepareLooks(describeLooks)
