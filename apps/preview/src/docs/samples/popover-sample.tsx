import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/popover.json'

import { StillNote } from './still-parts'

export function PopoverSample() {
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
    gap: theme.captionGap,
  },
  card: {
    alignSelf: 'stretch',
    gap: theme.captionGap,
    padding: theme.buttonPaddingHorizontal,
    borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.card,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
})
