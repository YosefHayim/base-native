import type { ReactNode } from 'react'
import { StyleSheet, Text, View, type ViewStyle } from 'react-native'

import { type BadgeVariant, pickBadgeColors } from './badge-logic'
import { theme } from './theme'

export type { BadgeVariant }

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
}

export function Badge({ children, style, variant = 'default' }: BadgeProps) {
  const chosenLook = pickBadgeLook(variant)

  return (
    <View style={[looks.plate, chosenLook.plate, style]}>
      <BadgeChild labelLook={chosenLook.label}>{children}</BadgeChild>
    </View>
  )
}
