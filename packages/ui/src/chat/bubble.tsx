import { createContext, type ReactNode, useContext } from 'react'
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
    | Looks['defaultPlate']
    | Looks['secondaryPlate']
    | Looks['mutedPlate']
    | Looks['tintedPlate']
    | Looks['outlinePlate']
    | Looks['ghostPlate']
    | Looks['destructivePlate']
  label:
    | Looks['defaultLabel']
    | Looks['secondaryLabel']
    | Looks['mutedLabel']
    | Looks['tintedLabel']
    | Looks['outlineLabel']
    | Looks['ghostLabel']
    | Looks['destructiveLabel']
  width: Looks['cappedWidth'] | Looks['fullWidth']
}

type BubbleAlignLook = Looks['alignStart'] | Looks['alignEnd']

type BubbleSideLook = Looks['reactionsTop'] | Looks['reactionsBottom']

type BubbleReactionsAlignLook = Looks['reactionsStart'] | Looks['reactionsEnd']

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
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={labelLook}>{children}</Text>
  }

  return children
}

export function BubbleGroup({ children, style }: BubbleGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

export function Bubble({
  children,
  variant = 'primary',
  align = 'start',
  style,
  entrance,
}: BubbleProps) {
  const looks = useLooks(describeLooks)
  const chosenLook = pickBubbleLook(variant, looks)
  const chosenAlign = pickBubbleAlign(align, looks)
  const bubbleLook = [looks.bubble, chosenAlign, chosenLook.width, style]

  return (
    <Entrance preset={entrance}>
      <sharedBubbleVariant.Provider value={variant}>
        <View style={bubbleLook}>{children}</View>
      </sharedBubbleVariant.Provider>
    </Entrance>
  )
}

export function BubbleContent({ children, style }: BubbleContentProps) {
  const looks = useLooks(describeLooks)
  const variant = useContext(sharedBubbleVariant)
  const chosenLook = pickBubbleLook(variant, looks)
  const contentLook = [looks.content, chosenLook.plate, style]
  const messageLook = [looks.message, chosenLook.label]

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
  const looks = useLooks(describeLooks)
  const sideLook = pickReactionsSide(side, looks)
  const alignLook = pickReactionsAlign(align, looks)
  const reactionsLook = [looks.reactions, sideLook, alignLook, style]

  return (
    <View style={reactionsLook}>
      <BubbleText labelLook={looks.reactionLabel}>{children}</BubbleText>
    </View>
  )
}

const bubbleMaxWidth = '80%'
const outlineBorderWidth = 1
const reactionAboveMessage = 1

// The reaction hangs three quarters of its own height past the bubble edge.
const reactionHangOut = '75%'
const reactionHangUp = '-75%'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      borderWidth: outlineBorderWidth,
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickBubbleLook(variant: BubbleVariant, looks: Looks): BubbleLook {
  switch (variant) {
    case 'primary':
      return {
        plate: looks.defaultPlate,
        label: looks.defaultLabel,
        width: looks.cappedWidth,
      }

    case 'secondary':
      return {
        plate: looks.secondaryPlate,
        label: looks.secondaryLabel,
        width: looks.cappedWidth,
      }

    case 'muted':
      return {
        plate: looks.mutedPlate,
        label: looks.mutedLabel,
        width: looks.cappedWidth,
      }

    case 'tinted':
      return {
        plate: looks.tintedPlate,
        label: looks.tintedLabel,
        width: looks.cappedWidth,
      }

    case 'outline':
      return {
        plate: looks.outlinePlate,
        label: looks.outlineLabel,
        width: looks.cappedWidth,
      }

    case 'ghost':
      return {
        plate: looks.ghostPlate,
        label: looks.ghostLabel,
        width: looks.fullWidth,
      }

    case 'destructive':
      return {
        plate: looks.destructivePlate,
        label: looks.destructiveLabel,
        width: looks.cappedWidth,
      }
  }
}

function pickBubbleAlign(align: BubbleAlign, looks: Looks): BubbleAlignLook {
  switch (align) {
    case 'start':
      return looks.alignStart

    case 'end':
      return looks.alignEnd
  }
}

function pickReactionsSide(side: BubbleSide, looks: Looks): BubbleSideLook {
  switch (side) {
    case 'top':
      return looks.reactionsTop

    case 'bottom':
      return looks.reactionsBottom
  }
}

function pickReactionsAlign(
  align: BubbleAlign,
  looks: Looks,
): BubbleReactionsAlignLook {
  switch (align) {
    case 'start':
      return looks.reactionsStart

    case 'end':
      return looks.reactionsEnd
  }
}

// A View does not pass color down to its text.
const sharedBubbleVariant = createContext<BubbleVariant>('primary')

prepareLooks(describeLooks)
