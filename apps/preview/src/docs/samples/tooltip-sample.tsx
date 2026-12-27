import { Button } from 'base-native/button'
import { design } from 'base-native/design'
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
    gap: design.captionGap,
  },
  bubble: {
    paddingHorizontal: design.buttonPaddingSmall,
    paddingVertical: design.captionGap,
    borderRadius: design.radiusMedium,
    backgroundColor: design.primary,
  },
  bubbleLabel: {
    color: design.primaryForeground,
    fontSize: design.labelSize,
  },
})
