import { Progress } from 'base-native/progress'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/progress.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const filledAmount = 40
const barWidth = 240

export function ProgressPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.fillNote} title={copy.fillTitle}>
        <SampleCase api={copy.fillApi} name={copy.fillName} span="half">
          <View style={looks.sample}>
            <Text style={looks.caption}>{copy.caption}</Text>
            <Progress entrance="none" value={filledAmount} />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  sample: {
    width: barWidth,
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
