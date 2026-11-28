import { Progress } from 'base-native/progress'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/progress.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ProgressPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.fillNote} title={copy.fillTitle}>
        <SampleCase api={copy.fillApi} name={copy.fillName} span="half">
          <View style={looks.sample}>
            <Text style={looks.caption}>{copy.caption}</Text>
            <Progress entrance="none" value={40} />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  sample: {
    width: 240,
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
