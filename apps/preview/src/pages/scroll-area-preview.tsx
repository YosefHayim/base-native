import { ScrollArea } from 'base-native/scroll-area'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/scroll-area.json'

const previewHeight = 176
const previewWidth = 240
const frameBorderWidth = 1

const looks = StyleSheet.create({
  frame: {
    height: previewHeight,
    width: previewWidth,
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

export function ScrollAreaPreview() {
  return (
    <ScrollArea style={looks.frame}>
      <View style={looks.lines}>{copy.lines.map(showScrollLine)}</View>
    </ScrollArea>
  )
}
