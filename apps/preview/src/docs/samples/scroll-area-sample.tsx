import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ScrollArea } from 'touchmade/scroll-area'

import copy from '@/copy/scroll-area.json'

import { FittedSample } from './sample-frame'

export function ScrollAreaSample() {
  return (
    <FittedSample
      sampleHeight={scrollSampleHeight}
      sampleWidth={scrollSampleWidth}
    >
      <ScrollArea entrance="none" style={looks.frame}>
        <View style={looks.lines}>{copy.lines.map(showScrollLine)}</View>
      </ScrollArea>
    </FittedSample>
  )
}

// The preview frame: 240 wide and 176 tall.
const scrollSampleWidth = 240
const scrollSampleHeight = 176

const looks = StyleSheet.create({
  frame: {
    width: scrollSampleWidth,
    height: scrollSampleHeight,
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
    <Text key={line} style={looks.line}>
      {line}
    </Text>
  )
}
