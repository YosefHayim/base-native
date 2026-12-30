import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ScrollArea } from 'touchmade/scroll-area'

import copy from '@/copy/scroll-area.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function ScrollAreaCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={scrollCardPictureHeight}
      cardPictureWidth={scrollCardPictureWidth}
    >
      <ScrollArea entrance="none" style={styles.frame}>
        <View style={styles.lines}>{copy.lines.map(showScrollLine)}</View>
      </ScrollArea>
    </FittedCardPicture>
  )
}

// The frame of the card: 240 wide and 176 tall.
const scrollCardPictureWidth = 240
const scrollCardPictureHeight = 176

const styles = StyleSheet.create({
  frame: {
    width: scrollCardPictureWidth,
    height: scrollCardPictureHeight,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  lines: {
    padding: design.dialogGap,
    gap: design.captionGap,
  },
  line: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})

function showScrollLine(line: string) {
  return (
    <Text key={line} style={styles.line}>
      {line}
    </Text>
  )
}
