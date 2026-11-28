import { ScrollArea } from 'base-native/scroll-area'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/scroll-area.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function showScrollLine(line: string) {
  return (
    <Text key={line} style={looks.line}>
      {line}
    </Text>
  )
}

export function ScrollAreaPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.frameNote} title={copy.frameTitle}>
        <SampleCase api={copy.frameApi} name={copy.frameName} span="half">
          <ScrollArea entrance="none" style={looks.frame}>
            <View style={looks.lines}>{copy.lines.map(showScrollLine)}</View>
          </ScrollArea>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  frame: {
    height: 176,
    width: 240,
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
