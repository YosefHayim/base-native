import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/tooltip.json'

export function TooltipSample() {
  return (
    <View style={looks.stack}>
      <View style={looks.bubble}>
        <Text style={looks.bubbleLabel}>{hint}</Text>
      </View>
      <Button entrance="none" label={copy.trigger} variant="outline" />
    </View>
  )
}

const hint = 'Add to your library'

const looks = StyleSheet.create({
  stack: {
    alignItems: 'center',
    gap: theme.captionGap,
  },
  bubble: {
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.captionGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.primary,
  },
  bubbleLabel: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
  },
})
