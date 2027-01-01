import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Progress } from 'touchmade/progress'
import copy from '@/copy/progress.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const filledAmount = 40
const barWidth = 240

export function ProgressExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.fillNote} title={copy.fillTitle}>
        <ExampleCase api={copy.fillApi} name={copy.fillName} span="half">
          <View style={styles.sample}>
            <Text style={styles.caption}>{copy.caption}</Text>
            <Progress entrance="none" value={filledAmount} />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  sample: {
    width: barWidth,
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
