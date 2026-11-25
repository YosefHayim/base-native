import { ScrollArea } from 'base-native/scroll-area'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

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

const frameBorderWidth = 1

// The preview frame: 240 wide and 176 tall.
const scrollSampleWidth = 240
const scrollSampleHeight = 176

const looks = StyleSheet.create({
  frame: {
    width: scrollSampleWidth,
    height: scrollSampleHeight,
    overflow: 'hidden',
    borderWidth: frameBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  lines: {
    padding: theme.dialogGap,
    gap: theme.captionGap,
  },
  line: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})

function showScrollLine(line: string) {
  return (
    <Text key={line} style={looks.line}>
      {line}
    </Text>
  )
}
