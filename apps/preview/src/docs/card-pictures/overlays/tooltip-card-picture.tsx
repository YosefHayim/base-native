import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/tooltip.json'

export function TooltipCardPicture() {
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
    paddingHorizontal: design.fieldPaddingHorizontal,
    paddingVertical: design.captionGap,
    borderRadius: design.radiusMedium,
    borderWidth: 1,
    borderColor: design.border,
    backgroundColor: design.background,
    boxShadow: design.panelShadow,
  },
  bubbleLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
