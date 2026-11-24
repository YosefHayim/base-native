import type { ReactNode } from 'react'
import { StyleSheet, Text, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type BadgeVariant =
  | 'default'
  | 'secondary'
  | 'destructive'
  | 'outline'
  | 'ghost'
  | 'link'

interface BadgeColors {
  backgroundColor: string
  borderColor: string
  color: string
  textDecorationLine: 'none' | 'underline'
}

export function pickBadgeColors(variant: BadgeVariant): BadgeColors {
  switch (variant) {
    case 'default':
      return {
        backgroundColor: theme.primary,
        borderColor: theme.transparent,
        color: theme.primaryForeground,
        textDecorationLine: 'none',
      }

    case 'secondary':
      return {
        backgroundColor: theme.secondary,
        borderColor: theme.transparent,
        color: theme.secondaryForeground,
        textDecorationLine: 'none',
      }

    case 'destructive':
      return {
        backgroundColor: theme.destructive,
        borderColor: theme.transparent,
        color: theme.destructiveForeground,
        textDecorationLine: 'none',
      }

    case 'outline':
      return {
        backgroundColor: theme.transparent,
        borderColor: theme.border,
        color: theme.foreground,
        textDecorationLine: 'none',
      }

    case 'ghost':
      return {
        backgroundColor: theme.transparent,
        borderColor: theme.transparent,
        color: theme.foreground,
        textDecorationLine: 'none',
      }

    case 'link':
      return {
        backgroundColor: theme.transparent,
        borderColor: theme.transparent,
        color: theme.primary,
        textDecorationLine: 'underline',
      }
  }
}

const defaultColors = pickBadgeColors('default')
const secondaryColors = pickBadgeColors('secondary')
const destructiveColors = pickBadgeColors('destructive')
const outlineColors = pickBadgeColors('outline')
const ghostColors = pickBadgeColors('ghost')
const linkColors = pickBadgeColors('link')

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // Shorter than this height, so the radius reads as the shadcn pill.
    borderRadius: theme.controlHeightExtraSmall,
    borderWidth: 1,
    gap: theme.captionGap,
    paddingHorizontal: theme.actionGap,
    // The shadcn badge pads 2px vertically, and this is the 2px token.
    paddingVertical: theme.switchInset,
  },
  label: {
    fontSize: theme.labelSize,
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

interface BadgeLook {
  plate: (typeof looks)['defaultPlate']
  label: (typeof looks)['defaultLabel']
}

function pickBadgeLook(variant: BadgeVariant): BadgeLook {
  switch (variant) {
    case 'default':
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

interface BadgeChildProps {
  children: ReactNode
  labelLook: (typeof looks)['defaultLabel']
}

function BadgeChild({ children, labelLook }: BadgeChildProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={[looks.label, labelLook]}>{children}</Text>
  }

  return children
}

interface BadgeProps {
  children: ReactNode
  style?: ViewStyle
  variant?: BadgeVariant
  entrance?: EntrancePreset
}

export function Badge({
  children,
  style,
  variant = 'default',
  entrance = 'rise',
}: BadgeProps) {
  const chosenLook = pickBadgeLook(variant)

  return (
    <Entrance preset={entrance}>
      <View style={[looks.plate, chosenLook.plate, style]}>
        <BadgeChild labelLook={chosenLook.label}>{children}</BadgeChild>
      </View>
    </Entrance>
  )
}
