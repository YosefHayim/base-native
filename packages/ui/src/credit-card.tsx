import { StyleSheet, Text, View } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

interface CreditCardProps {
  company: string
  holder: string
  lastDigits: string
  expiry: string
  width?: number
  entrance?: EntrancePreset
}

export function CreditCard({
  company,
  holder,
  lastDigits,
  expiry,
  width,
  entrance = 'rise',
}: CreditCardProps) {
  const defaultCardWidth = 280
  const cardHeightRatio = 190 / 316
  const drawnWidth = width ?? defaultCardWidth
  const drawnHeight = drawnWidth * cardHeightRatio
  const cardStyle = [looks.card, { width: drawnWidth, height: drawnHeight }]

  return (
    <Entrance preset={entrance} style={cardStyle}>
      <View style={cardStyle}>
        <Text style={looks.company}>{company}</Text>
        <View style={looks.chip} />
        <View style={looks.footer}>
          <Text style={looks.digits}>{lastDigits}</Text>
          <Text style={looks.holder}>{holder}</Text>
          <Text style={looks.expiry}>{expiry}</Text>
        </View>
      </View>
    </Entrance>
  )
}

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
    width: 36,
    height: 26,
    borderRadius: theme.captionGap,
    backgroundColor: theme.secondary,
  },
  footer: {
    gap: theme.captionGap,
  },
  digits: {
    color: theme.primaryForeground,
    fontSize: theme.bodySize,
    letterSpacing: 2,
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
