import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/popover.json'

import { StillNote } from '@/docs/card-pictures/still-parts'

export function PopoverCardPicture() {
  return (
    <View style={looks.stack}>
      <Button entrance="none" label={copy.trigger} variant="outline" />
      <View style={looks.card}>
        <Text style={looks.title}>{title}</Text>
        <StillNote>{note}</StillNote>
      </View>
    </View>
  )
}

const title = 'Dimensions'
const note = 'Set the width and height of the layer.'
const borderWidth = 1

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: design.captionGap,
  },
  card: {
    alignSelf: 'stretch',
    gap: design.captionGap,
    padding: design.buttonPaddingHorizontal,
    borderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.card,
  },
  title: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '600',
  },
})
