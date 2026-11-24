import { StyleSheet, Text, View } from 'react-native'

import { theme } from './theme'

interface CreditCardProps {
  company: string
  holder: string
  lastDigits: string
  expiry: string
  width?: number
}

export function CreditCard({
  company,
  holder,
  lastDigits,
  expiry,
  width,
}: CreditCardProps) {
  const defaultCardWidth = 280
  const cardHeightRatio = 190 / 316
  const drawnWidth = width ?? defaultCardWidth
  const drawnHeight = drawnWidth * cardHeightRatio

  return (
    <View style={[looks.card, { width: drawnWidth, height: drawnHeight }]}>
      <Text style={looks.company}>{company}</Text>
      <View style={looks.chip} />
      <View style={looks.footer}>
        <Text style={looks.digits}>{lastDigits}</Text>
        <Text style={looks.holder}>{holder}</Text>
        <Text style={looks.expiry}>{expiry}</Text>
      </View>
    </View>
  )
}

const chipWidth = 36
const chipHeight = 26
const digitSpacing = 2

const looks = StyleSheet.create({
  card: {
    backgroundColor: theme.foreground,
    borderRadius: theme.radiusLarge,
    justifyContent: 'space-between',
    padding: theme.dialogPadding,
  },
  company: {
    color: theme.primaryForeground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  chip: {
    width: chipWidth,
    height: chipHeight,
    borderRadius: theme.captionGap,
    backgroundColor: theme.secondary,
  },
  footer: {
    gap: theme.captionGap,
  },
  digits: {
    color: theme.primaryForeground,
    fontSize: theme.bodySize,
    letterSpacing: digitSpacing,
  },
  holder: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
  },
  expiry: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
  },
})
