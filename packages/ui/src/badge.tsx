import type { ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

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

function describeLooks(theme: Theme) {
  const defaultColors = pickBadgeColors('primary', theme)
  const secondaryColors = pickBadgeColors('secondary', theme)
  const destructiveColors = pickBadgeColors('destructive', theme)
  const outlineColors = pickBadgeColors('outline', theme)
  const ghostColors = pickBadgeColors('ghost', theme)
  const linkColors = pickBadgeColors('link', theme)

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
      gap: theme.captionGap,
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
  theme: Theme,
): BadgeColors {
  switch (variant) {
    case 'primary':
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
        color: theme.primaryInk,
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
