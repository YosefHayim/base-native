import { createContext, type ReactNode, useContext } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

type BubbleVariant =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'tinted'
  | 'outline'
  | 'ghost'
  | 'destructive'

type BubbleAlign = 'start' | 'end'

type BubbleSide = 'top' | 'bottom'

interface BubbleLook {
  plate:
    | Styles['defaultPlate']
    | Styles['secondaryPlate']
    | Styles['mutedPlate']
    | Styles['tintedPlate']
    | Styles['outlinePlate']
    | Styles['ghostPlate']
    | Styles['destructivePlate']
  label:
    | Styles['defaultLabel']
    | Styles['secondaryLabel']
    | Styles['mutedLabel']
    | Styles['tintedLabel']
    | Styles['outlineLabel']
    | Styles['ghostLabel']
    | Styles['destructiveLabel']
  width: Styles['cappedWidth'] | Styles['fullWidth']
}

type BubbleAlignLook = Styles['alignStart'] | Styles['alignEnd']

type BubbleSideLook = Styles['reactionsTop'] | Styles['reactionsBottom']

type BubbleReactionsAlignLook =
  Styles['reactionsStart'] | Styles['reactionsEnd']

interface BubbleTextProps {
  children: ReactNode
  labelLook: StyleProp<TextStyle>
}

interface BubbleGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface BubbleProps {
  children: ReactNode
  variant?: BubbleVariant
  align?: BubbleAlign
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset | undefined
}

interface BubbleContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface BubbleReactionsProps {
  children: ReactNode
  side?: BubbleSide
  align?: BubbleAlign
  style?: StyleProp<ViewStyle>
}

function BubbleText({ children, labelLook }: BubbleTextProps) {
  if (typeof children == 'string') {
    return <Text style={labelLook}>{children}</Text>
  }

  return children
}

export function BubbleGroup({ children, style }: BubbleGroupProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.group, style]}>{children}</View>
}

export function Bubble({
  children,
  variant = 'primary',
  align = 'start',
  style,
  entrance,
}: BubbleProps) {
  const styles = useStyles(createStyles)
  const chosenLook = pickBubbleLook(variant, styles)
  const chosenAlign = pickBubbleAlign(align, styles)
  const bubbleLook = [styles.bubble, chosenAlign, chosenLook.width, style]

  return (
    <Entrance preset={entrance}>
      <SharedBubbleVariant value={variant}>
        <View style={bubbleLook}>{children}</View>
      </SharedBubbleVariant>
    </Entrance>
  )
}

export function BubbleContent({ children, style }: BubbleContentProps) {
  const styles = useStyles(createStyles)
  const variant = useContext(SharedBubbleVariant)
  const chosenLook = pickBubbleLook(variant, styles)
  const contentLook = [styles.content, chosenLook.plate, style]
  const messageLook = [styles.message, chosenLook.label]

  return (
    <View style={contentLook}>
      <BubbleText labelLook={messageLook}>{children}</BubbleText>
    </View>
  )
}

export function BubbleReactions({
  children,
  side = 'bottom',
  align = 'end',
  style,
}: BubbleReactionsProps) {
  const styles = useStyles(createStyles)
  const sideLook = pickReactionsSide(side, styles)
  const alignLook = pickReactionsAlign(align, styles)
  const reactionsLook = [styles.reactions, sideLook, alignLook, style]

  return (
    <View style={reactionsLook}>
      <BubbleText labelLook={styles.reactionLabel}>{children}</BubbleText>
    </View>
  )
}

const bubbleMaxWidth = '80%'
const reactionAboveMessage = 1

// The reaction hangs three quarters of its own height past the bubble edge.
const reactionHangOut = '75%'
const reactionHangUp = '-75%'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      flexDirection: 'column',
      alignSelf: 'stretch',
      minWidth: 0,
      gap: design.actionGap,
    },
    bubble: {
      flexDirection: 'column',
      // A long message can shrink to the width cap.
      minWidth: 0,
    },
    cappedWidth: {
      maxWidth: bubbleMaxWidth,
    },
    fullWidth: {
      alignSelf: 'stretch',
    },
    alignStart: {
      alignSelf: 'flex-start',
    },
    alignEnd: {
      alignSelf: 'flex-end',
    },
    content: {
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      padding: design.fieldPaddingHorizontal,
    },
    message: {
      flexShrink: 1,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    defaultPlate: {
      backgroundColor: design.primary,
    },
    defaultLabel: {
      color: design.primaryForeground,
    },
    secondaryPlate: {
      backgroundColor: design.secondary,
    },
    secondaryLabel: {
      color: design.secondaryForeground,
    },
    mutedPlate: {
      backgroundColor: design.secondary,
    },
    mutedLabel: {
      color: design.foreground,
    },
    tintedPlate: {
      backgroundColor: design.accent,
    },
    tintedLabel: {
      color: design.foreground,
    },
    outlinePlate: {
      backgroundColor: design.background,
      borderColor: design.border,
      borderWidth: 1,
    },
    outlineLabel: {
      color: design.foreground,
    },
    ghostPlate: {
      backgroundColor: design.transparent,
    },
    ghostLabel: {
      color: design.foreground,
    },
    destructivePlate: {
      backgroundColor: design.secondary,
    },
    destructiveLabel: {
      color: design.destructiveInk,
    },
    reactions: {
      position: 'absolute',
      zIndex: reactionAboveMessage,
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.secondary,
      // A ring in the page colour cuts the reaction out of the bubble under it.
      borderWidth: design.switchInset,
      borderColor: design.background,
      borderRadius: design.radiusLarge,
      gap: design.captionGap,
      paddingHorizontal: design.captionGap,
      paddingVertical: design.switchInset,
    },
    reactionsTop: {
      top: 0,
      transform: [{ translateY: reactionHangUp }],
    },
    reactionsBottom: {
      bottom: 0,
      transform: [{ translateY: reactionHangOut }],
    },
    reactionsStart: {
      start: design.fieldPaddingHorizontal,
    },
    reactionsEnd: {
      end: design.fieldPaddingHorizontal,
    },
    reactionLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickBubbleLook(variant: BubbleVariant, styles: Styles): BubbleLook {
  switch (variant) {
    case 'primary':
      return {
        plate: styles.defaultPlate,
        label: styles.defaultLabel,
        width: styles.cappedWidth,
      }

    case 'secondary':
      return {
        plate: styles.secondaryPlate,
        label: styles.secondaryLabel,
        width: styles.cappedWidth,
      }

    case 'muted':
      return {
        plate: styles.mutedPlate,
        label: styles.mutedLabel,
        width: styles.cappedWidth,
      }

    case 'tinted':
      return {
        plate: styles.tintedPlate,
        label: styles.tintedLabel,
        width: styles.cappedWidth,
      }

    case 'outline':
      return {
        plate: styles.outlinePlate,
        label: styles.outlineLabel,
        width: styles.cappedWidth,
      }

    case 'ghost':
      return {
        plate: styles.ghostPlate,
        label: styles.ghostLabel,
        width: styles.fullWidth,
      }

    case 'destructive':
      return {
        plate: styles.destructivePlate,
        label: styles.destructiveLabel,
        width: styles.cappedWidth,
      }
  }
}

function pickBubbleAlign(align: BubbleAlign, styles: Styles): BubbleAlignLook {
  switch (align) {
    case 'start':
      return styles.alignStart

    case 'end':
      return styles.alignEnd
  }
}

function pickReactionsSide(side: BubbleSide, styles: Styles): BubbleSideLook {
  switch (side) {
    case 'top':
      return styles.reactionsTop

    case 'bottom':
      return styles.reactionsBottom
  }
}

function pickReactionsAlign(
  align: BubbleAlign,
  styles: Styles,
): BubbleReactionsAlignLook {
  switch (align) {
    case 'start':
      return styles.reactionsStart

    case 'end':
      return styles.reactionsEnd
  }
}

// A View does not pass color down to its text.
const SharedBubbleVariant = createContext<BubbleVariant>('primary')

prepareStyles(createStyles)
