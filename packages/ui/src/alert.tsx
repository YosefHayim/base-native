import { createContext, type ReactNode, useContext } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

type AlertVariant = 'default' | 'destructive'

interface AlertColors {
  backgroundColor: string
  borderColor: string
  titleColor: string
  descriptionColor: string
}

export function pickAlertColors(variant: AlertVariant): AlertColors {
  switch (variant) {
    case 'default':
      return {
        backgroundColor: theme.card,
        borderColor: theme.border,
        titleColor: theme.foreground,
        descriptionColor: theme.mutedForeground,
      }

    case 'destructive':
      return {
        backgroundColor: theme.card,
        borderColor: theme.border,
        titleColor: theme.destructive,
        descriptionColor: theme.destructive,
      }
  }
}

// A View does not pass color down to its text.
const sharedAlertVariant = createContext<AlertVariant>('default')

interface AlertProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  variant?: AlertVariant
}

interface AlertTextProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

const defaultColors = pickAlertColors('default')
const destructiveColors = pickAlertColors('destructive')
const alertBorderWidth = 1

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
    gap: theme.captionGap,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    paddingVertical: theme.buttonPaddingSmall,
    borderWidth: alertBorderWidth,
    borderRadius: theme.radiusLarge,
  },
  defaultPlate: {
    backgroundColor: defaultColors.backgroundColor,
    borderColor: defaultColors.borderColor,
  },
  destructivePlate: {
    backgroundColor: destructiveColors.backgroundColor,
    borderColor: destructiveColors.borderColor,
  },
  title: {
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  description: {
    fontSize: theme.labelSize,
  },
  defaultTitle: {
    color: defaultColors.titleColor,
  },
  destructiveTitle: {
    color: destructiveColors.titleColor,
  },
  defaultDescription: {
    color: defaultColors.descriptionColor,
  },
  destructiveDescription: {
    color: destructiveColors.descriptionColor,
  },
})

interface AlertLook {
  plate: (typeof looks)['defaultPlate'] | (typeof looks)['destructivePlate']
  title: (typeof looks)['defaultTitle'] | (typeof looks)['destructiveTitle']
  description:
    | (typeof looks)['defaultDescription']
    | (typeof looks)['destructiveDescription']
}

function pickAlertLook(variant: AlertVariant): AlertLook {
  switch (variant) {
    case 'default':
      return {
        plate: looks.defaultPlate,
        title: looks.defaultTitle,
        description: looks.defaultDescription,
      }

    case 'destructive':
      return {
        plate: looks.destructivePlate,
        title: looks.destructiveTitle,
        description: looks.destructiveDescription,
      }
  }
}

export function Alert({ children, style, variant = 'default' }: AlertProps) {
  const chosenLook = pickAlertLook(variant)
  const alertLook = [looks.plate, chosenLook.plate, style]

  return (
    <sharedAlertVariant.Provider value={variant}>
      <View accessibilityRole="alert" style={alertLook}>
        {children}
      </View>
    </sharedAlertVariant.Provider>
  )
}

export function AlertTitle({ children, style }: AlertTextProps) {
  const variant = useContext(sharedAlertVariant)
  const chosenLook = pickAlertLook(variant)
  const alertTitleLook = [looks.title, chosenLook.title, style]
  const titleLineCount = 1

  return (
    <Text numberOfLines={titleLineCount} style={alertTitleLook}>
      {children}
    </Text>
  )
}

export function AlertDescription({ children, style }: AlertTextProps) {
  const variant = useContext(sharedAlertVariant)
  const chosenLook = pickAlertLook(variant)
  const alertDescriptionLook = [
    looks.description,
    chosenLook.description,
    style,
  ]

  return <Text style={alertDescriptionLook}>{children}</Text>
}
