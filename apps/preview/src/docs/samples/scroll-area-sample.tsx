import { ScrollArea } from 'base-native/scroll-area'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/scroll-area.json'

import { FittedSample } from './sample-frame'

export function ScrollAreaSample() {
  return (
    <FittedSample sampleHeight={176} sampleWidth={240}>
      <ScrollArea entrance="none" style={looks.frame}>
        <View style={looks.lines}>{copy.lines.map(showScrollLine)}</View>
      </ScrollArea>
    </FittedSample>
  )
}

// The preview frame: 240 wide and 176 tall.

const looks = StyleSheet.create({
  frame: {
    width: 240,
    height: 176,
    overflow: 'hidden',
    borderWidth: 1,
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
