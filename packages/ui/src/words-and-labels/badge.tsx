import type { ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'

export type BadgeVariant =
  'primary' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link'

interface BadgeColors {
  backgroundColor: string
  borderColor: string
  color: string
  textDecorationLine: 'none' | 'underline'
}

interface BadgeLook {
  plate: Looks['defaultPlate']
  label: Looks['defaultLabel']
}

interface BadgeChildProps {
  children: ReactNode
  labelLook: Looks['defaultLabel']
}

interface BadgeProps {
  children: ReactNode
  style?: ViewStyle
  variant?: BadgeVariant
  entrance?: EntrancePreset
}

function BadgeChild({ children, labelLook }: BadgeChildProps) {
  const looks = useLooks(describeLooks)
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return (
      <Text numberOfLines={1} style={[looks.label, labelLook]}>
        {children}
      </Text>
    )
  }

  return children
}

export function Badge({
  children,
  style,
  variant = 'primary',
  entrance,
}: BadgeProps) {
  const looks = useLooks(describeLooks)
  const chosenLook = pickBadgeLook(variant, looks)

  return (
    <Entrance preset={entrance}>
      <View style={[looks.plate, chosenLook.plate, style]}>
        <BadgeChild labelLook={chosenLook.label}>{children}</BadgeChild>
      </View>
    </Entrance>
  )
}

function describeLooks(design: Design) {
  const defaultColors = pickBadgeColors('primary', design)
  const secondaryColors = pickBadgeColors('secondary', design)
  const destructiveColors = pickBadgeColors('destructive', design)
  const outlineColors = pickBadgeColors('outline', design)
  const ghostColors = pickBadgeColors('ghost', design)
  const linkColors = pickBadgeColors('link', design)

  const looks = StyleSheet.create({
    plate: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      maxWidth: '100%',
      minHeight: 26,
      borderRadius: 13,
      borderWidth: 1,
      gap: design.captionGap,
      paddingHorizontal: 10,
    },
    label: {
      flexShrink: 1,
      fontSize: 13,
      fontWeight: '500',
    },
    defaultPlate: {
      backgroundColor: defaultColors.backgroundColor,
      borderColor: defaultColors.borderColor,
    },
    defaultLabel: {
      color: defaultColors.color,
      textDecorationLine: defaultColors.textDecorationLine,
    },
    secondaryPlate: {
      backgroundColor: secondaryColors.backgroundColor,
      borderColor: secondaryColors.borderColor,
    },
    secondaryLabel: {
      color: secondaryColors.color,
      textDecorationLine: secondaryColors.textDecorationLine,
    },
    destructivePlate: {
      backgroundColor: destructiveColors.backgroundColor,
      borderColor: destructiveColors.borderColor,
    },
    destructiveLabel: {
      color: destructiveColors.color,
      textDecorationLine: destructiveColors.textDecorationLine,
    },
    outlinePlate: {
      backgroundColor: outlineColors.backgroundColor,
      borderColor: outlineColors.borderColor,
    },
    outlineLabel: {
      color: outlineColors.color,
      textDecorationLine: outlineColors.textDecorationLine,
    },
    ghostPlate: {
      backgroundColor: ghostColors.backgroundColor,
      borderColor: ghostColors.borderColor,
    },
    ghostLabel: {
      color: ghostColors.color,
      textDecorationLine: ghostColors.textDecorationLine,
    },
    linkPlate: {
      backgroundColor: linkColors.backgroundColor,
      borderColor: linkColors.borderColor,
    },
    linkLabel: {
      color: linkColors.color,
      textDecorationLine: linkColors.textDecorationLine,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function pickBadgeColors(
  variant: BadgeVariant,
  design: Design,
): BadgeColors {
  switch (variant) {
    case 'primary':
      return {
        backgroundColor: design.primary,
        borderColor: design.transparent,
        color: design.primaryForeground,
        textDecorationLine: 'none',
      }

    case 'secondary':
      return {
        backgroundColor: design.secondary,
        borderColor: design.transparent,
        color: design.secondaryForeground,
        textDecorationLine: 'none',
      }

    case 'destructive':
      return {
        backgroundColor: design.destructive,
        borderColor: design.transparent,
        color: design.destructiveForeground,
        textDecorationLine: 'none',
      }

    case 'outline':
      return {
        backgroundColor: design.transparent,
        borderColor: design.border,
        color: design.foreground,
        textDecorationLine: 'none',
      }

    case 'ghost':
      return {
        backgroundColor: design.transparent,
        borderColor: design.transparent,
        color: design.foreground,
        textDecorationLine: 'none',
      }

    case 'link':
      return {
        backgroundColor: design.transparent,
        borderColor: design.transparent,
        color: design.primaryInk,
        textDecorationLine: 'underline',
      }
  }
}

function pickBadgeLook(variant: BadgeVariant, looks: Looks): BadgeLook {
  switch (variant) {
    case 'primary':
      return {
        plate: looks.defaultPlate,
        label: looks.defaultLabel,
      }

    case 'secondary':
      return {
        plate: looks.secondaryPlate,
        label: looks.secondaryLabel,
      }

    case 'destructive':
      return {
        plate: looks.destructivePlate,
        label: looks.destructiveLabel,
      }

    case 'outline':
      return {
        plate: looks.outlinePlate,
        label: looks.outlineLabel,
      }

    case 'ghost':
      return {
        plate: looks.ghostPlate,
        label: looks.ghostLabel,
      }

    case 'link':
      return {
        plate: looks.linkPlate,
        label: looks.linkLabel,
      }
  }
}

prepareLooks(describeLooks)
