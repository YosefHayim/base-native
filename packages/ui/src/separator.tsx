import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const SEPARATOR_THICKNESS = 1

export type SeparatorOrientation = 'horizontal' | 'vertical'

interface SeparatorProps {
  orientation?: SeparatorOrientation
  decorative?: boolean
  style?: StyleProp<ViewStyle>
}

const looks = StyleSheet.create({
  horizontal: {
    height: SEPARATOR_THICKNESS,
    width: '100%',
    backgroundColor: theme.border,
  },
  vertical: {
    width: SEPARATOR_THICKNESS,
    height: theme.controlHeight,
    backgroundColor: theme.border,
  },
})

type SeparatorLook = (typeof looks)['horizontal'] | (typeof looks)['vertical']

function pickSeparatorLook(orientation: SeparatorOrientation): SeparatorLook {
  switch (orientation) {
    case 'horizontal':
      return looks.horizontal

    case 'vertical':
      return looks.vertical
  }
}

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  style,
}: SeparatorProps) {
  const chosenLook = pickSeparatorLook(orientation)

  const isDecorative = decorative

  if (isDecorative) {
    return (
      <View
        accessibilityRole="none"
        accessible={false}
        style={[chosenLook, style]}
      />
    )
  }

  return <View accessibilityRole="none" style={[chosenLook, style]} />
}
